import { describe, expect, it } from 'vitest';
import { classSummary, normalizeSchool, pupilActivity, sameSchool, trialsByChapter } from '@/lib/school';
import { cleanAnswers, summarize, SURVEY } from '@/lib/survey';
import { reportedStep, reportInput } from '@/lib/reports';
import { EXPLAIN } from '@/lib/explain';
import { getSkill, SKILLS } from '@/lib/skills';
import type { Attempt } from '@/lib/pisan';
import type { FigureKind } from '@/lib/figures';

const now = Date.parse('2026-12-10T12:00:00Z');
const at = (days: number) => new Date(now - days * 86400000).toISOString();
const a = (over: Partial<Attempt>): Attempt => ({ kind: 'workshop', notion: 'algebra', correct: 1, total: 1, date: at(1), minutes: 5, ...over } as Attempt);

describe('Vue chef d’établissement', () => {
  it('reconnaît le même établissement malgré casse, accents et espaces', () => {
    expect(normalizeSchool('  Lycée  Massignon – Casa ')).toBe('lycee massignon casa');
    expect(sameSchool('LFI-LM Casa Anfa', 'lfi lm casa  anfa')).toBe(true);
    expect(sameSchool('Lycée A', 'Lycée B')).toBe(false);
    expect(sameSchool('', '')).toBe(false);
  });
  it('agrège une classe sans nom d’élève', () => {
    const s = classSummary([
      { last_active_at: at(1), progress: { attempts: [a({ minutes: 20 }), a({ chapter: 'roots' as FigureKind, correct: 7, total: 8 }), a({ chapter: 'roots' as FigureKind, correct: 8, total: 8 }), a({ date: at(30), minutes: 99 })] } },
      { last_active_at: at(20), progress: { attempts: [a({ date: at(20) })] } },
    ], [{ form: 'A', correct: 2, total: 4 }, { form: 'A', correct: 4, total: 4 }, { form: 'B', correct: 3, total: 4 }], now);
    expect(s.pupils).toBe(2);
    expect(s.active7).toBe(1);
    expect(s.trialsPassed).toBe(1); // même chapitre validé deux fois : compté une fois
    expect(s.placementA).toBe(75);
    expect(s.placementB).toBe(75);
    expect(JSON.stringify(s)).not.toMatch(/nickname/);
  });
  it('compte épreuves et séries réussies par élève et par chapitre', () => {
    const attempts = [a({ series: 2, correct: 4, total: 5 }), a({ series: 2, correct: 3, total: 5 }), a({ series: 4, correct: 5, total: 5 }), a({ chapter: 'roots' as FigureKind, correct: 6, total: 8 })];
    expect(pupilActivity(attempts)).toEqual({ trials: 0, series: { 2: 1, 3: 0, 4: 1 } });
    const byChapter = trialsByChapter([{ attempts: [a({ chapter: 'roots' as FigureKind, correct: 7, total: 8 })] }, { attempts: [a({ chapter: 'roots' as FigureKind, correct: 8, total: 8 })] }]);
    expect(byChapter.get('roots')).toBe(2);
  });
});

describe('Questionnaire de fin de pilote', () => {
  const full = Object.fromEntries(SURVEY.filter(q => q.kind !== 'text').map(q => [q.id, 1]));
  it('exige toutes les questions fermées, dans les bornes', () => {
    expect(cleanAnswers(full)).not.toBeNull();
    expect(cleanAnswers({ ...full, liked: 4 })).toBeNull();
    expect(cleanAnswers({ ...full, liked: 1.5 })).toBeNull();
    const { liked: _liked, ...partial } = full;
    expect(cleanAnswers(partial)).toBeNull();
    expect(cleanAnswers([])).toBeNull();
  });
  it('garde un commentaire court et retire adresses et numéros', () => {
    const r = cleanAnswers({ ...full, improve: `  écrire à moi@test.fr ou au 06 12 34 56 78 ${'x'.repeat(400)}` });
    expect(r?.['improve']).not.toMatch(/@|06 12/);
    expect(String(r?.['improve']).length).toBeLessThanOrEqual(300);
    expect(cleanAnswers({ ...full, extra: 'ignoré' })).not.toHaveProperty('extra');
  });
  it('agrège les réponses et ignore les lignes invalides', () => {
    const s = summarize([{ ...full, liked: 3 }, { ...full, liked: 2 }, { ...full, liked: 0, improve: 'Plus de géométrie' }, { bad: true }]);
    expect(s.count).toBe(3);
    expect(s.questions.find(q => q.id === 'liked')).toEqual({ id: 'liked', counts: [1, 0, 1, 1], agree: 67 });
    expect(s.questions.find(q => q.id === 'level')?.agree).toBeNull();
    expect(s.comments).toEqual(['Plus de géométrie']);
  });
});

describe('Signaler une erreur dans « Expliquer »', () => {
  it('accepte le contexte et retrouve la question à partir du chapitre de la compétence', () => {
    expect(reportInput.safeParse({ skill: SKILLS[0]!.id, seed: 3, step: 0, context: 'explain', lang: 'fr', reason: 'unclear' }).success).toBe(true);
    const [kind, templates] = Object.entries(EXPLAIN)[0]!;
    const skill = SKILLS.find(s => s.chapter === kind)!;
    expect(getSkill(skill.id)).toBeTruthy();
    for (let n = 0; n < templates!.length; n++) expect(reportedStep(skill.id, 42, n, 'explain')).not.toBeNull();
    expect(reportedStep(skill.id, 42, templates!.length, 'explain')).toBeNull();
  });
});
