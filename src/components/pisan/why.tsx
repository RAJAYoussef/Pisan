// « Pourquoi ? » après une réponse (juste ou trouvée après une erreur) : la réponse attendue, la méthode et la leçon.
// Jamais pendant un test : l'élève ne voit l'explication qu'une fois l'étape réussie.
import { useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { localizeMath } from '@/lib/curriculum';
import type { Lang } from '@/lib/i18n';
import { say } from '@/lib/pisan';
import { expectedAnswer } from '@/lib/reports';
import { introFor } from '@/lib/skill-intros';
import type { Step } from '@/lib/skill-kit';
import { Rich } from './math-text';
import { LessonCard } from './skill-intro';

/** Les réponses qu'on peut écrire en clair (pas les manipulations ni les clics sur une figure). */
const SHOWS_ANSWER: Step['type'][] = ['choice', 'number', 'chips', 'sentence', 'grid'];

export function WhyPanel({ lang, step, skillId, missed }: { lang: Lang; step: Step; skillId: string; missed: boolean }) {
  const [open, setOpen] = useState(false);
  const lesson = introFor(skillId)?.lesson;
  return <div className="why-box">
    <Button variant="ghost" size="sm" aria-expanded={open} onClick={() => setOpen(o => !o)}><HelpCircle />{missed ? say(lang, 'Pourquoi c’était ça ?', 'Why was it that?', 'لماذا كان هذا هو الجواب؟', '¿Por qué era eso?') : say(lang, 'Pourquoi c’est juste ?', 'Why is it right?', 'لماذا هذا صحيح؟', '¿Por qué es correcto?')}</Button>
    {open && <div className="why-panel" role="region" aria-label={say(lang, 'Explication', 'Explanation', 'شرح', 'Explicación')}>
      {SHOWS_ANSWER.includes(step.type) && <p><b>{say(lang, 'La réponse', 'The answer', 'الجواب', 'La respuesta')} :</b> <Rich lang={lang} text={localizeMath(expectedAnswer(step, lang), lang)} /></p>}
      <p className="mt-1"><b>{say(lang, 'La méthode', 'The method', 'الطريقة', 'El método')} :</b> <Rich lang={lang} text={localizeMath(step.hint[lang], lang)} /></p>
      {lesson && <div className="mt-3"><LessonCard lang={lang} lesson={lesson} compact /></div>}
    </div>}
  </div>;
}
