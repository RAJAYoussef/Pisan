// Épreuve de fin de chapitre : 8 questions de tout le chapitre, une seule réponse chacune, sans indice ni coach ;
// le serveur tire les questions, corrige et enregistre. Validée à 7 sur 8.
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Award, Check, Lock, RefreshCw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { localizeMath } from '@/lib/curriculum';
import type { FigureKind } from '@/lib/figures';
import type { Lang } from '@/lib/i18n';
import { say, type Attempt } from '@/lib/pisan';
import { reviewIndex } from '@/lib/reports';
import { getSkill, reviewStep, skillsFor, skillStatus, spoken, type Skill } from '@/lib/skills';
import { TRIAL_LENGTH, TRIAL_PASS, TRIAL_UNLOCK, trialPassed, trialUnlocked, type SkillEngine, type StepAnswer } from '@/lib/skill-session';
import { CHAPTER_NAMES } from './chapter-names';
import { Rich } from './math-text';
import { ReportQuestion } from './report-question';
import { Speaker } from './shared';
import { StepView } from './skills';

/** En bas du chemin d'un chapitre : l'épreuve, verrouillée, ouverte ou réussie. */
export function TrialCard({ lang, kind, attempts, busy, onStart }: { lang: Lang; kind: FigureKind; attempts: Attempt[]; busy: boolean; onStart: () => void }) {
  const skills = skillsFor(kind);
  const mastered = skills.filter(s => skillStatus(attempts, s.id) === 'mastered').length;
  const needed = Math.ceil(skills.length * TRIAL_UNLOCK);
  const passed = trialPassed(attempts, kind);
  const best = attempts.filter(a => a.chapter === kind).reduce((m, a) => Math.max(m, a.correct), -1);
  const open = trialUnlocked(attempts, kind);
  return <div className={`trial-card${passed ? ' trial-card-passed' : open ? '' : ' trial-card-locked'}`}>
    <span className="trial-icon" aria-hidden>{passed ? <Award /> : open ? <Award /> : <Lock />}</span>
    <div className="min-w-0 flex-1">
      <p className="font-bold">{say(lang, 'Épreuve du chapitre', 'Chapter challenge', 'اختبار الفصل', 'Prueba del capítulo')}</p>
      <p className="text-sm text-muted-foreground">{passed
        ? say(lang, `Chapitre validé ! Meilleur score : ${best}/${TRIAL_LENGTH}.`, `Chapter validated! Best score: ${best}/${TRIAL_LENGTH}.`, `تم التحقق من الفصل! أفضل نتيجة: ${best}/${TRIAL_LENGTH}.`, `¡Capítulo validado! Mejor resultado: ${best}/${TRIAL_LENGTH}.`)
        : open ? say(lang, `${TRIAL_LENGTH} questions de tout le chapitre, une seule réponse chacune, sans indice. ${TRIAL_PASS} bonnes réponses pour valider.${best >= 0 ? ` Meilleur score : ${best}/${TRIAL_LENGTH}.` : ''}`, `${TRIAL_LENGTH} questions from the whole chapter, one answer each, no hints. ${TRIAL_PASS} right to validate.${best >= 0 ? ` Best: ${best}/${TRIAL_LENGTH}.` : ''}`, `${TRIAL_LENGTH} أسئلة من كل الفصل، جواب واحد لكل سؤال، دون تلميح. ${TRIAL_PASS} إجابات صحيحة للنجاح.`, `${TRIAL_LENGTH} preguntas de todo el capítulo, una respuesta cada una, sin pistas. ${TRIAL_PASS} correctas para validar.`)
        : say(lang, `S’ouvre quand ${needed} compétences sur ${skills.length} sont acquises (${mastered} pour l’instant).`, `Opens once ${needed} of ${skills.length} skills are mastered (${mastered} so far).`, `يُفتح عند اكتساب ${needed} من ${skills.length} كفايات (${mastered} حاليًا).`, `Se abre con ${needed} de ${skills.length} competencias adquiridas (${mastered} por ahora).`)}</p>
      {open && <Button size="sm" className="mt-2" variant={passed ? 'soft' : 'default'} disabled={busy} onClick={onStart}>{passed ? say(lang, 'Retenter l’épreuve', 'Try again', 'أعد المحاولة', 'Reintentar') : say(lang, 'Tenter l’épreuve', 'Take the challenge', 'خض الاختبار', 'Hacer la prueba')}</Button>}
    </div>
  </div>;
}

export function ChapterTrial({ lang, kind, engine, onBack }: { lang: Lang; kind: FigureKind; engine: SkillEngine; onBack: () => void }) {
  const [drawn, setDrawn] = useState<{ seeds: number[]; skills: string[] } | null>(null);
  const [ticket, setTicket] = useState('');
  const [round, setRound] = useState(0);
  const [startError, setStartError] = useState(false);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [checking, setChecking] = useState(false);
  const [done, setDone] = useState<null | { correct: number; total: number }>(null);
  const [saveError, setSaveError] = useState('');
  const first = skillsFor(kind)[0];
  useEffect(() => {
    let off = false;
    setDrawn(null); setStartError(false); setIndex(0); setResults([]); setDone(null); setSaveError('');
    if (!first) { setStartError(true); return; }
    engine.start('chapter', [first.id]).then(r => { if (!off) { setDrawn({ seeds: r.seeds, skills: r.skills ?? [] }); setTicket(r.ticket); } }).catch(() => { if (!off) setStartError(true); });
    return () => { off = true; };
  }, [engine, kind, first, round]);
  const items = useMemo(() => drawn?.skills.map((id, i) => { const s = getSkill(id); return s ? { skill: s, seed: drawn.seeds[i]!, step: reviewStep(s, drawn.seeds[i]!) } : null; }).filter((x): x is { skill: Skill; seed: number; step: ReturnType<typeof reviewStep> } => x !== null) ?? null, [drawn]);
  const title = <div className="section-heading"><span className="eyebrow">{say(lang, 'Épreuve du chapitre', 'Chapter challenge', 'اختبار الفصل', 'Prueba del capítulo')}</span><h1>{CHAPTER_NAMES[kind][lang]}</h1></div>;
  const back = <Button variant="ghost" onClick={onBack} className="mb-4"><ArrowLeft className="rtl:rotate-180" />{say(lang, 'Retour au chapitre', 'Back to the chapter', 'العودة إلى الفصل', 'Volver al capítulo')}</Button>;
  if (!items || !items.length) return <section className="mx-auto max-w-3xl">{back}{title}
    {startError ? <div role="alert" className="activity-panel"><p>{say(lang, 'L’épreuve n’a pas pu démarrer. Vérifie ta connexion.', 'The challenge could not start. Check your connection.', 'تعذر بدء الاختبار.', 'La prueba no pudo empezar.')}</p><Button className="mt-4" onClick={() => setRound(r => r + 1)}><RefreshCw />{say(lang, 'Réessayer', 'Try again', 'أعد المحاولة', 'Reintentar')}</Button></div>
      : <p className="animate-pulse text-muted-foreground">PiSan…</p>}
  </section>;
  const total = items.length, current = items[index];
  async function finish() {
    setSaveError('');
    try { const r = await engine.finish(ticket); const a = r.attempts[0]!; setDone({ correct: a.correct, total: a.total }); }
    catch { setSaveError(say(lang, 'Résultat non sauvegardé. Réessaie.', 'Result not saved. Try again.', 'لم تُحفظ النتيجة.', 'Resultado no guardado.')); }
  }
  async function answer(reply: StepAnswer) {
    if (checking) return;
    setChecking(true); setSaveError('');
    try {
      const r = await engine.check(ticket, reply);
      setTicket(r.ticket);
      setResults(list => [...list, r.ok]);
      if (index + 1 < total) setIndex(index + 1);
      else await finishWith(r.ticket);
    } catch { setSaveError(say(lang, 'Envoi impossible (connexion ?). Réessaie.', 'Could not send (connection?). Try again.', 'تعذر الإرسال.', 'No se pudo enviar.')); }
    finally { setChecking(false); }
  }
  async function finishWith(last: string) {
    try { const r = await engine.finish(last); const a = r.attempts[0]!; setDone({ correct: a.correct, total: a.total }); }
    catch { setSaveError(say(lang, 'Résultat non sauvegardé. Réessaie.', 'Result not saved. Try again.', 'لم تُحفظ النتيجة.', 'Resultado no guardado.')); }
  }
  if (done || results.length === total) {
    const passed = done ? done.correct >= TRIAL_PASS : false;
    return <section className="mx-auto max-w-3xl">{back}{title}
      <div className="activity-panel">
        {done ? <div className="text-center">
          <Award className={`mx-auto h-14 w-14 ${passed ? 'text-sun-deep' : 'text-muted-foreground'}`} aria-hidden />
          <p className="mt-3 text-3xl font-bold">{done.correct} / {done.total}</p>
          <p className="mt-2 text-lg font-bold">{passed ? say(lang, 'Chapitre validé, bravo !', 'Chapter validated, well done!', 'تم التحقق من الفصل، أحسنت!', '¡Capítulo validado, enhorabuena!') : say(lang, `Pas encore : il faut ${TRIAL_PASS} bonnes réponses. Revois les compétences marquées d’une croix, puis retente.`, `Not yet: you need ${TRIAL_PASS} right. Review the skills with a cross, then try again.`, `ليس بعد: تحتاج ${TRIAL_PASS} إجابات صحيحة.`, `Aún no: necesitas ${TRIAL_PASS} correctas.`)}</p>
        </div> : <p className="animate-pulse text-center text-muted-foreground">PiSan…</p>}
        <ul className="mt-5 grid gap-1.5">{items.map((it, i) => <li key={i} className="flex items-center gap-2 text-sm">{results[i] ? <Check className="h-4 w-4 text-primary-deep" aria-label={say(lang, 'juste', 'right', 'صحيح', 'correcta')} /> : <X className="h-4 w-4 text-destructive" aria-label={say(lang, 'faux', 'wrong', 'خطأ', 'incorrecta')} />}<span>{say(lang, 'Question', 'Question', 'سؤال', 'Pregunta')} {i + 1} · {it.skill.title[lang]}</span></li>)}</ul>
        {saveError && <div className="mt-4"><p role="alert" className="text-destructive">{saveError}</p><Button className="mt-2" onClick={() => void finish()}>{say(lang, 'Réessayer l’envoi', 'Retry sending', 'أعد الإرسال', 'Reintentar el envío')}</Button></div>}
        <div className="mt-5 flex flex-wrap gap-2"><Button onClick={onBack}>{say(lang, 'Retour au chapitre', 'Back to the chapter', 'العودة إلى الفصل', 'Volver al capítulo')}</Button>{done && !passed && <Button variant="soft" onClick={() => setRound(r => r + 1)}><RefreshCw />{say(lang, 'Retenter', 'Try again', 'أعد المحاولة', 'Reintentar')}</Button>}</div>
      </div>
    </section>;
  }
  return <section className="mx-auto max-w-3xl">{back}{title}
    <div className="placement-progress mb-4" aria-hidden><span style={{ width: `${(index / total) * 100}%` }} /></div>
    <div className="activity-panel">
      <p className="mb-1 text-xs font-bold text-primary-deep">{current!.skill.title[lang]}</p>
      <p className="mb-3 text-sm font-semibold text-muted-foreground">{say(lang, 'Question', 'Question', 'سؤال', 'Pregunta')} {index + 1} / {total} · {say(lang, 'une seule réponse, sans indice', 'one answer, no hints', 'جواب واحد دون تلميح', 'una respuesta, sin pistas')}</p>
      <div className="mb-5 flex items-start justify-between gap-4"><p className="text-lg font-semibold leading-snug"><Rich lang={lang} text={localizeMath(current!.step.prompt[lang], lang)} /></p><Speaker text={spoken(localizeMath(current!.step.prompt[lang], lang), lang)} lang={lang} /></div>
      <StepView key={`${drawn!.seeds.join('-')}-${index}`} lang={lang} step={current!.step} solved={false} submitLabel={say(lang, 'Valider', 'Confirm', 'تأكيد', 'Validar')} onAnswer={reply => void answer(reply)} />
      {saveError && <p role="alert" className="mt-3 text-destructive">{saveError}</p>}
      <ReportQuestion key={`report-${index}`} lang={lang} skill={current!.skill.id} seed={current!.seed} step={reviewIndex(current!.skill.id, current!.seed)} context="other" />
    </div>
  </section>;
}
