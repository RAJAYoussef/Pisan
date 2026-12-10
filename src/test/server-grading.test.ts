import { beforeEach, describe, expect, it, vi } from 'vitest';

// Fonctions serveur « pour de vrai » : le validateur zod est appliqué, la base est simulée.
const db = vi.hoisted(() => ({ row: null as unknown as { profile: Record<string, unknown>; progress: { attempts: Record<string, unknown>[]; unlocked: string[] } }, recorded: [] as Record<string, unknown>[], runs: new Map<string, { hash: string; step: number; missed: number[] }>() }));
vi.mock('@tanstack/react-start', () => ({
  createServerFn: () => {
    let validator: { parse: (v: unknown) => unknown } | null = null;
    const b = { middleware: () => b, inputValidator: (v: { parse: (x: unknown) => unknown }) => { validator = v; return b; }, handler: (fn: (i: { data: unknown }) => unknown) => async (input: { data: unknown }) => fn({ data: validator ? validator.parse(input.data) : input.data }) };
    return b;
  },
}));
vi.mock('@/integrations/supabase/client.server', () => {
  const chain: Record<string, unknown> = {};
  Object.assign(chain, { select: () => chain, eq: () => chain, single: async () => ({ data: db.row, error: null }), maybeSingle: async () => ({ data: db.row, error: null }) });
  return { supabaseAdmin: { from: () => chain, rpc: async (name: string, a: { p_attempt: Record<string, unknown>; p_hash: string; p_ref: string; p_step: number; p_ok: boolean; p_total: number }) => {
    // Même logique que public.pisan_skill_check / pisan_skill_result (migration 0013).
    if (name === 'pisan_skill_check') {
      const run = db.runs.get(a.p_ref) ?? { hash: a.p_hash, step: 0, missed: [] };
      db.runs.set(a.p_ref, run);
      if (run.hash !== a.p_hash || run.step !== a.p_step || a.p_step >= a.p_total) return { data: { stale: true }, error: null };
      if (a.p_ok) run.step += 1; else if (!run.missed.includes(a.p_step)) run.missed.push(a.p_step);
      return { data: { stale: false, step: run.step, missed: [...run.missed] }, error: null };
    }
    if (name === 'pisan_skill_result') { const run = db.runs.get(a.p_ref); return { data: run && run.hash === a.p_hash ? { step: run.step, missed: run.missed } : null, error: null }; }
    if (name !== 'append_pisan_attempt') return { data: null, error: null };
    db.recorded.push(a.p_attempt);
    db.row.progress = { ...db.row.progress, attempts: [...db.row.progress.attempts, a.p_attempt] };
    return { data: { progress: db.row.progress, streak: { count: 1, last_day: '2026-11-17', freezes: 0, used_freeze: false, restarted: false } }, error: null };
  } } };
});

import { consolidationOk, gradeExam, profileProgramme, replayDiagnostic } from '@/lib/grading';
import { advance, gradeStep, newTicket, seriesSkills, trialPassed, readTicket, signTicket, ticketAttempts, ticketSteps, type StepAnswer } from '@/lib/skill-session';
import { getSkill, reviewStep, SKILLS, skillsFor, skillState, type Step } from '@/lib/skills';
import { getNotion } from '@/lib/curriculum';
import { diagnosticPath, nextIndex, pickQuestion, startIndex, type DiagAnswer } from '@/lib/diagnostic';
import * as fns from '@/lib/grading.functions';
import { saveAttempt } from '@/lib/session.functions';

const TOKEN = 'c'.repeat(64);
const call = <T,>(fn: unknown, data: unknown) => (fn as (i: { data: unknown }) => Promise<T>)({ data });
beforeEach(() => {
  process.env['SUPABASE_SERVICE_ROLE_KEY'] = 'test-service-key';
  db.recorded = [];
  db.runs.clear();
  db.row = { profile: { nickname: 'A', country: 'ma', grade: 2, lang: 'fr' }, progress: { attempts: [], unlocked: [] } };
});

/** La réponse juste d'une étape, telle que l'appli l'enverrait. */
function rightAnswer(step: Step): StepAnswer {
  switch (step.type) {
    case 'choice': return { type: 'choice', choice: step.answer };
    case 'tap': return { type: 'tap', id: step.answer };
    case 'chips': return { type: 'chips', tokens: step.ordered ? step.groups[0]! : step.groups.flatMap((g, i) => [...(i ? ['='] : []), ...g.flatMap((t, j) => (j ? ['+', t] : [t]))]) };
    case 'number': return { type: 'number', text: String(step.answer).replace('.', ',') };
    case 'sentence': return { type: 'sentence', blanks: step.parts.filter((p): p is { options: never[]; answer: number[] } => 'options' in p).map(b => b.answer[0]!) };
    case 'grid': return { type: 'grid', x: step.answer.x, y: step.answer.y };
    case 'widget': {
      const w = step.widget;
      switch (w.kind) {
        case 'squares': return { type: 'widget', state: { angle: 90, poured: true } };
        case 'thales': return { type: 'widget', state: { m: w.problem.am } };
        case 'inscribed': return { type: 'widget', state: { span: 70 } };
        case 'line': return { type: 'widget', state: { a: w.a, b: w.b } };
        case 'tangent': return { type: 'widget', state: { x: w.target } };
        case 'level': { const m = w.values.reduce((t, x) => t + x, 0) / w.values.length; return { type: 'widget', state: { values: w.values.map(() => m), hand: 0 } }; }
        case 'fraction-bars': { const s = Math.sign(w.left.n * w.right.d - w.right.n * w.left.d); return { type: 'widget', state: { left: w.left.n, right: w.right.n, relation: s > 0 ? '>' : s < 0 ? '<' : '=' } }; }
        case 'fraction-equivalence': return { type: 'widget', state: { shaded: w.source.n * w.factor } };
        case 'fraction-addition': return { type: 'widget', state: { shaded: w.left.n + w.right.n } };
        case 'fraction-numberline': return { type: 'widget', state: { position: w.target.n / w.target.d } };
      }
    }
  }
}
/** Une réponse fausse du même type. */
function wrongAnswer(step: Step): StepAnswer {
  const r = rightAnswer(step);
  switch (r.type) {
    case 'choice': return { ...r, choice: r.choice + 1 };
    case 'tap': return { ...r, id: `${r.id}x` };
    case 'chips': return { ...r, tokens: [...r.tokens].reverse().concat('=') };
    case 'number': return { ...r, text: '123456' };
    case 'sentence': return { ...r, blanks: r.blanks.map(b => b + 1) };
    case 'grid': return { ...r, x: r.x + 1 };
    case 'widget': return { type: 'widget', state: {} };
  }
}

describe('Le serveur corrige chaque étape de chaque parcours', () => {
  it('accepts the right answer and refuses a wrong one, for every skill and many draws', () => {
    for (const skill of SKILLS) for (let seed = 0; seed < 25; seed++) for (const step of skill.build(seed).steps) {
      expect(gradeStep(step, rightAnswer(step)), `${skill.id} #${seed} ${step.type}`).toBe(true);
      expect(gradeStep(step, wrongAnswer(step)), `${skill.id} #${seed} ${step.type} (faux)`).toBe(false);
    }
  });
  it('refuses an answer of another type, and chips that are not on offer', () => {
    const step = getSkill('pyth-compute')!.build(1).steps[1]!;
    expect(gradeStep(step, { type: 'number', text: '1' })).toBe(false);
    if (step.type !== 'chips') throw new Error();
    expect(gradeStep(step, { type: 'chips', tokens: ['X²', '=', 'Y²'] })).toBe(false);
  });
});

describe('Jeton signé', () => {
  const HASH = 'd'.repeat(64);
  it('is refused if altered, used by another learner, or expired', async () => {
    const t = newTicket(HASH, 'skill', ['vec-sum']);
    const signed = await signTicket(t, 'k');
    expect(await readTicket(signed, 'k', HASH)).toEqual(t);
    const [body, mac] = signed.split('.');
    const forged = btoa(JSON.stringify({ ...t, missed: [], step: 99 })).replace(/=+$/, '');
    expect(await readTicket(`${forged}.${mac}`, 'k', HASH)).toBeNull();
    expect(await readTicket(`${body}.${mac!.slice(0, -2)}AA`, 'k', HASH)).toBeNull();
    expect(await readTicket(signed, 'other-key', HASH)).toBeNull();
    expect(await readTicket(signed, 'k', 'e'.repeat(64))).toBeNull();
    expect(await readTicket(signed, 'k', HASH, t.exp + 1)).toBeNull();
  });
  it('keeps every first-try error: a step answered wrong then right still counts as missed', () => {
    let t = newTicket(HASH, 'skill', ['pyth-discover']);
    const steps = ticketSteps(t)!;
    expect(ticketAttempts(t, steps)).toBeNull(); // rien à enregistrer avant la fin
    t = advance(t, steps, wrongAnswer(steps[0]!))!.ticket;
    t = advance(t, steps, wrongAnswer(steps[0]!))!.ticket;
    expect(t).toMatchObject({ step: 0, missed: [0] });
    for (const step of steps) t = advance(t, steps, rightAnswer(step))!.ticket;
    expect(advance(t, steps, rightAnswer(steps[0]!))).toBeNull(); // plus rien à vérifier
    expect(ticketAttempts(t, steps)).toEqual([expect.objectContaining({ skill: 'pyth-discover', correct: 2, total: 3, ref: t.ref })]);
  });
  it('a quick check records each skill on its own, from the server draw', () => {
    let t = newTicket(HASH, 'review', ['stats-median', 'vec-sum']);
    const steps = ticketSteps(t)!;
    t = advance(t, steps, wrongAnswer(steps[0]!))!.ticket;
    for (const step of steps) t = advance(t, steps, rightAnswer(step))!.ticket;
    expect(ticketAttempts(t, steps)!.map(a => [a.skill, a.review, a.correct])).toEqual([['stats-median', true, 0], ['vec-sum', true, 1]]);
  });
});

describe('Contrôle, diagnostic, consolidation', () => {
  it('the mock test is graded from the choices only', () => {
    const qs = getNotion('algebra').questions;
    expect(gradeExam('algebra', qs.map(q => q.answer))).toEqual({ correct: qs.length, total: qs.length });
    expect(gradeExam('algebra', qs.map(q => q.answer + 1))).toEqual({ correct: 0, total: qs.length });
    expect(gradeExam('algebra', [0])).toBeNull();
  });
  it('the diagnostic is replayed exactly as the app asked it', () => {
    const { level, notions } = profileProgramme({ country: 'ma', grade: 2 });
    const path = diagnosticPath(level, notions);
    for (const pattern of [[1, 1, 1, 1, 1, 1], [0, 0, 0, 0, 0, 0], [1, 0, 1, 0, 0, 1]]) {
      // Simulation de l'écran : il choisit la bonne réponse quand le motif vaut 1.
      let idx = startIndex(path, level); const asked: DiagAnswer[] = []; const choices: number[] = [];
      for (const good of pattern) {
        const q = pickQuestion(path, idx, asked)!;
        const choice = good ? q.question.answer : (q.question.answer + 1) % q.question.options.length;
        choices.push(choice); asked.push({ notion: q.notion.id, qIndex: q.qIndex, correct: Boolean(good) }); idx = nextIndex(path, q.idx, Boolean(good));
      }
      const replay = replayDiagnostic(level, notions, choices)!;
      expect(replay.answers).toEqual(asked);
      expect(replay.correct).toBe(pattern.filter(Boolean).length);
    }
  });
  it('consolidation unlocks only when every answer is right', () => {
    const qs = getNotion('fractions').questions.slice(0, 3);
    expect(consolidationOk('fractions', qs.map(q => q.answer))).toEqual({ total: qs.length });
    expect(consolidationOk('fractions', qs.map((q, i) => (i ? q.answer : q.answer + 1)))).toBeNull();
  });
});

describe('Fonctions serveur : plus de score déclaré par le navigateur', () => {
  it('a score can no longer be posted for a test, a diagnostic or a skill', async () => {
    const forged = (attempt: Record<string, unknown>) => call(saveAttempt, { token: TOKEN, attempt: { notion: 'algebra', date: '2026-11-17', minutes: 1, ...attempt } });
    await expect(forged({ kind: 'exam', correct: 20, total: 20 })).rejects.toThrow();
    await expect(forged({ kind: 'diagnostic', correct: 6, total: 6 })).rejects.toThrow();
    await expect(forged({ kind: 'workshop', correct: 20, total: 20 })).rejects.toThrow();
    await expect(forged({ kind: 'workshop', notion: 'vectors', correct: 4, total: 4, skill: 'vec-sum' })).rejects.toThrow();
    await expect(forged({ kind: 'workshop', correct: 1, total: 1 })).resolves.toBeTruthy(); // petite activité : 1 point au plus
    expect(db.recorded).toHaveLength(1);
  });
  it('the mock test is graded and recorded by the server', async () => {
    const qs = getNotion('algebra').questions;
    const r = await call<{ correct: number; total: number }>(fns.submitExam, { token: TOKEN, notion: 'algebra', choices: qs.map((q, i) => (i ? q.answer : q.answer + 1)) });
    expect(r).toMatchObject({ correct: qs.length - 1, total: qs.length });
    expect(db.recorded).toEqual([expect.objectContaining({ kind: 'exam', notion: 'algebra', correct: qs.length - 1, total: qs.length })]);
  });
  it('a whole skill goes through the server, is recorded once, and a forged ticket is refused', async () => {
    const start = await call<{ seeds: number[]; ticket: string }>(fns.startSkillSession, { token: TOKEN, kind: 'skill', skills: ['vec-sum'] });
    const steps = getSkill('vec-sum')!.build(start.seeds[0]!).steps;
    let ticket = start.ticket;
    const first = await call<{ ok: boolean; ticket: string }>(fns.checkSkillStep, { token: TOKEN, ticket, answer: wrongAnswer(steps[0]!) });
    expect(first.ok).toBe(false);
    ticket = first.ticket;
    await expect(call(fns.finishSkillSession, { token: TOKEN, ticket })).rejects.toThrow(); // pas fini
    for (const step of steps) ticket = (await call<{ ok: boolean; ticket: string }>(fns.checkSkillStep, { token: TOKEN, ticket, answer: rightAnswer(step) })).ticket;
    await call(fns.finishSkillSession, { token: TOKEN, ticket });
    await call(fns.finishSkillSession, { token: TOKEN, ticket }); // rejoué : pas de second enregistrement
    expect(db.recorded).toEqual([expect.objectContaining({ kind: 'workshop', skill: 'vec-sum', correct: steps.length - 1, total: steps.length })]);
    // Un autre élève ne peut pas utiliser ce jeton.
    await expect(call(fns.checkSkillStep, { token: 'f'.repeat(64), ticket, answer: rightAnswer(steps[0]!) })).rejects.toThrow();
  });
  it('replaying an old ticket can neither erase a mistake nor test answers for free', async () => {
    const start = await call<{ seeds: number[]; ticket: string }>(fns.startSkillSession, { token: TOKEN, kind: 'skill', skills: ['vec-sum'] });
    const steps = getSkill('vec-sum')!.build(start.seeds[0]!).steps;
    const wrong = await call<{ ok: boolean; ticket: string }>(fns.checkSkillStep, { token: TOKEN, ticket: start.ticket, answer: wrongAnswer(steps[0]!) });
    expect(wrong.ok).toBe(false);
    // On repart du jeton d'avant l'erreur, avec la bonne réponse : l'erreur reste comptée.
    let ticket = (await call<{ ok: boolean; ticket: string }>(fns.checkSkillStep, { token: TOKEN, ticket: start.ticket, answer: rightAnswer(steps[0]!) })).ticket;
    // Et ce vieux jeton ne sert plus à rien une fois l'étape passée.
    await expect(call(fns.checkSkillStep, { token: TOKEN, ticket: start.ticket, answer: rightAnswer(steps[0]!) })).rejects.toThrow(/expirée/);
    for (const step of steps.slice(1)) ticket = (await call<{ ok: boolean; ticket: string }>(fns.checkSkillStep, { token: TOKEN, ticket, answer: rightAnswer(step) })).ticket;
    await call(fns.finishSkillSession, { token: TOKEN, ticket });
    expect(db.recorded).toEqual([expect.objectContaining({ skill: 'vec-sum', correct: steps.length - 1, total: steps.length })]);
  });
});

describe('Séries d’entraînement (niveaux 2 et 3)', () => {
  // Une compétence qui n'est pas la première de son chapitre : le niveau 3 peut la mélanger avec les précédentes.
  const target = SKILLS.find(s => skillsFor(s.chapter).findIndex(x => x.id === s.id) >= 2)!;
  const before = skillsFor(target.chapter).slice(0, skillsFor(target.chapter).findIndex(x => x.id === target.id)).map(s => s.id);
  it('level 2 asks the same skill 5 times; level 3 mixes it (3 times) with earlier skills of the chapter', () => {
    expect(seriesSkills(target, 2)).toEqual(Array(5).fill(target.id));
    for (let i = 0; i < 20; i++) {
      const mix = seriesSkills(target, 3);
      expect(mix).toHaveLength(6);
      expect(mix.filter(id => id === target.id).length).toBeGreaterThanOrEqual(3);
      expect(mix.filter(id => id !== target.id).every(id => before.includes(id))).toBe(true);
    }
    const first = skillsFor(target.chapter)[0]!;
    expect(seriesSkills(first, 3)).toEqual(Array(6).fill(first.id));
  });
  it('the server draws the series, grades it, and records one line that never validates the skill', async () => {
    const start = await call<{ seeds: number[]; skills: string[]; ticket: string }>(fns.startSkillSession, { token: TOKEN, kind: 'series', skills: [target.id], level: 3 });
    expect(start.skills).toHaveLength(6);
    const steps = start.skills.map((id, i) => reviewStep(getSkill(id)!, start.seeds[i]!));
    let ticket = (await call<{ ok: boolean; ticket: string }>(fns.checkSkillStep, { token: TOKEN, ticket: start.ticket, answer: wrongAnswer(steps[0]!) })).ticket;
    for (const step of steps) ticket = (await call<{ ok: boolean; ticket: string }>(fns.checkSkillStep, { token: TOKEN, ticket, answer: rightAnswer(step) })).ticket;
    await call(fns.finishSkillSession, { token: TOKEN, ticket });
    expect(db.recorded).toEqual([expect.objectContaining({ kind: 'workshop', skill: target.id, series: 3, correct: 5, total: 6 })]);
    const perfect = { ...(db.recorded[0] as object), correct: 6, total: 6 } as { skill: string; correct: number; total: number; date: string; series: number };
    expect(skillState([perfect], target.id).status).toBe('todo');
  });
  it('a series needs exactly one known skill', async () => {
    await expect(call(fns.startSkillSession, { token: TOKEN, kind: 'series', skills: [target.id, target.id], level: 2 })).rejects.toThrow();
    await expect(call(fns.startSkillSession, { token: TOKEN, kind: 'series', skills: [target.id], level: 5 })).rejects.toThrow();
  });
});

describe('Épreuve de fin de chapitre', () => {
  const chapter = 'vectors' as const;
  const skills = skillsFor(chapter);
  const master = (n: number) => skills.slice(0, n).map(s => ({ kind: 'workshop', notion: 'vectors', skill: s.id, correct: 4, total: 4, date: '2026-12-01T10:00:00Z', minutes: 5 }));
  it('stays closed until 60 % of the chapter is mastered', async () => {
    db.row.progress.attempts = master(Math.ceil(skills.length * 0.6) - 1);
    await expect(call(fns.startSkillSession, { token: TOKEN, kind: 'chapter', skills: [skills[0]!.id] })).rejects.toThrow(/pas encore ouverte/);
  });
  it('8 questions from the chapter, one answer each, recorded once; 7/8 validates', async () => {
    db.row.progress.attempts = master(skills.length);
    const start = await call<{ seeds: number[]; skills: string[]; ticket: string }>(fns.startSkillSession, { token: TOKEN, kind: 'chapter', skills: [skills[0]!.id] });
    expect(start.skills).toHaveLength(8);
    expect(start.skills.every(id => skills.some(s => s.id === id))).toBe(true);
    expect(new Set(start.skills).size).toBe(Math.min(8, skills.length)); // chaque compétence au moins une fois si possible
    const steps = start.skills.map((id, i) => reviewStep(getSkill(id)!, start.seeds[i]!));
    let ticket = start.ticket;
    for (const [i, step] of steps.entries()) {
      const r = await call<{ ok: boolean; ticket: string }>(fns.checkSkillStep, { token: TOKEN, ticket, answer: i === 2 ? wrongAnswer(step) : rightAnswer(step) });
      expect(r.ok).toBe(i !== 2); // une réponse fausse fait quand même passer à la question suivante
      ticket = r.ticket;
    }
    await call(fns.finishSkillSession, { token: TOKEN, ticket });
    await call(fns.finishSkillSession, { token: TOKEN, ticket });
    expect(db.recorded).toEqual([expect.objectContaining({ kind: 'workshop', chapter, correct: 7, total: 8 })]);
    expect(trialPassed(db.recorded as never, chapter)).toBe(true);
    expect((db.recorded[0] as { skill?: string }).skill).toBeUndefined(); // ne touche pas l'acquisition des compétences
  });
});

describe('Série « Expliquer » par le serveur', () => {
  it('five reasoning questions, graded by the server, recorded as level 4', async () => {
    const start = await call<{ seeds: number[]; skills: string[]; ticket: string }>(fns.startSkillSession, { token: TOKEN, kind: 'series', skills: ['frac-compare'], level: 4 });
    expect(start.skills).toHaveLength(5);
    expect(start.skills.every(id => id.startsWith('fractions.'))).toBe(true);
    let ticket = start.ticket;
    const { explainStep } = await import('@/lib/explain');
    const { seeded } = await import('@/lib/exercises');
    const steps = start.skills.map((id, i) => explainStep(id, start.seeds[i]!, seeded)!);
    for (const step of steps) ticket = (await call<{ ok: boolean; ticket: string }>(fns.checkSkillStep, { token: TOKEN, ticket, answer: rightAnswer(step) })).ticket;
    await call(fns.finishSkillSession, { token: TOKEN, ticket });
    expect(db.recorded).toEqual([expect.objectContaining({ skill: 'frac-compare', series: 4, correct: 5, total: 5 })]);
  });
});
