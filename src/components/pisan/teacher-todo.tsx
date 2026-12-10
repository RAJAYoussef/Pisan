// « À traiter » : en tête de la classe, ce qui demande l'attention de l'enseignant (élève bloqué, devoir en retard…).
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { AlertTriangle, CheckCircle2, ClipboardX, Moon, RotateCcw } from 'lucide-react';
import { teacherTodo, type ClassStudent, type TodoItem } from '@/lib/classroom';
import type { Lang } from '@/lib/i18n';
import { say } from '@/lib/pisan';
import { classAssignments } from '@/lib/teacher.functions';
import { CHAPTER_NAMES } from './chapter-names';

function Line({ lang, item, onStudent }: { lang: Lang; item: TodoItem; onStudent: (id: string) => void }) {
  const who = (st: ClassStudent) => <button type="button" className="todo-name" onClick={() => onStudent(st.id)}>{st.profile.nickname}</button>;
  switch (item.kind) {
    case 'stuck': return <li className="todo-item"><AlertTriangle className="todo-icon text-destructive" aria-hidden /><span>{who(item.student)} {say(lang, 'bloque sur', 'is stuck on', 'متعثر في', 'se atasca en')} <b>{item.skill.title[lang]}</b> <span className="text-muted-foreground">({CHAPTER_NAMES[item.skill.chapter][lang]} · {say(lang, `${item.tries} essais sans réussite`, `${item.tries} tries without success`, `${item.tries} محاولات دون نجاح`, `${item.tries} intentos sin éxito`)})</span></span></li>;
    case 'late': return <li className="todo-item"><ClipboardX className="todo-icon text-sun-deep" aria-hidden /><span>{say(lang, 'Devoir en retard', 'Overdue assignment', 'واجب متأخر', 'Tarea atrasada')} <b>« {item.assignment.title} »</b> : {item.pupils.length} {say(lang, 'élève(s) n’ont pas terminé', 'pupil(s) not finished', 'تلميذ لم ينهِ', 'alumno(s) sin terminar')} <span className="text-muted-foreground">({item.pupils.slice(0, 5).map(p => p.profile.nickname).join(', ')}{item.pupils.length > 5 ? '…' : ''})</span></span></li>;
    case 'inactive': return <li className="todo-item"><Moon className="todo-icon text-muted-foreground" aria-hidden /><span>{who(item.student)} {say(lang, `n’a rien fait depuis ${item.days} jours`, `has done nothing for ${item.days} days`, `لم يعمل منذ ${item.days} أيام`, `no ha hecho nada desde hace ${item.days} días`)}</span></li>;
    case 'review': return <li className="todo-item"><RotateCcw className="todo-icon text-primary-deep" aria-hidden /><span>{who(item.student)} {say(lang, 'a raté le mini-contrôle de', 'failed the quick check on', 'لم ينجح في المراقبة القصيرة حول', 'falló el mini control de')} <b>{item.skill.title[lang]}</b></span></li>;
  }
}

export function TeacherTodo({ lang, classId, students, onStudent }: { lang: Lang; classId: string; students: ClassStudent[]; onStudent: (id: string) => void }) {
  const listFn = useServerFn(classAssignments);
  const assignments = useQuery({ queryKey: ['class-assignments', classId], queryFn: () => listFn({ data: { classId } }), enabled: Boolean(classId) });
  if (!students.length) return null;
  const items = teacherTodo(students, assignments.data ?? []);
  return <section className="todo-box mb-8" aria-labelledby="todo-title">
    <h3 id="todo-title" className="text-lg">{say(lang, 'À traiter', 'To follow up', 'للمتابعة', 'Por atender')}</h3>
    {items.length
      ? <ul className="mt-2 grid gap-1.5">{items.map((item, i) => <Line key={i} lang={lang} item={item} onStudent={onStudent} />)}</ul>
      : <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground"><CheckCircle2 className="h-4 w-4 text-primary-deep" aria-hidden />{say(lang, 'Rien d’urgent : aucun élève bloqué, aucun devoir en retard.', 'Nothing urgent: no pupil stuck, no overdue assignment.', 'لا شيء عاجل.', 'Nada urgente.')}</p>}
  </section>;
}
