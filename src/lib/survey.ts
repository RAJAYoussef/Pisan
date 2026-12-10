// Questionnaire élève de fin de pilote : anonyme (aucun pseudo ni identifiant stocké avec les réponses), une réponse
// par élève et par questionnaire. Définition, validation et agrégation : logique pure, testée.
import type { Lang } from './i18n';

type T = Record<Lang, string>;
export type SurveyQuestion =
  | { id: string; kind: 'scale'; label: T }
  | { id: string; kind: 'choice'; label: T; options: T[] }
  | { id: string; kind: 'text'; label: T; max: number };

const agree: T[] = [
  { fr: 'Pas du tout', en: 'Not at all', ar: 'إطلاقًا', es: 'Nada' },
  { fr: 'Plutôt non', en: 'Rather not', ar: 'غالبًا لا', es: 'Más bien no' },
  { fr: 'Plutôt oui', en: 'Rather yes', ar: 'غالبًا نعم', es: 'Más bien sí' },
  { fr: 'Tout à fait', en: 'Completely', ar: 'تمامًا', es: 'Totalmente' },
];
export const SCALE_LABELS = agree;

export const SURVEY: SurveyQuestion[] = [
  { id: 'liked', kind: 'scale', label: { fr: 'J’ai aimé travailler avec PiSan.', en: 'I enjoyed working with PiSan.', ar: 'أحببت العمل مع PiSan.', es: 'Me gustó trabajar con PiSan.' } },
  { id: 'understand', kind: 'scale', label: { fr: 'Les explications et les corrections m’ont aidé à comprendre.', en: 'Explanations and corrections helped me understand.', ar: 'ساعدتني الشروح والتصحيحات على الفهم.', es: 'Las explicaciones y correcciones me ayudaron a entender.' } },
  { id: 'confident', kind: 'scale', label: { fr: 'Je me sens plus à l’aise en maths qu’avant.', en: 'I feel more confident in maths than before.', ar: 'أشعر براحة أكبر في الرياضيات من قبل.', es: 'Me siento más seguro en mates que antes.' } },
  { id: 'level', kind: 'choice', label: { fr: 'La difficulté des exercices était…', en: 'The exercises were…', ar: 'صعوبة التمارين كانت…', es: 'La dificultad de los ejercicios era…' }, options: [
    { fr: 'Trop facile', en: 'Too easy', ar: 'سهلة جدًا', es: 'Demasiado fácil' },
    { fr: 'Adaptée', en: 'About right', ar: 'مناسبة', es: 'Adecuada' },
    { fr: 'Trop difficile', en: 'Too hard', ar: 'صعبة جدًا', es: 'Demasiado difícil' },
  ] },
  { id: 'home', kind: 'choice', label: { fr: 'J’ai utilisé PiSan en dehors de la classe…', en: 'I used PiSan outside class…', ar: 'استعملت PiSan خارج القسم…', es: 'Usé PiSan fuera de clase…' }, options: [
    { fr: 'Jamais', en: 'Never', ar: 'أبدًا', es: 'Nunca' },
    { fr: 'Parfois', en: 'Sometimes', ar: 'أحيانًا', es: 'A veces' },
    { fr: 'Souvent', en: 'Often', ar: 'غالبًا', es: 'A menudo' },
  ] },
  { id: 'coach', kind: 'choice', label: { fr: 'Le coach Pi m’a aidé quand je bloquais.', en: 'Coach Pi helped me when I was stuck.', ar: 'ساعدني المدرب Pi عندما توقفت.', es: 'El coach Pi me ayudó cuando me bloqueaba.' }, options: [
    { fr: 'Je ne l’ai pas utilisé', en: 'I did not use it', ar: 'لم أستعمله', es: 'No lo usé' },
    { fr: 'Non', en: 'No', ar: 'لا', es: 'No' },
    { fr: 'Un peu', en: 'A little', ar: 'قليلًا', es: 'Un poco' },
    { fr: 'Oui', en: 'Yes', ar: 'نعم', es: 'Sí' },
  ] },
  { id: 'again', kind: 'scale', label: { fr: 'J’aimerais continuer avec PiSan l’an prochain.', en: 'I would like to keep using PiSan next year.', ar: 'أود الاستمرار مع PiSan السنة المقبلة.', es: 'Me gustaría seguir con PiSan el año que viene.' } },
  { id: 'improve', kind: 'text', max: 300, label: { fr: 'Une chose à améliorer (facultatif, n’écris pas ton nom).', en: 'One thing to improve (optional, do not write your name).', ar: 'شيء واحد للتحسين (اختياري، لا تكتب اسمك).', es: 'Algo que mejorar (opcional, no escribas tu nombre).' } },
];

/** En dessous, on ne montre pas l'agrégat : avec 1 ou 2 réponses, on devinerait qui a répondu quoi. */
export const SURVEY_MIN_SHOWN = 3;

export type SurveyAnswers = Record<string, number | string>;

/** Réponses valides : toutes les questions fermées répondues (indices dans les bornes), texte facultatif et borné. */
export function cleanAnswers(raw: unknown): SurveyAnswers | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const input = raw as Record<string, unknown>, out: SurveyAnswers = {};
  for (const q of SURVEY) {
    const v = input[q.id];
    if (q.kind === 'text') {
      if (v === undefined || v === '') continue;
      if (typeof v !== 'string') return null;
      // Retire adresses et numéros de téléphone éventuels : les réponses restent anonymes.
      const text = v.replace(/\s+/g, ' ').trim().slice(0, q.max).replace(/\S+@\S+/g, '…').replace(/\+?\d[\d .-]{7,}\d/g, '…');
      if (text) out[q.id] = text;
      continue;
    }
    const n = q.kind === 'scale' ? 4 : q.options.length;
    if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v >= n) return null;
    out[q.id] = v;
  }
  return out;
}

export type SurveySummary = { count: number; questions: { id: string; counts: number[]; agree: number | null }[]; comments: string[] };

/** Comptes par option ; pour les échelles, part de « plutôt oui » + « tout à fait » (en %). Commentaires mélangés par ordre alphabétique. */
export function summarize(rows: unknown[]): SurveySummary {
  const answers = rows.map(cleanAnswers).filter((a): a is SurveyAnswers => a !== null);
  const questions = SURVEY.filter(q => q.kind !== 'text').map(q => {
    const n = q.kind === 'scale' ? 4 : q.kind === 'choice' ? q.options.length : 0;
    const counts = Array.from({ length: n }, (_, i) => answers.filter(a => a[q.id] === i).length);
    const total = counts.reduce((s, c) => s + c, 0);
    return { id: q.id, counts, agree: q.kind === 'scale' && total ? Math.round(100 * ((counts[2] ?? 0) + (counts[3] ?? 0)) / total) : null };
  });
  const comments = answers.flatMap(a => SURVEY.filter(q => q.kind === 'text').map(q => a[q.id]).filter((t): t is string => typeof t === 'string')).sort((a, b) => a.localeCompare(b));
  return { count: answers.length, questions, comments };
}
