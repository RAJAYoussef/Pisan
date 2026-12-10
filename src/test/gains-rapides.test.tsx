import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const { from } = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock('@tanstack/react-start', () => ({ createServerFn: () => { const b = { middleware: () => b, inputValidator: () => b, handler: (fn: unknown) => fn }; return b; }, useServerFn: (fn: unknown) => fn }));
vi.mock('@/integrations/supabase/auth-middleware', () => ({ requireSupabaseAuth: {} }));
vi.mock('@/integrations/supabase/client.server', () => ({ supabaseAdmin: { from: vi.fn(), rpc: vi.fn() } }));
vi.mock('qrcode', () => ({ default: { toDataURL: vi.fn(async (text: string) => `data:image/png;base64,${btoa(text)}`) } }));

import { classJoinUrl, joinCodeFromSearch, teacherTodo, type ClassStudent } from '@/lib/classroom';
import { assignmentLevel, assignmentProgress, assignmentTarget } from '@/lib/assignments';
import * as fns from '@/lib/teacher.functions';
import { ClassQrButton } from '@/components/pisan/class-qr';
import { ActivityPreview, previewEngine } from '@/components/pisan/teacher-preview';
import type { Attempt } from '@/lib/pisan';

beforeEach(() => { vi.clearAllMocks(); });
const NOW = Date.UTC(2026, 11, 10, 12);
const day = (n: number) => new Date(NOW - n * 86400000).toISOString();
const pathway = (skill: string, correct: number, total: number, ago = 1): Attempt => ({ kind: 'workshop', notion: 'vectors', skill, correct, total, date: day(ago), minutes: 5 });
const series = (skill: string, level: 2 | 3, correct: number, total: number, ago = 0): Attempt => ({ kind: 'workshop', notion: 'vectors', skill, series: level, correct, total, date: day(ago), minutes: 5 });
const pupil = (id: string, nickname: string, attempts: Attempt[], lastActive = day(0)): ClassStudent => ({ id, profile: { nickname, country: 'ma', grade: 2, lang: 'fr' }, progress: { unlocked: [], attempts }, last_active_at: lastActive, dys_default: null });

describe('QR code de classe', () => {
  it('the link opens the pupil app with the class code, and the app reads it back', () => {
    const url = classJoinUrl('https://pisan.app/', 'ab-12cd');
    expect(url).toBe('https://pisan.app/app?classe=AB12CD');
    expect(joinCodeFromSearch(new URL(url).search)).toBe('AB12CD');
    expect(joinCodeFromSearch('?classe=ab-12cd')).toBe('AB12CD');
    expect(joinCodeFromSearch('?classe=%3Cscript%3E')).toBeNull();
    expect(joinCodeFromSearch('?autre=1')).toBeNull();
  });
  it('the teacher shows a big QR code with the readable code under it', async () => {
    render(<ClassQrButton lang="fr" code="AB12CD" className="3e B" />);
    fireEvent.click(screen.getByRole('button', { name: /QR code/ }));
    const img = await screen.findByRole('img', { name: /rejoindre la classe 3e B/ });
    expect(atob(img.getAttribute('src')!.split(',')[1]!)).toBe(`${window.location.origin}/app?classe=AB12CD`);
    expect(screen.getByText('AB-12CD')).toBeTruthy();
  });
});

describe('Devoir d’un niveau précis', () => {
  const a = { skill_ids: ['vec-sum', 'vec-translation'], kind: 'skills' as const, created_at: day(3), level: 2 };
  it('level 1 by default, and always 1 for a quick check', () => {
    expect(assignmentLevel({ kind: 'skills' })).toBe(1);
    expect(assignmentLevel({ kind: 'skills', level: 3 })).toBe(3);
    expect(assignmentLevel({ kind: 'review', level: 3 })).toBe(1);
  });
  it('a level-2 assignment is done with an 80 % series per skill, made after the assignment', () => {
    expect(assignmentProgress([], a)).toMatchObject({ done: 0, complete: false, started: false });
    const old = [series('vec-sum', 2, 5, 5, 10)];
    expect(assignmentProgress(old, a).done).toBe(0); // avant le devoir : ne compte pas
    const weak = [series('vec-sum', 2, 3, 5)];
    expect(assignmentProgress(weak, a)).toMatchObject({ done: 0, started: true }); // 3/5 < 80 %
    const good = [series('vec-sum', 2, 4, 5), series('vec-translation', 3, 6, 6), series('vec-translation', 2, 5, 5)];
    expect(assignmentProgress(good, a)).toMatchObject({ done: 2, complete: true });
    // Un niveau 3 réussi ne remplace pas le niveau 2 demandé.
    expect(assignmentProgress([series('vec-sum', 3, 6, 6), series('vec-translation', 3, 6, 6)], a).done).toBe(0);
  });
  it('opens the guided pathway first if it was never done, then the series of the right level', () => {
    expect(assignmentTarget([], a)).toMatchObject({ kind: 'skill', skill: { id: 'vec-sum' } });
    expect(assignmentTarget([pathway('vec-sum', 4, 4)], a)).toMatchObject({ kind: 'series', skill: { id: 'vec-sum' }, level: 2 });
    expect(assignmentTarget([pathway('vec-sum', 4, 4), series('vec-sum', 2, 5, 5)], a)).toMatchObject({ kind: 'skill', skill: { id: 'vec-translation' } });
  });
  it('the teacher’s level is stored, and forced to 1 for a quick check', async () => {
    const insert = vi.fn(() => ({ select: () => ({ single: async () => ({ data: { id: 'a1' }, error: null }) }) }));
    from.mockImplementation((table: string) => {
      if (table === 'classes') { const c = { select: () => c, eq: () => c, single: async () => ({ data: { id: 'c1' }, error: null }) }; return c; }
      return { insert };
    });
    const create = fns.createAssignment as unknown as (i: unknown) => Promise<unknown>;
    const context = { userId: 't1', supabase: { from } };
    await create({ data: { classId: 'c1', title: 'Vecteurs', skillIds: ['vec-sum'], dueDate: '2026-12-17', kind: 'skills', level: 3, memberIds: null }, context });
    expect(insert).toHaveBeenLastCalledWith(expect.objectContaining({ kind: 'skills', level: 3 }));
    await create({ data: { classId: 'c1', title: 'Vecteurs', skillIds: ['vec-sum'], dueDate: '2026-12-17', kind: 'review', level: 3, memberIds: null }, context });
    expect(insert).toHaveBeenLastCalledWith(expect.objectContaining({ kind: 'review', level: 1 }));
  });
});

describe('À traiter', () => {
  it('lists stuck pupils first, then overdue work, then quiet pupils and failed quick checks', () => {
    const stuck = pupil('m1', 'Inès', [pathway('vec-sum', 2, 4, 3), pathway('vec-sum', 3, 4, 2), pathway('vec-sum', 2, 4, 1)]);
    const quiet = pupil('m2', 'Nathan', [], day(9));
    const failedReview = pupil('m3', 'Lina', [pathway('vec-translation', 3, 3, 10), { ...pathway('vec-translation', 0, 1, 1), review: true }]);
    const fine = pupil('m4', 'Sami', [pathway('vec-sum', 4, 4)]);
    const late = { id: 'a1', title: 'Somme de vecteurs', skill_ids: ['vec-sum'], due_date: day(2).slice(0, 10), created_at: day(5), kind: 'skills' as const, member_ids: null };
    const items = teacherTodo([stuck, quiet, failedReview, fine], [late], NOW);
    expect(items.map(i => i.kind)).toEqual(['stuck', 'late', 'inactive', 'review']);
    expect(items[0]).toMatchObject({ student: { id: 'm1' }, skill: { id: 'vec-sum' }, tries: 3 });
    const overdue = items[1] as Extract<typeof items[number], { kind: 'late' }>;
    expect(overdue.pupils.map(p => p.profile.nickname)).toEqual(['Inès', 'Nathan', 'Lina']); // Sami l'a acquis
    expect(items[2]).toMatchObject({ student: { id: 'm2' }, days: 9 });
    expect(items[3]).toMatchObject({ student: { id: 'm3' }, skill: { id: 'vec-translation' } });
  });
  it('a mastered skill, a recent pause or an old deadline raise nothing', () => {
    const recovered = pupil('m1', 'Inès', [pathway('vec-sum', 2, 4, 3), pathway('vec-sum', 3, 4, 2), pathway('vec-sum', 4, 4, 1)], day(5));
    const oldDue = { id: 'a1', title: 'Ancien', skill_ids: ['vec-translation'], due_date: day(20).slice(0, 10), created_at: day(30), kind: 'skills' as const, member_ids: null };
    expect(teacherTodo([recovered], [oldDue], NOW)).toEqual([]);
  });
});

describe('Aperçu enseignant', () => {
  it('the preview engine runs locally and records nothing on the server', async () => {
    const engine = previewEngine();
    const started = await engine.start('series', ['vec-sum'], 2);
    expect(started.skills).toHaveLength(5);
    expect(from).not.toHaveBeenCalled();
  });
  it('the teacher picks a chapter, a skill and a level, and plays it full screen', async () => {
    render(<ActivityPreview lang="fr" kinds={['vectors']} />);
    fireEvent.change(screen.getByLabelText('Niveau'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: /Essayer/ }));
    expect(screen.getByRole('dialog', { name: 'Aperçu élève' })).toBeTruthy();
    expect(screen.getByText(/rien n’est enregistré/)).toBeTruthy();
    expect(await screen.findByText('Question 1 / 5')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Fermer l’aperçu/ }));
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Aperçu élève' })).toBeNull());
  });
});
