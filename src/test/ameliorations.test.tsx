import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock('@tanstack/react-start', () => ({ createServerFn: () => { const b = { middleware: () => b, inputValidator: () => b, handler: (fn: unknown) => fn }; return b; }, useServerFn: (fn: unknown) => fn }));
vi.mock('@/integrations/supabase/auth-middleware', () => ({ requireSupabaseAuth: {} }));
vi.mock('@/integrations/supabase/client.server', () => ({ supabaseAdmin: { from: vi.fn(), rpc } }));
vi.mock('@tanstack/react-router', () => ({ Link: ({ to, children }: { to: string; children: React.ReactNode }) => <a href={to}>{children}</a> }));

import { WhyPanel } from '@/components/pisan/why';
import { DeleteProfile } from '@/components/pisan/account';
import { ChapterTrial, TrialCard } from '@/components/pisan/trial';
import * as session from '@/lib/session.functions';
import { localEngine, trialSkills, trialUnlocked } from '@/lib/skill-session';
import { skillsFor } from '@/lib/skills';
import type { Step } from '@/lib/skill-kit';
import type { Attempt } from '@/lib/pisan';

beforeEach(() => { vi.clearAllMocks(); });
const L = (s: string) => ({ fr: s, en: s, ar: s, es: s });

describe('« Pourquoi ? »', () => {
  it('shows the answer, the method and the lesson only when asked', () => {
    const step = { type: 'choice', prompt: L('?'), options: [L('Un'), L('Deux')], answer: 1, hint: L('Compte les parts.') } as Step;
    render(<WhyPanel lang="fr" step={step} skillId="vec-sum" missed={false} />);
    expect(screen.queryByText(/Compte les parts/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Pourquoi c’est juste/ }));
    expect(screen.getByText('Deux')).toBeTruthy();
    expect(screen.getByText(/Compte les parts/)).toBeTruthy();
    expect(screen.getByText(/À retenir/)).toBeTruthy();
  });
  it('after a mistake, the button says so', () => {
    const step = { type: 'number', prompt: L('?'), answer: 12, tolerance: 0, hint: L('Multiplie.') } as Step;
    render(<WhyPanel lang="fr" step={step} skillId="vec-sum" missed />);
    fireEvent.click(screen.getByRole('button', { name: /Pourquoi c’était ça/ }));
    expect(screen.getByText('12')).toBeTruthy();
  });
});

describe('Supprimer son profil', () => {
  it('the server erases by hash only, after the confirmation phrase', async () => {
    rpc.mockResolvedValue({ data: true, error: null });
    const del = session.deleteMyProfile as unknown as (i: unknown) => Promise<{ deleted: boolean }>;
    expect(await del({ data: { token: 'a'.repeat(64), confirm: 'SUPPRIMER' } })).toEqual({ deleted: true });
    const [name, args] = rpc.mock.calls[0] as [string, { p_hash: string }];
    expect(name).toBe('delete_pisan_session');
    expect(args.p_hash).toMatch(/^[a-f0-9]{64}$/);
    expect(args.p_hash).not.toBe('a'.repeat(64));
  });
  it('needs the box ticked, then logs out of the device', async () => {
    rpc.mockResolvedValue({ data: true, error: null });
    const onDeleted = vi.fn();
    render(<DeleteProfile lang="fr" token={'b'.repeat(64)} onDeleted={onDeleted} />);
    fireEvent.click(screen.getByRole('button', { name: /Supprimer mon profil/ }));
    const go = screen.getByRole('button', { name: /Supprimer définitivement/ });
    expect(go).toBeDisabled();
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(go);
    await waitFor(() => expect(onDeleted).toHaveBeenCalledTimes(1));
    expect(rpc).toHaveBeenCalledWith('delete_pisan_session', expect.anything());
  });
});

describe('Épreuve de fin de chapitre', () => {
  const skills = skillsFor('vectors');
  const mastered = (n: number): Attempt[] => skills.slice(0, n).map(s => ({ kind: 'workshop', notion: 'vectors', skill: s.id, correct: 4, total: 4, date: '2026-12-01T10:00:00Z', minutes: 5 }));
  it('draws 8 questions covering the chapter, and opens at 60 %', () => {
    const list = trialSkills('vectors');
    expect(list).toHaveLength(8);
    for (const s of skills.slice(0, 8)) if (skills.length <= 8) expect(list).toContain(s.id);
    expect(trialUnlocked(mastered(Math.ceil(skills.length * 0.6) - 1), 'vectors')).toBe(false);
    expect(trialUnlocked(mastered(Math.ceil(skills.length * 0.6)), 'vectors')).toBe(true);
  });
  it('the card is locked, then open, then shows the chapter as validated', () => {
    const onStart = vi.fn();
    const { rerender } = render(<TrialCard lang="fr" kind="vectors" attempts={[]} busy={false} onStart={onStart} />);
    expect(screen.getByText(/S’ouvre quand/)).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
    rerender(<TrialCard lang="fr" kind="vectors" attempts={mastered(skills.length)} busy={false} onStart={onStart} />);
    fireEvent.click(screen.getByRole('button', { name: /Tenter l’épreuve/ }));
    expect(onStart).toHaveBeenCalled();
    rerender(<TrialCard lang="fr" kind="vectors" attempts={[...mastered(skills.length), { kind: 'workshop', notion: 'vectors', chapter: 'vectors', correct: 8, total: 8, date: '2026-12-02T10:00:00Z', minutes: 10 }]} busy={false} onStart={onStart} />);
    expect(screen.getByText(/Chapitre validé ! Meilleur score : 8\/8/)).toBeTruthy();
  });
  it('one answer per question, no hint, a score at the end', async () => {
    const engine = localEngine({ secret: 't', hash: 'c'.repeat(64), rand: () => 0.5 });
    render(<ChapterTrial lang="fr" kind="vectors" engine={engine} onBack={vi.fn()} />);
    expect(await screen.findByText(/Question 1 \/ 8/)).toBeTruthy();
    expect(screen.getByText(/une seule réponse, sans indice/)).toBeTruthy();
    expect(screen.queryByAltText('π')).toBeNull(); // pas de tuteur
  });
});
