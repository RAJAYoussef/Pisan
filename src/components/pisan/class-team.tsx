// Équipe d'une classe partagée : le propriétaire ajoute ou retire des collègues ; un co-enseignant peut se retirer.
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { UserPlus, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { addCoTeacher, classTeam, removeCoTeacher } from '@/lib/coteach.functions';
import type { Lang } from '@/lib/i18n';
import { say } from '@/lib/pisan';

export function ClassTeamButton({ lang, classId, onLeft }: { lang: Lang; classId: string; onLeft: () => void }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const teamFn = useServerFn(classTeam), addFn = useServerFn(addCoTeacher), removeFn = useServerFn(removeCoTeacher);
  const team = useQuery({ queryKey: ['class-team', classId], queryFn: () => teamFn({ data: { classId } }), enabled: Boolean(classId) });
  const shared = (team.data?.team.length ?? 0) > 1;
  const error = say(lang, 'Action impossible, réessaie.', 'Could not do that, try again.', 'تعذر ذلك، أعد المحاولة.', 'No se pudo, inténtalo de nuevo.');

  async function add(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage('');
    try {
      const r = await addFn({ data: { classId, email } });
      if (r.ok) { setEmail(''); await team.refetch(); }
      else setMessage(say(lang, 'Aucun compte enseignant PiSan de votre établissement avec cette adresse.', 'No PiSan teacher account from your school uses this address.', 'لا يوجد حساب أستاذ من مؤسستك بهذا العنوان.', 'Ninguna cuenta docente de su centro usa esta dirección.'));
    } catch { setMessage(error); }
    setBusy(false);
  }
  async function remove(teacherId: string, self: boolean) {
    setBusy(true); setMessage('');
    try { await removeFn({ data: { classId, teacherId } }); if (self) { setOpen(false); onLeft(); } else await team.refetch(); } catch { setMessage(error); }
    setBusy(false);
  }

  return <>
    <Button variant="soft" onClick={() => setOpen(true)}><Users />{say(lang, 'Équipe', 'Team', 'الفريق', 'Equipo')}{shared ? ` · ${team.data?.team.length}` : ''}</Button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogTitle>{say(lang, 'Enseignants de la classe', 'Class teachers', 'أساتذة القسم', 'Docentes de la clase')}</DialogTitle>
        <DialogDescription>{say(lang, 'Un collègue ajouté voit les élèves et leurs progrès, donne des devoirs et lance les tests. Seul le propriétaire modifie la classe et son équipe.', 'An added colleague sees pupils and progress, sets homework and runs tests. Only the owner edits the class and its team.', 'يرى الزميل المضاف التلاميذ وتقدمهم ويعطي الواجبات. المالك وحده يعدّل القسم.', 'Un colega añadido ve a los alumnos y su progreso, pone deberes y lanza pruebas. Solo el propietario edita la clase.')}</DialogDescription>
        <ul className="space-y-2">
          {team.data?.team.map(t => <li key={t.id} className="flex items-center justify-between gap-3">
            <span>{t.name}{t.owner && <span className="ms-2 text-xs text-muted-foreground">{say(lang, 'propriétaire', 'owner', 'المالك', 'propietario')}</span>}</span>
            {!t.owner && team.data?.owner && <Button size="sm" variant="ghost" disabled={busy} onClick={() => void remove(t.id, false)}>{say(lang, 'Retirer', 'Remove', 'إزالة', 'Quitar')}</Button>}
          </li>)}
        </ul>
        {team.data?.owner ? <form className="mt-2 flex flex-wrap items-end gap-2" onSubmit={add}>
          <label className="field-label grow">{say(lang, 'Adresse d’un collègue (compte PiSan du même établissement)', 'Colleague’s email (PiSan account, same school)', 'بريد زميل (حساب PiSan من نفس المؤسسة)', 'Correo de un colega (cuenta PiSan, mismo centro)')}
            <input type="email" required maxLength={200} className="form-input mt-2" value={email} onChange={e => setEmail(e.target.value)} />
          </label>
          <Button type="submit" disabled={busy || !email}><UserPlus />{say(lang, 'Ajouter', 'Add', 'إضافة', 'Añadir')}</Button>
        </form> : team.data && <SelfLeave lang={lang} busy={busy} onLeave={() => { if (team.data) void remove(team.data.me, true); }} />}
        {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
      </DialogContent>
    </Dialog>
  </>;
}

function SelfLeave({ lang, busy, onLeave }: { lang: Lang; busy: boolean; onLeave: () => void }) {
  return <Button variant="ghost" disabled={busy} onClick={onLeave}>{say(lang, 'Quitter cette classe partagée', 'Leave this shared class', 'مغادرة هذا القسم المشترك', 'Salir de esta clase compartida')}</Button>;
}
