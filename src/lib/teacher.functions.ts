import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { DYS_PRESET } from './dys';
import type { ClassStudent } from './classroom';
import { getSkill } from './skills';
import { addDays, todayIso, validDueDate } from './assignments';

export const teacherOverview = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
 const [teacher, classes] = await Promise.all([context.supabase.from('teachers').select('id,display_name,school_name').eq('id',context.userId).maybeSingle(), context.supabase.from('classes').select('*').order('created_at')]);
 if (teacher.error || classes.error) throw new Error('Unavailable');
 let partner = false;
 if (teacher.data) {
   const {supabaseAdmin} = await import('@/integrations/supabase/client.server');
   const privateTeacher = await supabaseAdmin.from('teachers').select('partner_code').eq('id',context.userId).single();
   if (privateTeacher.error) throw new Error('Unavailable');
   if (privateTeacher.data.partner_code) {
     const active = await supabaseAdmin.from('partner_codes').select('active').eq('code',privateTeacher.data.partner_code).single();
     if (active.error) throw new Error('Unavailable');
     partner = active.data.active === true;
   }
 }
 // La RLS renvoie les classes possédées et celles partagées (co-enseignant) ; seul le propriétaire en change les réglages.
 return { teacher: teacher.data ? { ...teacher.data, partner } : null, classes: (classes.data ?? []).map(c => ({ ...c, owner: c.teacher_id === context.userId })) };
});
export const saveTeacher = createServerFn({ method:'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ display_name:z.string().trim().min(1).max(80), school_name:z.string().trim().min(1).max(120), code:z.string().trim().max(100).optional() })).handler(async ({data,context}) => {
 const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
 let partnerCode: string | undefined;
 if (data.code) {
  if (!/^[A-Za-z0-9-]{4,40}$/.test(data.code)) throw new Error('Invalid code');
  const match = await supabaseAdmin.from('partner_codes').select('code').eq('active',true).ilike('code',data.code).maybeSingle();
  if (match.error || !match.data) throw new Error('Invalid code');
  partnerCode = match.data.code;
 }
 const { error } = await supabaseAdmin.from('teachers').upsert({id:context.userId,display_name:data.display_name,school_name:data.school_name,...(partnerCode ? {partner_code:partnerCode} : {})});
 if(error) throw new Error('Unavailable');
 return {ok:true};
});
const track = z.string().regex(/^[a-z0-9-]{1,20}$/);
export const createClass = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({name:z.string().trim().min(1).max(80),country:z.string().max(10),grade:z.number().int().min(0).max(6),track:track.optional()})).handler(async ({data,context}) => {
 const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
 for(let i=0;i<5;i++) {
  const code=Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>alphabet[b%alphabet.length]).join('');
  const {data:row,error}=await context.supabase.from('classes').insert({name:data.name,country:data.country,grade:data.grade,track:data.track ?? null,teacher_id:context.userId,join_code:code}).select('*').single();
  if(!error) return row;
  if(error.code !== '23505') throw new Error('Unavailable');
 }
 throw new Error('Unavailable');
});
/** Renommer une classe ou changer sa filière : la RLS (classe de l'appelant) protège la ligne. */
export const updateClass = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid(),name:z.string().trim().min(1).max(80),track:track.nullable()}).strict()).handler(async ({data,context}) => {
 const updated=await context.supabase.from('classes').update({name:data.name,track:data.track}).eq('id',data.id).eq('teacher_id',context.userId).select('id').single();
 if(updated.error || !updated.data) throw new Error('Forbidden');
 return {ok:true};
});

/**
 * Élève qui a perdu son code de reprise : l'enseignant lui en donne un nouveau. Les progrès sont gardés (la clé change,
 * l'ancien code ne marche plus). Propriété de la classe vérifiée avec le client de l'appelant avant tout accès privilégié.
 */
export const reissueRecoveryCode = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({classId:z.string().uuid(),memberId:z.string().uuid()}).strict()).handler(async ({data,context}) => {
 const owned=await context.supabase.from('classes').select('id').eq('id',data.classId).single();
 if(owned.error || !owned.data) throw new Error('Forbidden');
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const member=await supabaseAdmin.from('class_members').select('token_hash').eq('class_id',data.classId).eq('id',data.memberId).single();
 if(member.error || !member.data) throw new Error('Forbidden');
 const {sessionHash}=await import('./classroom.server');
 // Code court (12 caractères) : la clé du profil en est calculée, comme dans l'appli de l'élève.
 const {newShortCode,tokenFromShort}=await import('./recovery');
 const code=newShortCode();
 const done=await supabaseAdmin.rpc('rekey_pisan_session',{p_old_hash:member.data.token_hash,p_new_hash:await sessionHash(await tokenFromShort(code))});
 if(done.error || done.data!==true) throw new Error('Unavailable');
 return {code};
});

export const classDashboard = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid()})).handler(async ({data,context}) => {
 const owned=await context.supabase.from('classes').select('*').eq('id',data.id).single();
 if(owned.error || !owned.data) throw new Error('Forbidden');
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const members=await supabaseAdmin.from('class_members').select('id,token_hash').eq('class_id',data.id);
 if(members.error) throw new Error('Unavailable');
 const owner=owned.data.teacher_id===context.userId;
 if(!members.data.length) return { classroom:owned.data, owner, students:[] as ClassStudent[] };
 const sessions=await supabaseAdmin.from('learning_sessions').select('token_hash,profile,progress,last_active_at,dys_default,streak_count,streak_last_day,freezes').in('token_hash',members.data.map(m=>m.token_hash));
 if(sessions.error) throw new Error('Unavailable');
 return {classroom:owned.data, owner, students:members.data.flatMap(m=>{const s=sessions.data.find(s=>s.token_hash===m.token_hash); return s ? [{id:m.id,profile:s.profile,progress:s.progress,last_active_at:s.last_active_at,dys_default:s.dys_default,streak_count:s.streak_count,streak_last_day:s.streak_last_day,freezes:s.freezes} as unknown as ClassStudent] : [];})};
});
export const setStudentDys = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({classId:z.string().uuid(),memberId:z.string().uuid(),enabled:z.boolean()})).handler(async ({data,context}) => {
 const owned=await context.supabase.from('classes').select('id').eq('id',data.classId).single();
 if(owned.error || !owned.data) throw new Error('Forbidden');
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const member=await supabaseAdmin.from('class_members').select('token_hash').eq('class_id',data.classId).eq('id',data.memberId).single();
 if(member.error || !member.data) throw new Error('Forbidden');
 const result=await supabaseAdmin.from('learning_sessions').update({dys_default:data.enabled ? DYS_PRESET : null,dys_updated_at:new Date().toISOString()}).eq('token_hash',member.data.token_hash);
 if(result.error) throw new Error('Unavailable');
 return {ok:true};
});
export const joinClass = createServerFn({method:'POST'}).inputValidator(z.object({token:z.string().regex(/^[a-f0-9]{64}$/),code:z.string().trim().max(100)})).handler(async ({data})=>{
 const {sessionHash}=await import('./classroom.server');
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const hash=await sessionHash(data.token);
 const {data:result,error}=await supabaseAdmin.rpc('join_pisan_class_limited',{p_hash:hash,p_code:data.code});
 if(error || !result || typeof result !== 'object' || Array.isArray(result)) throw new Error('Unavailable');
 const status=result['status'];
 if(status !== 'joined' && status !== 'invalid' && status !== 'limited') throw new Error('Unavailable');
 return {status,name:typeof result['name']==='string' ? result['name'] : ''};
});

export const removeClassStudent = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({classId:z.string().uuid(),memberId:z.string().uuid()})).handler(async ({data,context})=>{
 const owned=await context.supabase.from('classes').select('id').eq('id',data.classId).single();
 if(owned.error || !owned.data) throw new Error('Forbidden');
 const member=await context.supabase.from('class_members').select('id').eq('class_id',data.classId).eq('id',data.memberId).single();
 if(member.error || !member.data) throw new Error('Forbidden');
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const removed=await supabaseAdmin.from('class_members').delete().eq('class_id',data.classId).eq('id',member.data.id).select('id').single();
 if(removed.error || !removed.data) throw new Error('Forbidden');
 return {ok:true};
});

export const studentClasses = createServerFn({method:'POST'}).inputValidator(z.object({token:z.string().regex(/^[a-f0-9]{64}$/)})).handler(async ({data})=>{
 const {sessionHash}=await import('./classroom.server');
 const hash=await sessionHash(data.token);
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const members=await supabaseAdmin.from('class_members').select('id,classes(name)').eq('token_hash',hash);
 if(members.error) throw new Error('Unavailable');
 return members.data.map(m=>({id:m.id,name:m.classes.name}));
});

export const leaveClass = createServerFn({method:'POST'}).inputValidator(z.object({token:z.string().regex(/^[a-f0-9]{64}$/),memberId:z.string().uuid()})).handler(async ({data})=>{
 const {sessionHash}=await import('./classroom.server');
 const hash=await sessionHash(data.token);
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const removed=await supabaseAdmin.from('class_members').delete().eq('token_hash',hash).eq('id',data.memberId).select('id').single();
 if(removed.error || !removed.data) throw new Error('Forbidden');
 return {ok:true};
});

// ───────────── Devoirs (parcours assignés) ─────────────
const skillId = z.string().max(40).refine(id => getSkill(id) !== null, 'Unknown skill');

/** Les devoirs d'une classe : la RLS du client de l'appelant garantit que c'est sa classe. */
export const classAssignments = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({classId:z.string().uuid()}).strict()).handler(async ({data,context})=>{
 const rows=await context.supabase.from('class_assignments').select('id,title,skill_ids,due_date,created_at,kind,member_ids,level').eq('class_id',data.classId).order('due_date');
 if(rows.error) throw new Error('Unavailable');
 return rows.data.map(r=>({...r,kind:(r.kind==='review'?'review':'skills') as 'skills'|'review'}));
});

const assignmentInput = {classId:z.string().uuid(),title:z.string().trim().min(1).max(80),skillIds:z.array(skillId).min(1).max(60),dueDate:z.string().refine(d=>validDueDate(d),'Invalid date'),kind:z.enum(['skills','review']).default('skills'),level:z.union([z.literal(1),z.literal(2),z.literal(3),z.literal(4)]).default(1),memberIds:z.array(z.string().uuid()).min(1).max(200).nullable().default(null)};
/** Vérifie que la classe est à l'appelant et que les élèves choisis en font partie ; renvoie la ligne à écrire. */
async function assignmentRow(supabase: SupabaseClient<Database>, userId: string, data: { classId: string; title: string; skillIds: string[]; dueDate: string; kind: 'skills' | 'review'; level: 1 | 2 | 3 | 4; memberIds: string[] | null }) {
 const owned=await supabase.from('classes').select('id').eq('id',data.classId).single();
 if(owned.error || !owned.data) throw new Error('Forbidden');
 let members: string[] | null = null;
 if(data.memberIds){
  const rows=await supabase.from('class_members').select('id').eq('class_id',data.classId);
  if(rows.error) throw new Error('Unavailable');
  const known=new Set(rows.data.map(r=>r.id));
  members=[...new Set(data.memberIds)].filter(id=>known.has(id));
  if(!members.length) throw new Error('No student');
 }
 // Le niveau ne concerne que les parcours ; un mini-contrôle reste au niveau 1.
 return {title:data.title,skill_ids:[...new Set(data.skillIds)],due_date:data.dueDate,kind:data.kind,level:data.kind==='review'?1:data.level,member_ids:members};
}

export const createAssignment = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object(assignmentInput).strict()).handler(async ({data,context})=>{
 const row=await assignmentRow(context.supabase,context.userId,data);
 const created=await context.supabase.from('class_assignments').insert({class_id:data.classId,...row}).select('id').single();
 if(created.error) throw new Error('Unavailable');
 return created.data;
});

/** Modifier un devoir (titre, compétences, date, type, élèves) : même contrôle qu'à la création. */
export const updateAssignment = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({...assignmentInput,id:z.string().uuid()}).strict()).handler(async ({data,context})=>{
 const row=await assignmentRow(context.supabase,context.userId,data);
 const updated=await context.supabase.from('class_assignments').update(row).eq('id',data.id).eq('class_id',data.classId).select('id').single();
 if(updated.error || !updated.data) throw new Error('Forbidden');
 return updated.data;
});

export const deleteAssignment = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({classId:z.string().uuid(),id:z.string().uuid()}).strict()).handler(async ({data,context})=>{
 const removed=await context.supabase.from('class_assignments').delete().eq('id',data.id).eq('class_id',data.classId).select('id').single();
 if(removed.error || !removed.data) throw new Error('Forbidden');
 return {ok:true};
});

/** Les devoirs des classes de l'élève, lus avec le service seulement après vérification de son appartenance (hash de capacité). */
export const studentAssignments = createServerFn({method:'POST'}).inputValidator(z.object({token:z.string().regex(/^[a-f0-9]{64}$/)}).strict()).handler(async ({data})=>{
 const {sessionHash}=await import('./classroom.server');
 const hash=await sessionHash(data.token);
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const members=await supabaseAdmin.from('class_members').select('id,class_id,classes(name)').eq('token_hash',hash);
 if(members.error) throw new Error('Unavailable');
 if(!members.data.length) return [];
 const rows=await supabaseAdmin.from('class_assignments').select('id,title,skill_ids,due_date,class_id,created_at,kind,member_ids,level').in('class_id',members.data.map(m=>m.class_id)).gte('due_date',addDays(todayIso(),-7)).order('due_date').limit(40);
 if(rows.error) throw new Error('Unavailable');
 // Un devoir donné à certains élèves seulement n'est montré qu'à eux (jamais la liste des autres).
 return rows.data.filter(r=>{const me=members.data.find(m=>m.class_id===r.class_id);return me && (!r.member_ids || r.member_ids.includes(me.id));}).slice(0,20)
  .map(r=>({id:r.id,title:r.title,skill_ids:r.skill_ids,due_date:r.due_date,created_at:r.created_at,kind:(r.kind==='review'?'review':'skills') as 'skills'|'review',level:r.level,class_name:members.data.find(m=>m.class_id===r.class_id)?.classes.name ?? ''}));
});
