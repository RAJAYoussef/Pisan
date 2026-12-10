// Aperçu enseignant : jouer un parcours ou une série comme un élève, sans rien enregistrer.
// Le moteur local (src/lib/skill-session.ts) corrige dans le navigateur avec une clé jetable : aucun appel serveur.
import { useMemo, useState } from 'react';
import { Eye, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { FigureKind } from '@/lib/figures';
import type { Lang } from '@/lib/i18n';
import { say } from '@/lib/pisan';
import { localEngine, type SeriesLevel } from '@/lib/skill-session';
import { getSkill, skillsFor, type Skill } from '@/lib/skills';
import { CHAPTER_NAMES } from './chapter-names';
import { hasExplain } from '@/lib/explain';
import { SeriesActivity } from './series';
import { SkillActivity } from './skills';

/** Un moteur jetable : ni session, ni serveur, ni enregistrement. */
export function previewEngine() {
  const secret = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
  return localEngine({ secret, hash: 'preview'.padEnd(64, '0') });
}

/** Plein écran par-dessus l'espace enseignant. */
export function PreviewOverlay({ lang, skill, level: startLevel = 1, onClose }: { lang: Lang; skill: Skill; level?: 1 | SeriesLevel; onClose: () => void }) {
  const engine = useMemo(previewEngine, []);
  const [level, setLevel] = useState<1 | SeriesLevel>(startLevel);
  const [round, setRound] = useState(0);
  return <div className="preview-screen pisan-root" role="dialog" aria-modal="true" aria-label={say(lang, 'Aperçu élève', 'Pupil preview', 'معاينة التلميذ', 'Vista del alumno')}>
    <div className="preview-bar">
      <span className="flex items-center gap-2 font-bold"><Eye className="h-4 w-4" aria-hidden />{say(lang, 'Aperçu élève : rien n’est enregistré', 'Pupil preview: nothing is saved', 'معاينة التلميذ: لا يُحفظ شيء', 'Vista del alumno: no se guarda nada')}</span>
      <Button size="sm" variant="ghost" onClick={onClose}><X />{say(lang, 'Fermer l’aperçu', 'Close preview', 'إغلاق المعاينة', 'Cerrar la vista')}</Button>
    </div>
    <div className="mx-auto max-w-5xl px-4 py-6">
      {level === 1
        ? <SkillActivity key={`${skill.id}-${round}`} lang={lang} skill={skill} engine={engine} attempts={[]} levelsOpen onBack={onClose} onSeries={next => setLevel(next)} />
        : <SeriesActivity key={`${skill.id}-${level}-${round}`} lang={lang} skill={skill} level={level} engine={engine} onBack={onClose} onLevel={next => { setLevel(next); setRound(r => r + 1); }} />}
    </div>
  </div>;
}

/** Dans la classe : choisir un chapitre, une compétence et un niveau, puis l'essayer. */
export function ActivityPreview({ lang, kinds }: { lang: Lang; kinds: FigureKind[] }) {
  const [kind, setKind] = useState<FigureKind | ''>(kinds[0] ?? '');
  const skills = kind ? skillsFor(kind) : [];
  const [skillId, setSkillId] = useState('');
  const [level, setLevel] = useState<1 | SeriesLevel>(1);
  const [open, setOpen] = useState(false);
  if (!kinds.length) return null;
  const skill = getSkill(skillId) ?? skills[0] ?? null;
  const levelName = (l: 1 | SeriesLevel) => l === 4 ? say(lang, 'Expliquer', 'Explain', 'أشرح', 'Explicar') : l === 1 ? say(lang, 'Guidé', 'Guided', 'موجَّه', 'Guiado') : l === 2 ? say(lang, 'En autonomie', 'On my own', 'باستقلالية', 'Autónomo') : say(lang, 'Défi mélangé', 'Mixed challenge', 'تحدٍّ مختلط', 'Reto mixto');
  return <section className="mt-10">
    <h3 className="text-xl">{say(lang, 'Essayer une activité', 'Try an activity', 'جرّب نشاطًا', 'Probar una actividad')}</h3>
    <p className="mt-1 text-sm text-muted-foreground">{say(lang, 'Faites un parcours ou une série comme un élève, avant de le donner en devoir. Rien n’est enregistré.', 'Do a pathway or a series as a pupil would, before assigning it. Nothing is saved.', 'أنجز مسارًا أو سلسلة كما يفعل التلميذ قبل إسنادها. لا يُحفظ شيء.', 'Haga un itinerario o una serie como un alumno antes de asignarla. No se guarda nada.')}</p>
    <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end">
      <div><label className="field-label" htmlFor="preview-chapter">{say(lang, 'Chapitre', 'Chapter', 'الفصل', 'Capítulo')}</label>
        <select id="preview-chapter" className="form-select" value={kind} onChange={e => { setKind(e.target.value as FigureKind); setSkillId(''); }}>{kinds.map(k => <option key={k} value={k}>{CHAPTER_NAMES[k][lang]}</option>)}</select></div>
      <div><label className="field-label" htmlFor="preview-skill">{say(lang, 'Compétence', 'Skill', 'الكفاية', 'Competencia')}</label>
        <select id="preview-skill" className="form-select" value={skill?.id ?? ''} onChange={e => setSkillId(e.target.value)}>{skills.map(s => <option key={s.id} value={s.id}>{s.title[lang]}</option>)}</select></div>
      <div><label className="field-label" htmlFor="preview-level">{say(lang, 'Niveau', 'Level', 'المستوى', 'Nivel')}</label>
        <select id="preview-level" className="form-select" value={level} onChange={e => setLevel(Number(e.target.value) as 1 | SeriesLevel)}>{([1, 4, 2, 3] as const).filter(l => l !== 4 || (kind && hasExplain(kind))).map(l => <option key={l} value={l}>{levelName(l)}</option>)}</select></div>
      <Button disabled={!skill} onClick={() => setOpen(true)}><Eye />{say(lang, 'Essayer', 'Try it', 'جرّب', 'Probar')}</Button>
    </div>
    {open && skill && <PreviewOverlay lang={lang} skill={skill} level={level} onClose={() => setOpen(false)} />}
  </section>;
}
