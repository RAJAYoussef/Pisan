import { mastery, type Profile, type Progress } from './pisan';
import { NOTIONS, type Notion, type NotionId } from './curriculum';
import type { DysPrefs } from './dys';
import type { FigureKind } from './figures';
import { getSkill, SKILLS, skillStatus, type Skill } from './skills';
import { assignedTo, assignmentProgress, daysLeft } from './assignments';
export type ClassStudent = { id: string; profile: Profile; progress: Progress; last_active_at: string; dys_default: DysPrefs | null; streak_count?: number; streak_last_day?: string | null; freezes?: number };
export const normalizeClassCode = (code: string) => code.trim().replace(/-/g, '').toUpperCase();
export const displayClassCode = (code: string) => `${code.slice(0, 2)}-${code.slice(2)}`;
/** Lien à ouvrir (ou QR code à scanner) pour rejoindre une classe : l'appli élève, avec le code en paramètre. */
export const classJoinUrl = (origin: string, code: string) => `${origin.replace(/\/+$/, '')}/app?classe=${encodeURIComponent(normalizeClassCode(code))}`;
/** Le code de classe porté par l'adresse (« ?classe=… »), ou null s'il est absent ou mal formé. */
export function joinCodeFromSearch(search: string): string | null {
  const raw = new URLSearchParams(search).get('classe');
  if (!raw) return null;
  const code = normalizeClassCode(raw);
  return /^[A-Z0-9]{4,16}$/.test(code) ? code : null;
}
export const masteryBand = (value: number) => value < 40 ? 'low' : value < 80 ? 'medium' : 'high';
export const isInactive = (last: string, now: number) => now - Date.parse(last) >= 3 * 86400000;
export const blockingNotions = (students: ClassStudent[], notions: Notion[] = NOTIONS) => notions.map(n => ({ notion: n, count: students.filter(s => s.progress.attempts.some(a => a.notion === n.id) && mastery(s.progress, n.id) < 40).length })).filter(n => n.count >= 2);
const cell = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? "'" : '') + value.replace(/"/g, '""')}"`;
export function classCsv(students: ClassStudent[], notions: { id: NotionId; label: string }[], labels: { nickname: string; lastActive: string }) {
 return '\uFEFF' + [[labels.nickname, labels.lastActive, ...notions.map(n => n.label)], ...students.map(s => [s.profile.nickname, s.last_active_at, ...notions.map(n => String(mastery(s.progress, n.id)))])].map(row => row.map(cell).join(',')).join('\r\n');
}

/** Compétences des parcours où au moins deux élèves sont bloqués (commencées sans être acquises, ou à revoir). */
export function blockingSkills(students: ClassStudent[], kinds: FigureKind[]) {
  return SKILLS.filter(s => kinds.includes(s.chapter))
    .map(skill => ({ skill, count: students.filter(st => ['started', 'review'].includes(skillStatus(st.progress.attempts, skill.id))).length }))
    .filter(x => x.count >= 2)
    .sort((a, b) => b.count - a.count);
}

// ───────────── « À traiter » : ce qui demande l'attention de l'enseignant ─────────────

export type TodoItem =
  | { kind: 'stuck'; student: ClassStudent; skill: Skill; tries: number }
  | { kind: 'late'; assignment: { id: string; title: string }; pupils: ClassStudent[]; days: number }
  | { kind: 'inactive'; student: ClassStudent; days: number }
  | { kind: 'review'; student: ClassStudent; skill: Skill };
export const STUCK_TRIES = 2;
export const QUIET_DAYS = 7;
const DAY_MS = 86400000;

/**
 * Les alertes de la classe, les plus urgentes d'abord : un élève bloqué sur une compétence (au moins 2 parcours
 * terminés sans réussite, pas encore acquise), un devoir en retard non terminé, un élève sans activité depuis
 * 7 jours, un mini-contrôle raté. Au plus `max` lignes.
 */
export function teacherTodo(students: ClassStudent[], assignments: AssignmentLike[], now = Date.now(), max = 8): TodoItem[] {
  const stuck: TodoItem[] = [], review: TodoItem[] = [], inactive: TodoItem[] = [], late: TodoItem[] = [];
  for (const st of students) {
    const attempts = st.progress.attempts;
    const tried = new Map<string, number>();
    for (const a of attempts) if (a.skill && !a.review && !a.series && a.correct < a.total) tried.set(a.skill, (tried.get(a.skill) ?? 0) + 1);
    for (const [id, tries] of tried) {
      const skill = getSkill(id);
      if (skill && tries >= STUCK_TRIES && skillStatus(attempts, id) !== 'mastered') stuck.push({ kind: 'stuck', student: st, skill, tries });
    }
    for (const skill of SKILLS) if (skillStatus(attempts, skill.id) === 'review') review.push({ kind: 'review', student: st, skill });
    const quiet = Math.floor((now - Date.parse(st.last_active_at)) / DAY_MS);
    if (Number.isFinite(quiet) && quiet >= QUIET_DAYS) inactive.push({ kind: 'inactive', student: st, days: quiet });
  }
  for (const a of assignments) {
    const days = -daysLeft(a.due_date, now);
    if (days <= 0 || days > 14) continue;
    const pupils = students.filter(st => assignedTo(a, st.id) && !assignmentProgress(st.progress.attempts, a).complete);
    if (pupils.length) late.push({ kind: 'late', assignment: { id: a.id, title: a.title }, pupils, days });
  }
  stuck.sort((x, y) => (y as { tries: number }).tries - (x as { tries: number }).tries);
  inactive.sort((x, y) => (y as { days: number }).days - (x as { days: number }).days);
  return [...stuck, ...late, ...inactive, ...review].slice(0, max);
}
type AssignmentLike = Parameters<typeof assignmentProgress>[1] & { id: string; title: string; due_date: string; member_ids?: string[] | null };
