// Niveaux d'un parcours, dans l'ordre affiché : guidé (le parcours), « Expliquer » (juger un raisonnement), en autonomie,
// défi mélangé. Les valeurs internes (1, 4, 2, 3) restent celles des devoirs déjà enregistrés.
import type { Lang } from '@/lib/i18n';
import { say, type Attempt } from '@/lib/pisan';
import type { SeriesLevel } from '@/lib/skill-session';

export const LEVEL_NAMES: Record<1 | SeriesLevel, [string, string, string, string]> = {
  1: ['Guidé', 'Guided', 'موجَّه', 'Guiado'],
  2: ['En autonomie', 'On my own', 'باستقلالية', 'Autónomo'],
  3: ['Défi mélangé', 'Mixed challenge', 'تحدٍّ مختلط', 'Reto mixto'],
  4: ['Expliquer', 'Explain', 'أشرح', 'Explicar'],
};
/** L'ordre d'affichage des niveaux (concret → verbaliser → abstrait). */
export const LEVEL_ORDER = [1, 4, 2, 3] as const;
const LEVEL_NOTES: Record<1 | SeriesLevel, [string, string, string, string]> = {
  1: ['Le parcours pas à pas, avec la leçon et les indices.', 'The step-by-step pathway, with lesson and hints.', 'المسار خطوة بخطوة مع الدرس والتلميحات.', 'El itinerario paso a paso, con lección y pistas.'],
  2: ['5 questions de cette notion, de nouveaux nombres ; un indice seulement après une erreur.', '5 questions on this skill with new numbers; a hint only after a mistake.', '5 أسئلة بأعداد جديدة؛ تلميح بعد الخطأ فقط.', '5 preguntas con números nuevos; pista solo tras un error.'],
  3: ['6 questions mélangées avec ce que tu as vu avant dans le chapitre ; un indice après deux erreurs.', '6 questions mixed with earlier skills of the chapter; a hint after two mistakes.', '6 أسئلة مختلطة مع ما سبق في الفصل؛ تلميح بعد خطأين.', '6 preguntas mezcladas con lo visto antes; pista tras dos errores.'],
  4: ['5 questions pour juger un raisonnement : « Qui a raison ? », la bonne justification, l’erreur à trouver.', '5 questions to judge reasoning: “Who is right?”, the right justification, the mistake to find.', '5 أسئلة للحكم على استدلال: من على حق؟ التبرير الصحيح، الخطأ.', '5 preguntas para juzgar un razonamiento: ¿quién tiene razón?, la justificación, el error.'],
};

/** Le parcours guidé a-t-il été terminé une fois ? (condition pour ouvrir les niveaux 2 et 3) */
export const seriesUnlocked = (attempts: Attempt[] | undefined, skillId: string) => Boolean(attempts?.some(a => a.skill === skillId && !a.review && !a.series));

/** Choix du niveau, en tête d'un parcours. */
export function LevelPicker({ lang, current, unlocked, explain = false, onPick }: { lang: Lang; current: 1 | SeriesLevel; unlocked: boolean; /** Le chapitre a des questions « Expliquer ». */ explain?: boolean; onPick: (level: 1 | SeriesLevel) => void }) {
  const levels = LEVEL_ORDER.filter(l => l !== 4 || explain);
  return <div className="level-picker" role="group" aria-label={say(lang, 'Niveau', 'Level', 'المستوى', 'Nivel')}>
    {levels.map((level, position) => {
      const locked = level > 1 && !unlocked;
      return <button key={level} type="button" className="level-option" aria-pressed={current === level} disabled={locked} onClick={() => onPick(level)}
        title={locked ? say(lang, 'Termine d’abord le parcours guidé.', 'Finish the guided pathway first.', 'أنهِ المسار الموجَّه أولًا.', 'Termina antes el itinerario guiado.') : say(lang, ...LEVEL_NOTES[level])}>
        <span className="level-num">{position + 1}</span><span>{say(lang, ...LEVEL_NAMES[level])}</span>
      </button>;
    })}
    {!unlocked && <p className="level-hint">{say(lang, 'Les autres niveaux s’ouvrent quand tu as terminé le parcours guidé.', 'The other levels open once you finish the guided pathway.', 'تُفتح المستويات الأخرى بعد إنهاء المسار الموجَّه.', 'Los otros niveles se abren al terminar el itinerario guiado.')}</p>}
  </div>;
}

