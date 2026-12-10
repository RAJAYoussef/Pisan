// Vue chef d'établissement : chaque classe de l'établissement en chiffres agrégés (aucun nom d'élève).
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Building2 } from 'lucide-react';
import { schoolOverview, type SchoolClass } from '@/lib/admin.functions';
import { getCountry } from '@/lib/curriculum';
import type { Lang } from '@/lib/i18n';
import { say } from '@/lib/pisan';

const dash = '—';
const pct = (v: number | null) => (v === null ? dash : `${v} %`);

export function SchoolOverview({ lang }: { lang: Lang }) {
  const fn = useServerFn(schoolOverview);
  const q = useQuery({ queryKey: ['school-overview'], queryFn: () => fn() });
  const t = (fr: string, en: string, ar: string, es: string) => say(lang, fr, en, ar, es);
  const rows: SchoolClass[] = q.data?.classes ?? [];
  const total = rows.reduce((n, c) => n + c.pupils, 0), active = rows.reduce((n, c) => n + c.active7, 0);
  const level = (c: SchoolClass) => getCountry(c.country).grades[c.grade]?.label[lang] ?? '';
  return <section className="school-box mb-10" aria-labelledby="school-title">
    <p className="eyebrow">{t('Direction', 'Leadership', 'الإدارة', 'Dirección')}</p>
    <h2 id="school-title" className="mt-1 flex items-center gap-2 text-2xl"><Building2 className="h-6 w-6" aria-hidden />{q.data?.school || t('Mon établissement', 'My school', 'مؤسستي', 'Mi centro')}</h2>
    <p className="mt-1 text-sm text-muted-foreground">{t('Chiffres agrégés par classe, sans aucun nom d’élève. Les 7 derniers jours pour l’activité.', 'Figures aggregated by class, with no pupil names. Activity covers the last 7 days.', 'أرقام مجمّعة حسب القسم دون أسماء التلاميذ. النشاط خلال 7 أيام.', 'Cifras agregadas por clase, sin nombres. Actividad de los últimos 7 días.')}</p>
    {q.isPending ? <p className="mt-4 text-sm text-muted-foreground">…</p>
      : q.isError ? <p role="alert" className="mt-4 text-sm text-destructive">{t('Vue indisponible.', 'View unavailable.', 'العرض غير متاح.', 'Vista no disponible.')}</p>
      : !rows.length ? <p className="mt-4 text-sm text-muted-foreground">{t('Aucune classe pour cet établissement pour l’instant.', 'No classes for this school yet.', 'لا توجد أقسام بعد.', 'Aún no hay clases.')}</p>
      : <>
        <div className="mt-4 flex flex-wrap gap-3">
          <span className="pill">{rows.length} {t('classes', 'classes', 'أقسام', 'clases')}</span>
          <span className="pill">{total} {t('élèves', 'pupils', 'تلاميذ', 'alumnos')}</span>
          <span className="pill">{total ? Math.round((active / total) * 100) : 0} % {t('actifs cette semaine', 'active this week', 'نشطون هذا الأسبوع', 'activos esta semana')}</span>
        </div>
        <div className="mt-4 max-w-full overflow-x-auto"><table className="teacher-grid">
          <thead><tr>
            <th>{t('Classe', 'Class', 'القسم', 'Clase')}</th><th>{t('Enseignant', 'Teacher', 'الأستاذ', 'Docente')}</th><th>{t('Élèves', 'Pupils', 'التلاميذ', 'Alumnos')}</th>
            <th>{t('Actifs (7 j)', 'Active (7 d)', 'نشطون (7 أيام)', 'Activos (7 d)')}</th><th>{t('Min / élève (7 j)', 'Min / pupil (7 d)', 'دقائق/تلميذ', 'Min / alumno')}</th>
            <th>{t('Activités (7 j)', 'Activities (7 d)', 'الأنشطة', 'Actividades')}</th><th>{t('Chapitres validés', 'Chapters passed', 'فصول مُصادق عليها', 'Capítulos validados')}</th>
            <th>{t('Test A', 'Test A', 'اختبار A', 'Prueba A')}</th><th>{t('Test B', 'Test B', 'اختبار B', 'Prueba B')}</th><th>{t('Progrès', 'Gain', 'التقدم', 'Progreso')}</th>
          </tr></thead>
          <tbody>{rows.map(c => <tr key={c.id}>
            <th>{c.name}<span className="block text-xs font-normal text-muted-foreground">{level(c)}</span></th><td>{c.teacher || dash}</td><td>{c.pupils}</td>
            <td>{c.active7}</td><td>{c.minutesWeek}</td><td>{c.activitiesWeek}</td><td>{c.trialsPassed}</td>
            <td>{pct(c.placementA)}</td><td>{pct(c.placementB)}</td><td>{c.placementA !== null && c.placementB !== null ? `${c.placementB - c.placementA > 0 ? '+' : ''}${c.placementB - c.placementA} pts` : dash}</td>
          </tr>)}</tbody>
        </table></div>
      </>}
  </section>;
}
