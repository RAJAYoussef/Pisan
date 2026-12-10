// Vue chef d'établissement : chiffres agrégés par classe, sans aucun nom d'élève. Logique pure (testée).
import type { Attempt } from './pisan';

export type SchoolPupil = { progress: { attempts: Attempt[] }; last_active_at: string };
export type SchoolResult = { form: 'A' | 'B'; correct: number; total: number };
export type ClassSummary = {
  pupils: number;
  /** Élèves actifs ces 7 derniers jours. */
  active7: number;
  /** Minutes de travail par élève sur les 7 derniers jours (moyenne). */
  minutesWeek: number;
  /** Activités terminées sur les 7 derniers jours (toute la classe). */
  activitiesWeek: number;
  /** Chapitres validés par une épreuve (toute la classe). */
  trialsPassed: number;
  /** Score moyen aux tests de positionnement A et B, en %. */
  placementA: number | null;
  placementB: number | null;
};

const DAY = 86400000;
const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null);
/** Même nom d'établissement, à la casse, aux accents et aux espaces près. */
export const sameSchool = (a: string, b: string) => normalizeSchool(a) !== '' && normalizeSchool(a) === normalizeSchool(b);
export const normalizeSchool = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function classSummary(pupils: SchoolPupil[], results: SchoolResult[], now = Date.now()): ClassSummary {
  const since = now - 7 * DAY;
  const week = pupils.map(p => p.progress.attempts.filter(a => Date.parse(a.date) >= since));
  const passed = pupils.reduce((n, p) => n + new Set(p.progress.attempts.filter(a => a.chapter && a.correct >= 7).map(a => a.chapter)).size, 0);
  const pct = (form: 'A' | 'B') => avg(results.filter(r => r.form === form && r.total > 0).map(r => (r.correct / r.total) * 100));
  return {
    pupils: pupils.length,
    active7: pupils.filter(p => Date.parse(p.last_active_at) >= since).length,
    minutesWeek: pupils.length ? Math.round(week.reduce((n, list) => n + list.reduce((m, a) => m + (a.minutes ?? 0), 0), 0) / pupils.length) : 0,
    activitiesWeek: week.reduce((n, list) => n + list.length, 0),
    trialsPassed: passed,
    placementA: pct('A'),
    placementB: pct('B'),
  };
}

/** Activité d'un élève pour le bilan : épreuves de chapitre validées et séries réussies (≥ 80 %) par niveau. */
export type PupilActivity = { trials: number; series: Record<2 | 3 | 4, number> };
export function pupilActivity(attempts: Attempt[]): PupilActivity {
  const trials = new Set(attempts.filter(a => a.chapter && a.correct >= 7).map(a => a.chapter)).size;
  const series: Record<2 | 3 | 4, number> = { 2: 0, 3: 0, 4: 0 };
  for (const a of attempts) if (a.series && a.total > 0 && a.correct / a.total >= 0.8) series[a.series] += 1;
  return { trials, series };
}
/** Chapitres validés par une épreuve, avec le nombre d'élèves qui l'ont validée. */
export function trialsByChapter(pupils: { attempts: Attempt[] }[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const p of pupils) for (const k of new Set(p.attempts.filter(a => a.chapter && a.correct >= 7).map(a => a.chapter!))) out.set(k, (out.get(k) ?? 0) + 1);
  return out;
}
