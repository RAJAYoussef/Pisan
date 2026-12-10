// Classes partagées : le propriétaire invite un collègue du même établissement (compte enseignant existant).
// La propriété est vérifiée avec le client de l'appelant (RLS) avant toute lecture privilégiée ; les co-enseignants
// voient et suivent la classe (RLS pisan_teaches) mais seul le propriétaire en change les réglages ou l'équipe.
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { sameSchool } from './school';

async function admin() { return (await import('@/integrations/supabase/client.server')).supabaseAdmin; }

/** La classe, lue par l'appelant ; `owner` dit s'il en est le propriétaire. Refus si elle ne lui est pas visible. */
async function visibleClass(supabase: SupabaseClient<Database>, userId: string, classId: string) {
  const row = await supabase.from('classes').select('id, teacher_id').eq('id', classId).single();
  if (row.error || !row.data) throw new Error('Forbidden');
  return { owner: row.data.teacher_id === userId, ownerId: row.data.teacher_id };
}

export type CoTeacher = { id: string; name: string; owner: boolean };

/** L'équipe d'une classe (propriétaire en premier). Lisible par le propriétaire et les co-enseignants. */
export const classTeam = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ classId: z.string().uuid() }).strict()).handler(async ({ data, context }) => {
  const cls = await visibleClass(context.supabase, context.userId, data.classId);
  const db = await admin();
  const links = await db.from('class_teachers').select('teacher_id').eq('class_id', data.classId).order('added_at');
  if (links.error) throw new Error('Unavailable');
  const ids = [cls.ownerId, ...links.data.map(l => l.teacher_id)];
  const names = await db.from('teachers').select('id, display_name').in('id', ids);
  if (names.error) throw new Error('Unavailable');
  const team: CoTeacher[] = ids.map(id => ({ id, name: names.data.find(t => t.id === id)?.display_name ?? '—', owner: id === cls.ownerId }));
  return { owner: cls.owner, me: context.userId, team };
});

/** Ajouter un collègue par son adresse : il doit avoir un compte enseignant du même établissement. */
export const addCoTeacher = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ classId: z.string().uuid(), email: z.string().trim().toLowerCase().email().max(200) }).strict()).handler(async ({ data, context }) => {
  const cls = await visibleClass(context.supabase, context.userId, data.classId);
  if (!cls.owner) throw new Error('Forbidden');
  const db = await admin();
  const users = await db.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (users.error) throw new Error('Unavailable');
  const user = users.data.users.find(u => u.email?.toLowerCase() === data.email);
  // Même réponse pour « pas de compte » et « autre établissement » : on ne révèle pas qui a un compte ailleurs.
  if (!user || user.id === context.userId) return { ok: false as const, reason: 'unknown' as const };
  const rows = await db.from('teachers').select('id, school_name').in('id', [context.userId, user.id]);
  if (rows.error) throw new Error('Unavailable');
  const mine = rows.data.find(t => t.id === context.userId), theirs = rows.data.find(t => t.id === user.id);
  if (!mine || !theirs || !sameSchool(mine.school_name, theirs.school_name)) return { ok: false as const, reason: 'unknown' as const };
  // Insertion avec le client de l'appelant : la RLS (propriétaire de la classe) la contrôle une seconde fois.
  const added = await context.supabase.from('class_teachers').insert({ class_id: data.classId, teacher_id: user.id });
  if (added.error && added.error.code !== '23505') throw new Error('Unavailable');
  return { ok: true as const };
});

/** Retirer un co-enseignant (le propriétaire), ou se retirer soi-même d'une classe partagée. */
export const removeCoTeacher = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ classId: z.string().uuid(), teacherId: z.string().uuid() }).strict()).handler(async ({ data, context }) => {
  const cls = await visibleClass(context.supabase, context.userId, data.classId);
  if (data.teacherId === cls.ownerId) throw new Error('Forbidden');
  if (cls.owner) {
    const removed = await context.supabase.from('class_teachers').delete().eq('class_id', data.classId).eq('teacher_id', data.teacherId).select('teacher_id');
    if (removed.error) throw new Error('Unavailable');
    return { ok: true };
  }
  // Un co-enseignant ne peut retirer que lui-même ; la RLS ne permet la suppression qu'au propriétaire, d'où le service.
  if (data.teacherId !== context.userId) throw new Error('Forbidden');
  const removed = await (await admin()).from('class_teachers').delete().eq('class_id', data.classId).eq('teacher_id', context.userId);
  if (removed.error) throw new Error('Unavailable');
  return { ok: true };
});
