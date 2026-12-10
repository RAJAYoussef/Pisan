// Questionnaire de fin de pilote. Enseignant : ouvrir / fermer / lire l'agrégat (client de l'appelant, RLS pisan_teaches,
// puis lecture des réponses par le service). Élève : capacité hachée, appartenance vérifiée ; le répondant est un HMAC
// serveur (questionnaire + session) : une réponse par élève, sans pouvoir remonter à lui.
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { cleanAnswers, summarize, SURVEY_MIN_SHOWN, type SurveySummary } from './survey';
import { signingSecrets } from './signing-secrets';

async function admin() { return (await import('@/integrations/supabase/client.server')).supabaseAdmin; }
async function respondent(surveyId: string, hash: string) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(`pisan-survey:${signingSecrets()[0]}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(`${surveyId}:${hash}`)));
  return Array.from(mac, b => b.toString(16).padStart(2, '0')).join('');
}

/** Le questionnaire de la classe (le plus récent) et ses résultats agrégés. */
export const classSurvey = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ classId: z.string().uuid() }).strict()).handler(async ({ data, context }) => {
  const row = await context.supabase.from('class_surveys').select('id, open, created_at').eq('class_id', data.classId).order('created_at', { ascending: false }).limit(1).maybeSingle();
  if (row.error) throw new Error('Unavailable');
  if (!row.data) return { survey: null, summary: null as SurveySummary | null, count: 0 };
  const answers = await (await admin()).from('survey_responses').select('answers').eq('survey_id', row.data.id).limit(500);
  if (answers.error) throw new Error('Unavailable');
  const summary = summarize(answers.data.map(a => a.answers));
  return { survey: row.data, count: summary.count, summary: summary.count >= SURVEY_MIN_SHOWN ? summary : null };
});

/** Ouvrir le questionnaire (le crée au besoin) ou le fermer. */
export const setSurveyOpen = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ classId: z.string().uuid(), open: z.boolean() }).strict()).handler(async ({ data, context }) => {
  const row = await context.supabase.from('class_surveys').select('id').eq('class_id', data.classId).order('created_at', { ascending: false }).limit(1).maybeSingle();
  if (row.error) throw new Error('Unavailable');
  if (row.data) {
    const updated = await context.supabase.from('class_surveys').update({ open: data.open }).eq('id', row.data.id).select('id').single();
    if (updated.error || !updated.data) throw new Error('Forbidden');
  } else if (data.open) {
    const created = await context.supabase.from('class_surveys').insert({ class_id: data.classId }).select('id').single();
    if (created.error) throw new Error('Forbidden');
  }
  return { ok: true };
});

/** Questionnaires ouverts des classes de l'élève, auxquels il n'a pas encore répondu. */
export const pendingSurveys = createServerFn({ method: 'POST' }).inputValidator(z.object({ token: z.string().regex(/^[a-f0-9]{64}$/) }).strict()).handler(async ({ data }) => {
  const { sessionHash } = await import('./classroom.server');
  const hash = await sessionHash(data.token);
  const db = await admin();
  const members = await db.from('class_members').select('class_id, classes(name)').eq('token_hash', hash);
  if (members.error) throw new Error('Unavailable');
  if (!members.data.length) return [];
  const surveys = await db.from('class_surveys').select('id, class_id').eq('open', true).in('class_id', members.data.map(m => m.class_id));
  if (surveys.error) throw new Error('Unavailable');
  if (!surveys.data.length) return [];
  const mine = await Promise.all(surveys.data.map(s => respondent(s.id, hash)));
  const done = await db.from('survey_responses').select('survey_id').in('respondent', mine);
  if (done.error) throw new Error('Unavailable');
  const answered = new Set(done.data.map(d => d.survey_id));
  return surveys.data.filter(s => !answered.has(s.id)).map(s => ({ id: s.id, className: members.data.find(m => m.class_id === s.class_id)?.classes.name ?? '' }));
});

/** Envoyer ses réponses : une seule fois par questionnaire (contrainte d'unicité sur le répondant). */
export const answerSurvey = createServerFn({ method: 'POST' }).inputValidator(z.object({ token: z.string().regex(/^[a-f0-9]{64}$/), surveyId: z.string().uuid(), answers: z.record(z.string().max(20), z.union([z.number(), z.string().max(1000)])) }).strict()).handler(async ({ data }) => {
  const answers = cleanAnswers(data.answers);
  if (!answers) throw new Error('Invalid');
  const { sessionHash } = await import('./classroom.server');
  const hash = await sessionHash(data.token);
  const db = await admin();
  const survey = await db.from('class_surveys').select('id, class_id, open').eq('id', data.surveyId).maybeSingle();
  if (survey.error || !survey.data || !survey.data.open) throw new Error('Closed');
  const member = await db.from('class_members').select('id').eq('token_hash', hash).eq('class_id', survey.data.class_id).maybeSingle();
  if (member.error || !member.data) throw new Error('Forbidden');
  const saved = await db.from('survey_responses').insert({ survey_id: data.surveyId, respondent: await respondent(data.surveyId, hash), answers });
  if (saved.error) { if (saved.error.code === '23505') return { ok: true }; throw new Error('Unavailable'); }
  return { ok: true };
});
