// Questionnaire de fin de pilote : la carte de l'élève (accueil) et le panneau de l'enseignant (classe).
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Lock, MessageSquareHeart, Unlock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { answerSurvey, classSurvey, pendingSurveys, setSurveyOpen } from '@/lib/survey.functions';
import { cleanAnswers, SCALE_LABELS, SURVEY, SURVEY_MIN_SHOWN, type SurveyAnswers } from '@/lib/survey';
import type { Lang } from '@/lib/i18n';
import { say } from '@/lib/pisan';

/** Carte de l'accueil élève : n'apparaît que si un questionnaire est ouvert dans une de ses classes. */
export function SurveyCard({ lang, token }: { lang: Lang; token: string }) {
  const listFn = useServerFn(pendingSurveys), sendFn = useServerFn(answerSurvey);
  const qc = useQueryClient();
  const pending = useQuery({ queryKey: ['pending-surveys', token], queryFn: () => listFn({ data: { token } }), enabled: Boolean(token), staleTime: 60_000 });
  const [open, setOpen] = useState(false), [answers, setAnswers] = useState<SurveyAnswers>({}), [busy, setBusy] = useState(false), [error, setError] = useState(''), [thanks, setThanks] = useState(false);
  const survey = pending.data?.[0];
  if (thanks) return <p className="survey-card" role="status"><MessageSquareHeart className="h-6 w-6 shrink-0" aria-hidden />{say(lang, 'Merci pour tes réponses !', 'Thanks for your answers!', 'شكرًا على إجاباتك!', '¡Gracias por tus respuestas!')}</p>;
  if (!survey) return null;
  const ready = cleanAnswers(answers) !== null;
  async function send() {
    if (!survey) return;
    setBusy(true); setError('');
    try { await sendFn({ data: { token, surveyId: survey.id, answers } }); setOpen(false); setThanks(true); setAnswers({}); await qc.invalidateQueries({ queryKey: ['pending-surveys', token] }); }
    catch { setError(say(lang, 'Envoi impossible, réessaie.', 'Could not send, try again.', 'تعذر الإرسال، أعد المحاولة.', 'No se pudo enviar, inténtalo de nuevo.')); }
    setBusy(false);
  }
  return <section className="survey-card"><MessageSquareHeart className="h-8 w-8 shrink-0" aria-hidden />
    <div className="min-w-0 flex-1"><p className="eyebrow">{survey.className}</p><h2 className="text-lg font-bold">{say(lang, 'Ton avis sur PiSan', 'Your opinion of PiSan', 'رأيك في PiSan', 'Tu opinión sobre PiSan')}</h2>
      <p className="text-sm text-muted-foreground">{say(lang, '8 questions, 2 minutes. Anonyme : ton professeur ne voit que le total de la classe.', '8 questions, 2 minutes. Anonymous: your teacher only sees class totals.', '8 أسئلة، دقيقتان. بدون اسم: يرى الأستاذ مجموع القسم فقط.', '8 preguntas, 2 minutos. Anónimo: tu profesor solo ve el total de la clase.')}</p></div>
    <Button onClick={() => setOpen(true)}>{say(lang, 'Répondre', 'Answer', 'أجب', 'Responder')}</Button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogTitle>{say(lang, 'Ton avis sur PiSan', 'Your opinion of PiSan', 'رأيك في PiSan', 'Tu opinión sobre PiSan')}</DialogTitle>
        <DialogDescription>{say(lang, 'Il n’y a pas de bonne ou de mauvaise réponse. Réponds franchement.', 'There is no right or wrong answer. Be honest.', 'لا توجد إجابة صحيحة أو خاطئة. أجب بصراحة.', 'No hay respuestas buenas ni malas. Sé sincero.')}</DialogDescription>
        <form className="space-y-6" onSubmit={e => { e.preventDefault(); void send(); }}>
          {SURVEY.map(q => <fieldset key={q.id}>
            <legend className="mb-2 font-bold">{q.label[lang]}</legend>
            {q.kind === 'text'
              ? <textarea className="form-input min-h-20" maxLength={q.max} value={String(answers[q.id] ?? '')} onChange={e => setAnswers(a => ({ ...a, [q.id]: e.target.value }))} />
              : <div className="flex flex-wrap gap-2">{(q.kind === 'scale' ? SCALE_LABELS : q.options).map((o, i) =>
                <Button key={i} type="button" size="sm" variant={answers[q.id] === i ? 'default' : 'soft'} aria-pressed={answers[q.id] === i} onClick={() => setAnswers(a => ({ ...a, [q.id]: i }))}>{o[lang]}</Button>)}</div>}
          </fieldset>)}
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={busy || !ready}>{say(lang, 'Envoyer', 'Send', 'إرسال', 'Enviar')}</Button>
        </form>
      </DialogContent>
    </Dialog>
  </section>;
}

/** Panneau enseignant : ouvrir / fermer le questionnaire et lire les résultats agrégés. */
export function SurveyPanel({ lang, classId }: { lang: Lang; classId: string }) {
  const t = (fr: string, en: string, ar: string, es: string) => say(lang, fr, en, ar, es);
  const getFn = useServerFn(classSurvey), openFn = useServerFn(setSurveyOpen);
  const data = useQuery({ queryKey: ['class-survey', classId], queryFn: () => getFn({ data: { classId } }) });
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const survey = data.data?.survey, summary = data.data?.summary;
  async function toggle(open: boolean) {
    setBusy(true); setError('');
    try { await openFn({ data: { classId, open } }); await data.refetch(); } catch { setError(t('Action impossible.', 'Could not do that.', 'تعذر ذلك.', 'No se pudo.')); }
    setBusy(false);
  }
  return <section className="mb-8 survey-panel">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h3 className="text-lg">{t('Questionnaire élèves (fin de pilote)', 'Pupil survey (end of pilot)', 'استبيان التلاميذ', 'Encuesta a los alumnos')}</h3>
        <p className="text-sm text-muted-foreground">{survey ? `${data.data?.count ?? 0} ${t('réponse(s)', 'answer(s)', 'إجابة', 'respuesta(s)')} · ${survey.open ? t('ouvert', 'open', 'مفتوح', 'abierto') : t('fermé', 'closed', 'مغلق', 'cerrado')}` : t('8 questions anonymes, sur l’accueil des élèves tant qu’il est ouvert.', '8 anonymous questions, shown on pupils’ home while open.', '8 أسئلة بدون اسم.', '8 preguntas anónimas.')}</p></div>
      {survey?.open
        ? <Button variant="soft" disabled={busy} onClick={() => void toggle(false)}><Lock />{t('Fermer', 'Close', 'إغلاق', 'Cerrar')}</Button>
        : <Button variant="soft" disabled={busy} onClick={() => void toggle(true)}><Unlock />{survey ? t('Rouvrir', 'Reopen', 'إعادة الفتح', 'Reabrir') : t('Ouvrir le questionnaire', 'Open the survey', 'فتح الاستبيان', 'Abrir la encuesta')}</Button>}
    </div>
    {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
    {survey && !summary && <p className="mt-3 text-sm text-muted-foreground">{t(`Résultats visibles à partir de ${SURVEY_MIN_SHOWN} réponses (anonymat).`, `Results shown from ${SURVEY_MIN_SHOWN} answers (anonymity).`, `تظهر النتائج ابتداءً من ${SURVEY_MIN_SHOWN} إجابات.`, `Resultados a partir de ${SURVEY_MIN_SHOWN} respuestas.`)}</p>}
    {summary && <SurveyResults lang={lang} summary={summary} />}
  </section>;
}

export function SurveyResults({ lang, summary }: { lang: Lang; summary: NonNullable<Awaited<ReturnType<typeof classSurvey>>['summary']> }) {
  return <div className="mt-4 space-y-3">
    {summary.questions.map(r => {
      const q = SURVEY.find(x => x.id === r.id);
      if (!q || q.kind === 'text') return null;
      const labels = q.kind === 'scale' ? SCALE_LABELS : q.options;
      const total = r.counts.reduce((a, b) => a + b, 0) || 1;
      return <div key={r.id} className="survey-row">
        <p className="font-bold">{q.label[lang]}{r.agree !== null && <span className="ms-2 text-primary">{r.agree} % {say(lang, 'd’accord', 'agree', 'موافق', 'de acuerdo')}</span>}</p>
        <p className="text-sm text-muted-foreground">{labels.map((l, i) => `${l[lang]} : ${r.counts[i] ?? 0} (${Math.round(100 * (r.counts[i] ?? 0) / total)} %)`).join(' · ')}</p>
      </div>;
    })}
    {summary.comments.length > 0 && <details><summary className="cursor-pointer font-bold">{say(lang, `Suggestions des élèves (${summary.comments.length})`, `Pupils’ suggestions (${summary.comments.length})`, 'اقتراحات التلاميذ', 'Sugerencias')}</summary>
      <ul className="mt-2 list-disc space-y-1 ps-6 text-sm">{summary.comments.map((c, i) => <li key={i}>{c}</li>)}</ul></details>}
  </div>;
}
