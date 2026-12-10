import { beforeEach, describe, expect, it, vi } from 'vitest';
const { from, adminFrom, listUsers } = vi.hoisted(() => ({ from: vi.fn(), adminFrom: vi.fn(), listUsers: vi.fn() }));
vi.mock('@tanstack/react-start', () => ({ createServerFn: () => { const b = { middleware: () => b, inputValidator: () => b, handler: (fn: unknown) => fn }; return b; } }));
vi.mock('@/integrations/supabase/auth-middleware', () => ({ requireSupabaseAuth: {} }));
vi.mock('@/integrations/supabase/client.server', () => ({ supabaseAdmin: { from: adminFrom, auth: { admin: { listUsers } } } }));
import { addCoTeacher, removeCoTeacher } from '@/lib/coteach.functions';

const context = { userId: 'teacher-b', supabase: { from } };
type Fn<T> = (input: { data: T; context: typeof context }) => Promise<unknown>;
const add = addCoTeacher as unknown as Fn<{ classId: string; email: string }>;
const remove = removeCoTeacher as unknown as Fn<{ classId: string; teacherId: string }>;
/** La classe telle que la voit l'appelant (RLS) : ici possédée par teacher-a. */
const classRow = (owner: string | null) => { const c = { select: () => c, eq: () => c, single: async () => (owner ? { data: { id: 'c1', teacher_id: owner }, error: null } : { data: null, error: { message: 'missing' } }) }; return c; };
beforeEach(() => { vi.clearAllMocks(); });

describe('Classes partagées : autorisations', () => {
  it('refuse une classe invisible pour l’appelant, sans lecture privilégiée', async () => {
    from.mockReturnValue(classRow(null));
    await expect(add({ data: { classId: 'c1', email: 'x@y.fr' }, context })).rejects.toThrow('Forbidden');
    expect(adminFrom).not.toHaveBeenCalled(); expect(listUsers).not.toHaveBeenCalled();
  });
  it('un co-enseignant ne peut pas ajouter de collègue', async () => {
    from.mockReturnValue(classRow('teacher-a'));
    await expect(add({ data: { classId: 'c1', email: 'x@y.fr' }, context })).rejects.toThrow('Forbidden');
    expect(listUsers).not.toHaveBeenCalled();
  });
  it('un co-enseignant ne peut retirer que lui-même, jamais le propriétaire', async () => {
    from.mockReturnValue(classRow('teacher-a'));
    await expect(remove({ data: { classId: 'c1', teacherId: 'teacher-c' }, context })).rejects.toThrow('Forbidden');
    await expect(remove({ data: { classId: 'c1', teacherId: 'teacher-a' }, context })).rejects.toThrow('Forbidden');
    expect(adminFrom).not.toHaveBeenCalled();
    const eq = vi.fn(); const del = { delete: () => del, eq: (k: string, v: string) => { eq(k, v); return del; }, then: (r: (v: unknown) => void) => r({ error: null }) };
    adminFrom.mockReturnValue(del);
    await expect(remove({ data: { classId: 'c1', teacherId: 'teacher-b' }, context })).resolves.toEqual({ ok: true });
    expect(eq).toHaveBeenCalledWith('teacher_id', 'teacher-b'); expect(eq).toHaveBeenCalledWith('class_id', 'c1');
  });
});
