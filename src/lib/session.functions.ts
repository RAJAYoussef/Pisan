import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import type { LearningSession } from './pisan';
import { isNotionId, type NotionId } from './curriculum';
import { isTimeZone, localDay, resolveTimeZone } from './plan';
import { checkChallenge, challengeNotions, dailyChallenge } from './challenge';
import type { Attempt, StreakResult } from './pisan';
import { getSkill, skillNotion } from './skills';
import { FRACTION_JOURNAL_EVENT_TYPES } from './fraction-journal';
import type { Json } from '@/integrations/supabase/types';

const credential = z.string().regex(/^[a-f0-9]{64}$/);
const PARTNER_CODE_FORMAT = /^[A-Za-z0-9-]{4,40}$/;
/** Limites par connexion (un établissement entier passe souvent par la même adresse). */
export const OPEN_PER_HOUR = 600;
export const PARTNER_FAILURES_PER_HOUR = 20;
const profileSchema = z.object({ nickname: z.string().trim().min(1).max(40), country: z.string().max(10), grade: z.number().int().min(0).max(6), lang: z.enum(['fr', 'en', 'ar', 'es']), track: z.string().regex(/^[a-z0-9-]{1,20}$/).optional(), timezone: z.string().max(64).refine(isTimeZone, 'Unknown time zone').optional() });
const FIELDS = 'profile, progress, partner, usage_count, usage_date, dys_default, dys_updated_at, streak_count, streak_last_day, freezes, challenge_day, challenge_correct';
export async function hashToken(token: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
}

export const openSession = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ token: credential, profile: profileSchema.optional(), code: z.string().max(100).optional() }))
  .handler(async ({ data }) => {
    const hash = await hashToken(data.token);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const existing = await supabaseAdmin.from('learning_sessions').select(`${FIELDS}, timezone_changed_at`).eq('token_hash', hash).maybeSingle();
    if (existing.error) throw new Error('La sauvegarde est indisponible. Réessayez plus tard.');
    if (!data.profile) { if (!existing.data) return null; const { timezone_changed_at: _t, ...rest } = existing.data as Record<string, unknown>; return rest as unknown as LearningSession; }
    // Limites par connexion internet (tout un établissement peut partager la même) :
    // 600 créations de profil par heure, et 20 MAUVAIS codes partenaires par heure (les bons codes ne comptent pas).
    const { allowed, blocked, countFailure } = await import('./rate-limit.server');
    if (!existing.data && !(await allowed('open', OPEN_PER_HOUR, 3600))) throw new Error('Trop de profils créés depuis cette connexion. Réessayez dans une heure.');
    let partner = existing.data?.partner ?? false;
    const code = data.code?.trim();
    // Only letters, digits and hyphens: this also rules out every pattern wildcard
    // (% and _ in SQL, * in the database API), so ilike can only match one exact code.
    if (!partner && code && PARTNER_CODE_FORMAT.test(code)) {
      if (await blocked('partner-fail', PARTNER_FAILURES_PER_HOUR, 3600)) throw new Error('Trop de codes partenaires erronés depuis cette connexion. Réessayez dans une heure.');
      const match = await supabaseAdmin.from('partner_codes').select('code').eq('active', true).ilike('code', code).maybeSingle();
      if (match.error) throw new Error('Impossible de vérifier votre accès partenaire.');
      partner = !!match.data;
      if (!partner) await countFailure('partner-fail', 3600);
    }
    const prev = existing.data as unknown as (LearningSession & { timezone_changed_at: string | null }) | null;
    const zoneChange = resolveTimeZone(prev?.profile?.timezone, data.profile.timezone, prev?.timezone_changed_at ?? null, new Date());
    const { timezone: _ignored, ...rest } = data.profile;
    const profile = zoneChange.timezone ? { ...rest, timezone: zoneChange.timezone } : rest;
    const row: Record<string, unknown> = { token_hash: hash, profile, partner: !!partner };
    if (zoneChange.changedAt) row['timezone_changed_at'] = zoneChange.changedAt;
    const saved = await supabaseAdmin.from('learning_sessions').upsert(row as never).select(FIELDS).single();
    if (saved.error) throw new Error('Impossible de sauvegarder votre profil.');
    return saved.data as LearningSession;
  });

export const consumeExercise = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ token: credential }))
  .handler(async ({ data }) => {
    const hash = await hashToken(data.token);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: allowed, error } = await supabaseAdmin.rpc('consume_pisan_exercise', { p_hash: hash });
    if (error) throw new Error('Impossible de vérifier votre accès.');
    return !!allowed;
  });

const notion = z.custom<NotionId>((value) => typeof value === 'string' && isNotionId(value), { message: 'Unknown notion' });

type Admin = (typeof import('@/integrations/supabase/client.server'))['supabaseAdmin'];
/** Ajout atomique (verrou SQL) de la tentative + flamme, sur le jour local du fuseau enregistré dans le profil. */
export async function recordAttempt(admin: Admin, hash: string, attempt: Attempt, timezone: string | undefined) {
  const res = await admin.rpc('append_pisan_attempt', { p_hash: hash, p_attempt: attempt as never, p_day: localDay(new Date(), timezone) });
  if (res.error || !res.data) throw new Error('Le résultat n’a pas pu être sauvegardé.');
  return res.data as unknown as { progress: LearningSession['progress']; streak: StreakResult };
}

/**
 * Seules les petites activités sans score détaillé (problèmes en barres, graphiques) s'enregistrent encore ainsi,
 * pour 1 point au plus. Contrôle, diagnostic, consolidation, parcours et mini-contrôles sont corrigés par le serveur
 * (src/lib/grading.functions.ts) : le navigateur n'y envoie que ses réponses.
 */
export const saveAttempt = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ token: credential, attempt: z.object({ kind: z.literal('workshop'), notion, correct: z.number().int().min(0).max(1), total: z.literal(1), date: z.string().max(50), minutes: z.number().min(0).max(30) }).strict() }).strict())
  .handler(async ({ data }) => {
    if (data.attempt.correct > data.attempt.total) throw new Error('Résultat invalide.');
    const hash = await hashToken(data.token);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const current = await supabaseAdmin.from('learning_sessions').select('profile').eq('token_hash', hash).single();
    if (current.error) throw new Error('Session introuvable.');
    return recordAttempt(supabaseAdmin, hash, data.attempt, (current.data as unknown as LearningSession).profile.timezone);
  });

/** Défi du jour : le serveur choisit la question et corrige ; une seule tentative par jour local. */
export const answerChallenge = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ token: credential, choice: z.number().int().min(0).max(10).optional(), text: z.string().max(60).optional() }).strict())
  .handler(async ({ data }) => {
    const hash = await hashToken(data.token);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const current = await supabaseAdmin.from('learning_sessions').select('profile').eq('token_hash', hash).single();
    if (current.error) throw new Error('Session introuvable.');
    const profile = (current.data as unknown as LearningSession).profile;
    const tz = isTimeZone(profile.timezone) ? profile.timezone : undefined;
    const day = localDay(new Date(), tz);
    const challenge = dailyChallenge(day, challengeNotions(profile.country, profile.grade, profile.track));
    if (!challenge) throw new Error('Pas de défi aujourd’hui.');
    const correct = checkChallenge(challenge.question, { choice: data.choice, text: data.text });
    const claimed = await supabaseAdmin.rpc('claim_pisan_challenge', { p_hash: hash, p_day: day, p_correct: correct });
    if (claimed.error) throw new Error('Le défi n’a pas pu être enregistré.');
    if (!claimed.data) return { status: 'already' as const };
    const saved = await recordAttempt(supabaseAdmin, hash, { kind: 'challenge', notion: challenge.notion, correct: correct ? 1 : 0, total: 1, date: new Date().toISOString(), minutes: 1 }, tz);
    return { status: 'done' as const, correct, answer: challenge.question.options[challenge.question.answer] ?? '', day, ...saved };
  });

/** Le défi du jour de l'élève (sans la bonne réponse), sur son jour local. */
export const todayChallenge = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ token: credential }).strict())
  .handler(async ({ data }) => {
    const hash = await hashToken(data.token);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const current = await supabaseAdmin.from('learning_sessions').select('profile, challenge_day, challenge_correct').eq('token_hash', hash).single();
    if (current.error) throw new Error('Session introuvable.');
    const row = current.data as unknown as LearningSession;
    const tz = isTimeZone(row.profile.timezone) ? row.profile.timezone : undefined;
    const day = localDay(new Date(), tz);
    const challenge = dailyChallenge(day, challengeNotions(row.profile.country, row.profile.grade, row.profile.track));
    if (!challenge) return null;
    return { day, notion: challenge.notion, index: challenge.index, done: row.challenge_day === day, correct: row.challenge_day === day ? row.challenge_correct ?? null : null };
  });


const fractionJournalEventSchema = z.object({
  eventId: z.string().uuid(),
  activityId: z.string().min(1).max(100),
  skillId: z.string().min(1).max(80).refine(id => getSkill(id) !== null, 'Unknown skill'),
  type: z.enum(FRACTION_JOURNAL_EVENT_TYPES),
  payload: z.record(z.string(), z.unknown()).refine(value => JSON.stringify(value).length <= 12000, 'Payload too large'),
  clientOccurredAt: z.string().datetime().optional(),
}).strict();

/** Append-only journal. Browser evidence is stored as unverified client input. */
export const appendFractionJournal = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ token: credential, events: z.array(fractionJournalEventSchema).min(1).max(100) }).strict())
  .handler(async ({ data }) => {
    const hash = await hashToken(data.token);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const session = await supabaseAdmin.from('learning_sessions').select('token_hash').eq('token_hash', hash).maybeSingle();
    if (session.error || !session.data) throw new Error('Session introuvable.');
    const rows = data.events.map(event => ({
      token_hash: hash,
      event_id: event.eventId,
      activity_id: event.activityId,
      skill_id: event.skillId,
      event_type: event.type,
      evidence_status: 'unverified_client_input',
      payload: event.payload,
      client_occurred_at: event.clientOccurredAt ?? null,
    }));
    const journal = supabaseAdmin.from('fraction_learning_journal' as never) as unknown as {
      upsert: (values: Record<string, unknown>[], options: { onConflict: string; ignoreDuplicates: boolean }) => Promise<{ error: { message: string } | null }>;
    };
    const saved = await journal.upsert(rows, { onConflict: 'token_hash,event_id', ignoreDuplicates: true });
    if (saved.error) throw new Error('Le journal pédagogique n’a pas pu être sauvegardé.');
    return { accepted: data.events.length };
  });

/** Read the current learner's own timeline; never accepts a learner identifier. */
export const getFractionJournal = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ token: credential, activityId: z.string().max(100).optional(), limit: z.number().int().min(1).max(200).default(100) }).strict())
  .handler(async ({ data }) => {
    const hash = await hashToken(data.token);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const session = await supabaseAdmin.from('learning_sessions').select('token_hash').eq('token_hash', hash).maybeSingle();
    if (session.error || !session.data) throw new Error('Session introuvable.');
    type JournalRow = { event_id: string; activity_id: string; skill_id: string; event_type: string; evidence_status: string; payload: Json; client_occurred_at: string | null; recorded_at: string };
    type JournalQuery = {
      eq: (column: string, value: string) => JournalQuery;
      order: (column: string, options: { ascending: boolean }) => {
        order: (column: string, options: { ascending: boolean }) => {
          limit: (count: number) => Promise<{ data: JournalRow[] | null; error: { message: string } | null }>;
        };
      };
    };
    const journal = supabaseAdmin.from('fraction_learning_journal' as never) as unknown as {
      select: (columns: string) => JournalQuery;
    };
    let query = journal.select('event_id, activity_id, skill_id, event_type, evidence_status, payload, client_occurred_at, recorded_at').eq('token_hash', hash);
    if (data.activityId) query = query.eq('activity_id', data.activityId);
    const result = await query.order('recorded_at', { ascending: false }).order('id', { ascending: false }).limit(data.limit);
    if (result.error) throw new Error('Le journal pédagogique est indisponible.');
    return (result.data ?? []).reverse();
  });

/**
 * Passer d'un code de reprise long à un code court : l'élève prouve qu'il a la clé actuelle, la nouvelle clé (calculée
 * depuis le code court dans l'appli) la remplace. Progrès gardés ; l'ancien code long ne marche plus.
 */
export const switchRecovery = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ token: credential, newToken: credential }).strict())
  .handler(async ({ data }) => {
    if (data.token === data.newToken) return { ok: true };
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const done = await supabaseAdmin.rpc('rekey_pisan_session', { p_old_hash: await hashToken(data.token), p_new_hash: await hashToken(data.newToken) });
    if (done.error || done.data !== true) throw new Error('Changement impossible.');
    return { ok: true };
  });

/**
 * Supprimer son profil (droit à l'effacement) : l'élève prouve qu'il a la clé ; le serveur efface en une transaction
 * la session, ses appartenances aux classes (et ses résultats de tests), ses parcours en cours et son journal.
 * La phrase de confirmation évite un appel accidentel.
 */
export const deleteMyProfile = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ token: credential, confirm: z.literal('SUPPRIMER') }).strict())
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const done = await supabaseAdmin.rpc('delete_pisan_session', { p_hash: await hashToken(data.token) });
    if (done.error) throw new Error('Suppression impossible pour l’instant.');
    return { deleted: done.data === true };
  });
