// Gestion des comptes enseignants, réservée à l'administrateur (app_metadata.pisan_admin, posé côté serveur).
// Les inscriptions libres sont fermées : seuls les comptes créés ici peuvent se connecter.
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { isAdmin, isDirector, mustChangePassword, temporaryPassword } from './teacher-accounts';

async function admin() { return (await import('@/integrations/supabase/client.server')).supabaseAdmin; }
/** Lit les drapeaux du compte à la source (pas dans le jeton, qui peut dater d'avant un changement). */
async function flags(userId: string) {
  const { data, error } = await (await admin()).auth.admin.getUserById(userId);
  if (error || !data.user) throw new Error('Compte introuvable.');
  return { meta: (data.user.app_metadata ?? {}) as Record<string, unknown>, user: data.user };
}
async function requireAdmin(userId: string) {
  if (!isAdmin((await flags(userId)).meta)) throw new Error('Réservé à l’administrateur.');
}

/** Ce que l'espace enseignant doit savoir sur la personne connectée. */
export const whoAmI = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { meta } = await flags(context.userId);
  return { admin: isAdmin(meta), director: isDirector(meta) || isAdmin(meta), mustChangePassword: mustChangePassword(meta) };
});

/** Après avoir choisi son mot de passe (dans le navigateur), on retire l'obligation de le changer. */
export const passwordChanged = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { meta } = await flags(context.userId);
  const { error } = await (await admin()).auth.admin.updateUserById(context.userId, { app_metadata: { ...meta, must_change_password: false } });
  if (error) throw new Error('Mise à jour impossible.');
  return { ok: true };
});

export type TeacherAccount = { id: string; email: string; display_name: string; school_name: string; last_sign_in_at: string | null; active: boolean; admin: boolean; director: boolean; pending: boolean };

export const listTeachers = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }): Promise<TeacherAccount[]> => {
  await requireAdmin(context.userId);
  const db = await admin();
  const [users, rows] = await Promise.all([db.auth.admin.listUsers({ page: 1, perPage: 1000 }), db.from('teachers').select('id, display_name, school_name')]);
  if (users.error || rows.error) throw new Error('Liste indisponible.');
  const byId = new Map((rows.data ?? []).map(r => [r.id, r]));
  return users.data.users.map(u => ({
    id: u.id, email: u.email ?? '', display_name: byId.get(u.id)?.display_name ?? '', school_name: byId.get(u.id)?.school_name ?? '',
    last_sign_in_at: u.last_sign_in_at ?? null, active: !u.banned_until || Date.parse(u.banned_until) < Date.now(),
    admin: isAdmin(u.app_metadata), director: isDirector(u.app_metadata), pending: mustChangePassword(u.app_metadata),
  })).sort((a, b) => a.school_name.localeCompare(b.school_name) || a.display_name.localeCompare(b.display_name));
});

export const createTeacherAccount = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ email: z.string().trim().toLowerCase().email().max(200), display_name: z.string().trim().min(1).max(80), school_name: z.string().trim().min(1).max(120) }).strict())
  .handler(async ({ data, context }) => {
    await requireAdmin(context.userId);
    const db = await admin();
    const password = temporaryPassword();
    const created = await db.auth.admin.createUser({ email: data.email, password, email_confirm: true, app_metadata: { must_change_password: true } });
    if (created.error || !created.data.user) return { ok: false as const, reason: /already|exists|registered/i.test(created.error?.message ?? '') ? 'exists' as const : 'error' as const };
    const row = await db.from('teachers').insert({ id: created.data.user.id, display_name: data.display_name, school_name: data.school_name });
    if (row.error) { await db.auth.admin.deleteUser(created.data.user.id); return { ok: false as const, reason: 'error' as const }; }
    return { ok: true as const, password };
  });

export const resetTeacherPassword = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }).strict())
  .handler(async ({ data, context }) => {
    await requireAdmin(context.userId);
    const { meta } = await flags(data.id);
    const password = temporaryPassword();
    const { error } = await (await admin()).auth.admin.updateUserById(data.id, { password, app_metadata: { ...meta, must_change_password: true } });
    if (error) throw new Error('Réinitialisation impossible.');
    return { password };
  });

export const setTeacherActive = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid(), active: z.boolean() }).strict())
  .handler(async ({ data, context }) => {
    await requireAdmin(context.userId);
    if (data.id === context.userId) throw new Error('Impossible de désactiver son propre compte.');
    const { error } = await (await admin()).auth.admin.updateUserById(data.id, { ban_duration: data.active ? 'none' : '876000h' });
    if (error) throw new Error('Mise à jour impossible.');
    return { ok: true };
  });

/** Donner ou retirer le rôle « direction » (vue agrégée de l'établissement) à un compte enseignant. */
export const setTeacherDirector = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid(), director: z.boolean() }).strict())
  .handler(async ({ data, context }) => {
    await requireAdmin(context.userId);
    const { meta } = await flags(data.id);
    const { error } = await (await admin()).auth.admin.updateUserById(data.id, { app_metadata: { ...meta, pisan_director: data.director } });
    if (error) throw new Error('Mise à jour impossible.');
    return { ok: true };
  });

export type SchoolClass = { id: string; name: string; country: string; grade: number; track: string | null; teacher: string } & import('./school').ClassSummary;

/**
 * Vue chef d'établissement : toutes les classes des enseignants du même établissement, en chiffres agrégés
 * (aucun nom d'élève). Réservée aux comptes « direction » (et à l'administrateur).
 */
export const schoolOverview = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }): Promise<{ school: string; classes: SchoolClass[] }> => {
  const { meta } = await flags(context.userId);
  if (!isDirector(meta) && !isAdmin(meta)) throw new Error('Réservé à la direction.');
  const db = await admin();
  const { classSummary, sameSchool } = await import('./school');
  const me = await db.from('teachers').select('school_name').eq('id', context.userId).maybeSingle();
  const school = me.data?.school_name ?? '';
  if (!school) return { school: '', classes: [] };
  const teachers = await db.from('teachers').select('id, display_name, school_name');
  if (teachers.error) throw new Error('Unavailable');
  const colleagues = teachers.data.filter(t => sameSchool(t.school_name ?? '', school));
  if (!colleagues.length) return { school, classes: [] };
  const classes = await db.from('classes').select('id, name, country, grade, track, teacher_id').in('teacher_id', colleagues.map(t => t.id));
  if (classes.error) throw new Error('Unavailable');
  if (!classes.data.length) return { school, classes: [] };
  const classIds = classes.data.map(c => c.id);
  const [members, tests] = await Promise.all([
    db.from('class_members').select('class_id, token_hash').in('class_id', classIds),
    db.from('class_tests').select('id, class_id, form').in('class_id', classIds),
  ]);
  if (members.error || tests.error) throw new Error('Unavailable');
  const hashes = [...new Set(members.data.map(m => m.token_hash))];
  const sessions: { token_hash: string; progress: unknown; last_active_at: string }[] = [];
  for (let i = 0; i < hashes.length; i += 200) {
    const batch = await db.from('learning_sessions').select('token_hash, progress, last_active_at').in('token_hash', hashes.slice(i, i + 200));
    if (batch.error) throw new Error('Unavailable');
    sessions.push(...batch.data);
  }
  const results = tests.data.length ? await db.from('class_test_results').select('test_id, correct, total').in('test_id', tests.data.map(t => t.id)) : { data: [], error: null };
  if (results.error) throw new Error('Unavailable');
  return {
    school,
    classes: classes.data.map(c => {
      const pupils = members.data.filter(m => m.class_id === c.id).flatMap(m => {
        const s = sessions.find(x => x.token_hash === m.token_hash);
        return s ? [{ progress: s.progress as { attempts: import('./pisan').Attempt[] }, last_active_at: s.last_active_at }] : [];
      });
      const forms = new Map(tests.data.filter(t => t.class_id === c.id).map(t => [t.id, t.form === 'B' ? 'B' as const : 'A' as const]));
      const res = (results.data ?? []).filter(r => forms.has(r.test_id)).map(r => ({ form: forms.get(r.test_id)!, correct: r.correct, total: r.total }));
      return { id: c.id, name: c.name, country: c.country, grade: c.grade, track: c.track, teacher: colleagues.find(t => t.id === c.teacher_id)?.display_name ?? '', ...classSummary(pupils, res) };
    }).sort((a, b) => a.grade - b.grade || a.name.localeCompare(b.name)),
  };
});
