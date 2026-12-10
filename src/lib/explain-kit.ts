// Niveau « Expliquer » (verbaliser, d'après le rapport Villani-Torossian) : l'élève ne calcule pas, il juge un
// raisonnement. Trois formes, toutes des questions à choix corrigées par le serveur comme les autres étapes :
//   « Qui a raison ? »          deux élèves affirment des choses différentes ;
//   « La bonne justification »  une affirmation juste, plusieurs « parce que » ;
//   « Où est l'erreur ? »       un calcul rédigé ligne à ligne, une ligne est fausse.
// Les nombres sont tirés au hasard (graine) : la même activité ne se répète pas à l'identique.
// Les contenus par chapitre sont dans src/lib/explain-*.ts ; le registre dans src/lib/explain.ts.
import { pick, t, type Rng, type Step } from './skill-kit';
import type { L } from './curriculum';

export type ExplainTemplate = { /** Compétence la plus proche (facultatif) : ses questions passent en premier. */ skill?: string; build: (rng: Rng) => Step };

const NAMES = ['Lina', 'Tom', 'Yanis', 'Sara', 'Adam', 'Inès', 'Omar', 'Léa', 'Rayan', 'Nour', 'Hugo', 'Maya', 'Ilyes', 'Jade'];
/** Deux prénoms différents. */
export function twoNames(rng: Rng): [string, string] {
  const a = pick(rng, NAMES);
  let b = pick(rng, NAMES);
  while (b === a) b = pick(rng, NAMES);
  return [a, b];
}

const q = (s: string, lang: 'fr' | 'en' | 'ar' | 'es') => lang === 'fr' ? `« ${s} »` : lang === 'es' ? `«${s}»` : lang === 'ar' ? `«${s}»` : `“${s}”`;

/** « Qui a raison ? » : réponses « a », « b », « les deux » ou « aucun des deux ». */
export function whoIsRight(rng: Rng, input: { context?: L; a: L; b: L; right: 'a' | 'b' | 'both' | 'none'; why: L }): Step {
  // Les deux élèves parlent dans un ordre tiré au hasard : la bonne réponse n'est pas toujours la première.
  const swap = rng() < 0.5;
  const opts = swap ? { ...input, a: input.b, b: input.a, right: input.right === 'a' ? 'b' as const : input.right === 'b' ? 'a' as const : input.right } : input;
  const [na, nb] = twoNames(rng);
  const line = (lang: 'fr' | 'en' | 'ar' | 'es') => {
    const head = opts.context ? `${opts.context[lang]}\n` : '';
    const ask = { fr: 'Qui a raison ?', en: 'Who is right?', ar: 'من على حق؟', es: '¿Quién tiene razón?' }[lang];
    const colon = lang === 'fr' ? ' : ' : ': ';
    return `${head}${na}${colon}${q(opts.a[lang], lang)}\n${nb}${colon}${q(opts.b[lang], lang)}\n${ask}`;
  };
  return {
    type: 'choice',
    prompt: { fr: line('fr'), en: line('en'), ar: line('ar'), es: line('es') },
    options: [{ fr: na, en: na, ar: na, es: na }, { fr: nb, en: nb, ar: nb, es: nb }, t('Les deux', 'Both', 'كلاهما', 'Los dos'), t('Aucun des deux', 'Neither', 'لا أحد منهما', 'Ninguno')],
    answer: { a: 0, b: 1, both: 2, none: 3 }[opts.right],
    hint: opts.why,
  };
}

/** « La bonne justification » : une affirmation juste et plusieurs raisons, une seule valable (ordre mélangé). */
export function justify(rng: Rng, opts: { claim: L; right: L; wrong: L[]; why: L }): Step {
  const all = [opts.right, ...opts.wrong];
  const order = all.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [order[i], order[j]] = [order[j]!, order[i]!]; }
  const ask = t('Quelle est la bonne justification ?', 'Which is the right justification?', 'ما هو التبرير الصحيح؟', '¿Cuál es la justificación correcta?');
  return {
    type: 'choice',
    prompt: { fr: `${opts.claim.fr}\n${ask.fr}`, en: `${opts.claim.en}\n${ask.en}`, ar: `${opts.claim.ar}\n${ask.ar}`, es: `${opts.claim.es}\n${ask.es}` },
    options: order.map(i => all[i]!),
    answer: order.indexOf(0),
    hint: opts.why,
  };
}

/** « Où est l'erreur ? » : un calcul ligne à ligne, une ligne fausse (ou aucune, si `wrong` vaut -1). */
export function findError(opts: { intro: L; lines: L[]; wrong: number; why: L }): Step {
  const label = (lang: 'fr' | 'en' | 'ar' | 'es', i: number) => `${{ fr: 'Ligne', en: 'Line', ar: 'السطر', es: 'Línea' }[lang]} ${i + 1}`;
  const body = (lang: 'fr' | 'en' | 'ar' | 'es') => `${opts.intro[lang]}\n${opts.lines.map((l, i) => `${label(lang, i)}${lang === 'fr' ? ' : ' : ': '}${l[lang]}`).join('\n')}\n${{ fr: 'Où est l’erreur ?', en: 'Where is the mistake?', ar: 'أين الخطأ؟', es: '¿Dónde está el error?' }[lang]}`;
  return {
    type: 'choice',
    prompt: { fr: body('fr'), en: body('en'), ar: body('ar'), es: body('es') },
    options: [...opts.lines.map((_, i) => ({ fr: label('fr', i), en: label('en', i), ar: label('ar', i), es: label('es', i) })), t('Aucune erreur', 'No mistake', 'لا يوجد خطأ', 'Ningún error')],
    answer: opts.wrong < 0 ? opts.lines.length : opts.wrong,
    hint: opts.why,
  };
}

/** Le même texte dans les quatre langues (formules, nombres). */
export const same = (s: string): L => ({ fr: s, en: s, ar: s, es: s });
/** Entier au hasard entre a et b inclus. */
export const between = (rng: Rng, a: number, b: number) => a + Math.floor(rng() * (b - a + 1));

