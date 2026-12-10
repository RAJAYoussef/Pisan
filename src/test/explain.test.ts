import { describe, expect, it } from 'vitest';
import { EXPLAIN, explainSeries, explainStep, hasExplain } from '@/lib/explain';
import { seeded } from '@/lib/exercises';
import { gradeStep, newTicket, seriesSkills, startSeries, ticketAttempts, ticketSteps } from '@/lib/skill-session';
import { getSkill, skillState, skillsFor } from '@/lib/skills';
import type { FigureKind } from '@/lib/figures';

const LANGS = ['fr', 'en', 'ar', 'es'] as const;
const kinds = Object.keys(EXPLAIN) as FigureKind[];

describe('Niveau « Expliquer » : contenus', () => {
  it('covers every collège chapter with at least 3 questions', () => {
    for (const k of ['fractions', 'decimals', 'proportion', 'lines', 'symmetry', 'measures', 'data', 'arith', 'polygons', 'stats', 'relatives', 'expressions', 'primes', 'angles', 'surfaces', 'chance', 'pythagoras', 'thales', 'signs', 'sci', 'literal', 'linear', 'powers', 'equations'] as FigureKind[]) {
      expect(EXPLAIN[k]?.length ?? 0, k).toBeGreaterThanOrEqual(3);
    }
  });
  it('every question, on 200 draws, is a well-formed choice in four languages', () => {
    for (const kind of kinds) {
      EXPLAIN[kind]!.forEach((tpl, n) => {
        for (let seed = 1; seed <= 200; seed++) {
          const step = tpl.build(seeded(seed * 7919 + n));
          const where = `${kind}.${n} seed ${seed}`;
          expect(step.type, where).toBe('choice');
          if (step.type !== 'choice') continue;
          expect(step.answer, where).toBeGreaterThanOrEqual(0);
          expect(step.answer, where).toBeLessThan(step.options.length);
          for (const lang of LANGS) {
            const texts = [step.prompt[lang], step.hint[lang], ...step.options.map(o => o[lang])];
            for (const text of texts) {
              expect(text.trim().length, `${where} ${lang}`).toBeGreaterThan(0);
              expect(text, `${where} ${lang}`).not.toMatch(/undefined|NaN|Infinity|\[object/);
            }
            const labels = step.options.map(o => o[lang]);
            expect(new Set(labels).size, `${where} ${lang} options distinctes`).toBe(labels.length);
          }
          expect(gradeStep(step, { type: 'choice', choice: step.answer }), where).toBe(true);
        }
      });
    }
  });
  it('« Qui a raison ? » never puts the same sentence in both mouths', () => {
    for (const kind of kinds) EXPLAIN[kind]!.forEach((tpl, n) => {
      for (let seed = 1; seed <= 100; seed++) {
        const step = tpl.build(seeded(seed * 31 + n));
        if (step.type !== 'choice' || !step.prompt.fr.includes('Qui a raison')) continue;
        const said = step.prompt.fr.split('\n').filter(l => l.includes('«')).map(l => l.slice(l.indexOf('«')));
        expect(said.length, `${kind}.${n}`).toBe(2);
        expect(said[0], `${kind}.${n} seed ${seed}`).not.toBe(said[1]);
      }
    });
  });
});

describe('Niveau « Expliquer » : séries', () => {
  it('a series draws 5 questions of the chapter, the skill’s own first', () => {
    const ids = explainSeries('fractions', 'frac-compare', 5, seeded(3));
    expect(ids).toHaveLength(5);
    expect(ids.every(id => id.startsWith('fractions.'))).toBe(true);
    expect(ids).toContain('fractions.2'); // la question rattachée à frac-compare
    expect(explainStep('fractions.99', 1, seeded)).toBeNull();
  });
  it('only chapters with content offer the level', () => {
    expect(hasExplain('fractions')).toBe(true);
    const skill = skillsFor('fractions')[0]!;
    expect(seriesSkills(skill, 4, seeded(1))).toHaveLength(5);
  });
  it('the signed ticket replays the same steps, and a passed series never validates the skill', () => {
    const t = startSeries('a'.repeat(64), 'frac-compare', 4, seeded(9))!;
    const steps = ticketSteps(t)!;
    expect(steps).toHaveLength(5);
    expect(ticketSteps({ ...t })!.map(s => s.prompt.fr)).toEqual(steps.map(s => s.prompt.fr));
    const finished = { ...t, step: steps.length, missed: [1] };
    const [attempt] = ticketAttempts(finished, steps)!;
    expect(attempt).toMatchObject({ skill: 'frac-compare', series: 4, correct: 4, total: 5 });
    expect(skillState([attempt!], 'frac-compare').status).toBe('todo');
    // Une liste trafiquée (trop de questions) est refusée.
    expect(ticketSteps({ ...newTicket('a'.repeat(64), 'series', Array(6).fill('fractions.0'), seeded(2)), series: { level: 4, skill: 'frac-compare' } })).toBeNull();
    expect(getSkill('frac-compare')?.chapter).toBe('fractions');
  });
});
