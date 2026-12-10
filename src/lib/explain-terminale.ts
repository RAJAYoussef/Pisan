// Niveau « Expliquer » — 1re et Terminale (et 1re–2e années du baccalauréat au Maroc).
import { fmt, t } from './skill-kit';
import type { FigureKind } from './figures';
import { between, findError, justify, same, whoIsRight, type ExplainTemplate } from './explain-kit';
import { sup } from './explain-college';

const S = same;
const V = (u: string) => `⟦${u}⟧`;
const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));

export const EXPLAIN_TERMINALE: Partial<Record<FigureKind, ExplainTemplate[]>> = {
  // ───────────── Suites ─────────────
  seq: [
    { build: rng => {
      const u0 = between(rng, 1, 9), r = between(rng, 2, 5), n = between(rng, 3, 6);
      return whoIsRight(rng, {
        context: t(`(uₙ) est arithmétique de premier terme u₀ = ${u0} et de raison ${r}. u${sub(n)} ?`, `(uₙ) is arithmetic with u₀ = ${u0} and common difference ${r}. u${sub(n)}?`, `(uₙ) حسابية حدها الأول u₀ = ${u0} وأساسها ${r}. u${sub(n)}؟`, `(uₙ) es aritmética con u₀ = ${u0} y diferencia ${r}. ¿u${sub(n)}?`),
        a: S(`u${sub(n)} = ${u0} + ${n} × ${r} = ${u0 + n * r}`), b: S(`u${sub(n)} = ${u0} × ${r}${sup(n)} = ${u0 * r ** n}`), right: 'a',
        why: t(`Suite arithmétique : on ajoute ${r} à chaque étape, donc uₙ = u₀ + n × r. Multiplier par la raison, c’est le cas d’une suite géométrique.`, `Arithmetic: add ${r} each step, so uₙ = u₀ + n × r. Multiplying is for a geometric sequence.`, `متتالية حسابية: نضيف ${r} في كل مرة: uₙ = u₀ + n × r.`, `Aritmética: se suma ${r} en cada paso: uₙ = u₀ + n × r.`),
      });
    } },
    { build: rng => {
      const u0 = between(rng, 1, 5), q = between(rng, 2, 3), n = between(rng, 3, 5);
      return whoIsRight(rng, {
        context: t(`(vₙ) est géométrique, v₀ = ${u0}, raison ${q}. v${sub(n)} ?`, `(vₙ) is geometric, v₀ = ${u0}, ratio ${q}. v${sub(n)}?`, `(vₙ) هندسية، v₀ = ${u0}، أساسها ${q}. v${sub(n)}؟`, `(vₙ) es geométrica, v₀ = ${u0}, razón ${q}. ¿v${sub(n)}?`),
        a: S(`v${sub(n)} = ${u0} × ${q}${sup(n)} = ${u0 * q ** n}`), b: S(`v${sub(n)} = ${u0} + ${n} × ${q} = ${u0 + n * q}`), right: 'a',
        why: t(`Suite géométrique : on multiplie par ${q} à chaque étape, donc vₙ = v₀ × qⁿ.`, `Geometric: multiply by ${q} each step, so vₙ = v₀ × qⁿ.`, `هندسية: نضرب في ${q} كل مرة: vₙ = v₀ × qⁿ.`, `Geométrica: se multiplica por ${q}: vₙ = v₀ × qⁿ.`),
      });
    } },
    { build: rng => {
      const r = between(rng, 2, 6);
      return justify(rng, {
        claim: t(`Pour tout n, uₙ₊₁ − uₙ = ${r}. La suite (uₙ) est croissante.`, `For all n, uₙ₊₁ − uₙ = ${r}. The sequence (uₙ) is increasing.`, `لكل n، uₙ₊₁ − uₙ = ${r}. المتتالية تزايدية.`, `Para todo n, uₙ₊₁ − uₙ = ${r}. La sucesión es creciente.`),
        right: t('La différence entre un terme et le précédent est toujours positive.', 'The difference between a term and the previous one is always positive.', 'الفرق بين حد والحد السابق موجب دائمًا.', 'La diferencia entre un término y el anterior siempre es positiva.'),
        wrong: [t('u₀ est positif.', 'u₀ is positive.', 'u₀ موجب.', 'u₀ es positivo.'), t('Les termes sont des entiers.', 'The terms are whole numbers.', 'الحدود أعداد صحيحة.', 'Los términos son enteros.'), t('Les premiers termes augmentent sur la calculatrice.', 'The first terms increase on the calculator.', 'الحدود الأولى تزداد في الآلة الحاسبة.', 'Los primeros términos crecen en la calculadora.')],
        why: t('Une suite est croissante si uₙ₊₁ − uₙ ≥ 0 pour tout n. Quelques termes calculés ne prouvent rien pour tous les n.', 'A sequence increases if uₙ₊₁ − uₙ ≥ 0 for all n. A few computed terms prove nothing for all n.', 'تكون تزايدية إذا كان uₙ₊₁ − uₙ ≥ 0 لكل n.', 'Es creciente si uₙ₊₁ − uₙ ≥ 0 para todo n.'),
      });
    } },
  ],

  // ───────────── Dérivation ─────────────
  deriv: [
    { build: rng => {
      const n = between(rng, 3, 6);
      return whoIsRight(rng, {
        context: S(`f(x) = x${sup(n)}. f′(x) = ?`),
        a: S(`${n}x${sup(n - 1)}`), b: S(`x${sup(n - 1)}`), right: 'a',
        why: t(`(xⁿ)′ = n xⁿ⁻¹ : l’exposant descend devant et diminue de 1.`, `(xⁿ)′ = n xⁿ⁻¹: the exponent comes down in front and drops by 1.`, `(xⁿ)′ = n xⁿ⁻¹.`, `(xⁿ)′ = n xⁿ⁻¹.`),
      });
    } },
    { build: rng => whoIsRight(rng, {
      context: t('On sait que f′(a) = 0.', 'We know that f′(a) = 0.', 'نعلم أن f′(a) = 0.', 'Sabemos que f′(a) = 0.'),
      a: t('f a forcément un maximum ou un minimum en a.', 'f must have a maximum or minimum at a.', 'لـ f بالضرورة قيمة قصوى أو دنيا في a.', 'f tiene obligatoriamente un máximo o mínimo en a.'),
      b: t('Pas forcément : x ↦ x³ a une dérivée nulle en 0 sans extremum.', 'Not necessarily: x ↦ x³ has zero derivative at 0 but no extremum.', 'ليس بالضرورة: x ↦ x³ مشتقتها منعدمة في 0 دون قيمة قصوى.', 'No necesariamente: x ↦ x³ tiene derivada nula en 0 sin extremo.'), right: 'b',
      why: t('Pour un extremum, il faut que la dérivée s’annule en changeant de signe. Pour x³, f′(x) = 3x² ≥ 0 ne change pas de signe.', 'For an extremum the derivative must vanish and change sign. For x³, f′(x) = 3x² ≥ 0 never changes sign.', 'يجب أن تنعدم المشتقة مع تغيير الإشارة.', 'La derivada debe anularse cambiando de signo.'),
    }) },
    { build: rng => {
      const k = between(rng, 2, 6), m = between(rng, 1, 9), c = between(rng, 1, 9), wrong = between(rng, 0, 1);
      return findError({
        intro: t(`On dérive f(x) = ${k}x² + ${m}x + ${c}.`, `We differentiate f(x) = ${k}x² + ${m}x + ${c}.`, `نشتق f(x) = ${k}x² + ${m}x + ${c}.`, `Derivamos f(x) = ${k}x² + ${m}x + ${c}.`),
        lines: [S(`(${k}x²)′ = ${2 * k}x ; (${m}x)′ = ${m}`), S(wrong === 0 ? `(${c})′ = ${c}` : `(${c})′ = 0`), S(`f′(x) = ${2 * k}x + ${wrong === 0 ? m + c : m}`)],
        wrong: wrong === 0 ? 1 : -1,
        why: t('La dérivée d’une constante est nulle : f′(x) = ' + `${2 * k}x + ${m}.`, `The derivative of a constant is zero: f′(x) = ${2 * k}x + ${m}.`, `مشتقة الثابتة منعدمة: f′(x) = ${2 * k}x + ${m}.`, `La derivada de una constante es nula: f′(x) = ${2 * k}x + ${m}.`),
      });
    } },
  ],

  // ───────────── Probabilités conditionnelles ─────────────
  proba: [
    { build: rng => whoIsRight(rng, {
      context: t('Probabilité de B sachant A ?', 'Probability of B given A?', 'احتمال B علمًا أن A؟', '¿Probabilidad de B sabiendo A?'),
      a: S('P_A(B) = P(A ∩ B) / P(A)'), b: S('P_A(B) = P(A ∩ B) / P(B)'), right: 'a',
      why: t('« Sachant A » : on se place dans A, donc on divise par P(A).', '“Given A”: we restrict to A, so divide by P(A).', '«علمًا أن A»: نقسم على P(A).', '«Sabiendo A»: se divide entre P(A).'),
    }) },
    { build: rng => {
      const a = between(rng, 2, 6) / 10, b = between(rng, 2, 6) / 10;
      return whoIsRight(rng, {
        context: t(`A et B sont indépendants, P(A) = ${fmt(a)}, P(B) = ${fmt(b)}. P(A ∩ B) ?`, `A and B are independent, P(A) = ${fmt(a)}, P(B) = ${fmt(b)}. P(A ∩ B)?`, `A و B مستقلان، P(A) = ${fmt(a)}، P(B) = ${fmt(b)}. P(A ∩ B)؟`, `A y B son independientes, P(A) = ${fmt(a)}, P(B) = ${fmt(b)}. ¿P(A ∩ B)?`),
        a: S(`${fmt(a)} × ${fmt(b)} = ${fmt(a * b)}`), b: S(`${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}`), right: 'a',
        why: t('Indépendants : P(A ∩ B) = P(A) × P(B). L’addition sert pour une réunion d’événements incompatibles.', 'Independent: P(A ∩ B) = P(A) × P(B). Addition is for a union of exclusive events.', 'مستقلان: P(A ∩ B) = P(A) × P(B).', 'Independientes: P(A ∩ B) = P(A) × P(B).'),
      });
    } },
    { build: rng => {
      const n = between(rng, 2, 5) * 10, p = between(rng, 1, 4) / 10;
      return whoIsRight(rng, {
        context: t(`X suit la loi binomiale B(${n} ; ${fmt(p)}). Espérance ?`, `X follows the binomial law B(${n}; ${fmt(p)}). Expectation?`, `X يتبع القانون الحداني B(${n} ؛ ${fmt(p)}). الأمل الرياضي؟`, `X sigue la binomial B(${n}; ${fmt(p)}). ¿Esperanza?`),
        a: S(`E(X) = ${n} × ${fmt(p)} = ${fmt(n * p)}`), b: S(`E(X) = ${fmt(p)} / ${n}`), right: 'a',
        why: t('Pour une loi binomiale B(n ; p), E(X) = n p : en moyenne, p succès par épreuve, sur n épreuves.', 'For B(n; p), E(X) = n p: on average p successes per trial, over n trials.', 'E(X) = n p.', 'E(X) = n p.'),
      });
    } },
  ],

  // ───────────── Second degré ─────────────
  quadratic: [
    { build: rng => {
      const a = between(rng, 1, 3), b = between(rng, 1, 4), c = between(rng, 2, 6);
      return whoIsRight(rng, {
        context: S(`${a}x² + ${b}x + ${c} = 0. Δ = ?`),
        a: S(`Δ = ${b}² − 4 × ${a} × ${c} = ${b * b - 4 * a * c}`), b: S(`Δ = ${b}² + 4 × ${a} × ${c} = ${b * b + 4 * a * c}`), right: 'a',
        why: t(`Δ = b² − 4ac. Ici Δ = ${b * b - 4 * a * c}${b * b - 4 * a * c < 0 ? ' < 0 : l’équation n’a pas de solution réelle.' : '.'}`, `Δ = b² − 4ac. Here Δ = ${b * b - 4 * a * c}${b * b - 4 * a * c < 0 ? ' < 0: no real solution.' : '.'}`, `Δ = b² − 4ac = ${b * b - 4 * a * c}.`, `Δ = b² − 4ac = ${b * b - 4 * a * c}.`),
      });
    } },
    { build: rng => {
      const k = between(rng, 2, 9);
      return whoIsRight(rng, {
        context: t(`On résout x² = ${k * k}.`, `We solve x² = ${k * k}.`, `نحل x² = ${k * k}.`, `Resolvemos x² = ${k * k}.`),
        a: S(`x = ${k}`), b: t(`x = ${k} ou x = −${k}`, `x = ${k} or x = −${k}`, `x = ${k} أو x = −${k}`, `x = ${k} o x = −${k}`), right: 'b',
        why: t(`(−${k})² = ${k * k} aussi : l’équation a deux solutions.`, `(−${k})² = ${k * k} too: there are two solutions.`, `(−${k})² = ${k * k} أيضًا: للمعادلة حلان.`, `(−${k})² = ${k * k} también: hay dos soluciones.`),
      });
    } },
    { build: rng => {
      const r1 = between(rng, -3, 0), r2 = r1 + between(rng, 2, 5);
      return whoIsRight(rng, {
        context: t(`f(x) = −(x − ${r2})(x ${r1 < 0 ? '+ ' + -r1 : '− ' + r1}), de racines ${r1} et ${r2}. Signe de f à l’extérieur des racines ?`, `f(x) = −(x − ${r2})(x ${r1 < 0 ? '+ ' + -r1 : '− ' + r1}), roots ${r1} and ${r2}. Sign of f outside the roots?`, `f(x) = −(x − ${r2})(x ${r1 < 0 ? '+ ' + -r1 : '− ' + r1})، جذراها ${r1} و ${r2}. إشارتها خارج الجذرين؟`, `f(x) = −(x − ${r2})(x ${r1 < 0 ? '+ ' + -r1 : '− ' + r1}), raíces ${r1} y ${r2}. ¿Signo fuera de las raíces?`),
        a: t('Positif : un trinôme est positif à l’extérieur de ses racines.', 'Positive: a quadratic is positive outside its roots.', 'موجبة: ثلاثي الحدود موجب خارج جذريه.', 'Positivo: un trinomio es positivo fuera de sus raíces.'),
        b: t('Négatif : du signe de a = −1 à l’extérieur des racines.', 'Negative: the sign of a = −1 outside the roots.', 'سالبة: إشارة a = −1 خارج الجذرين.', 'Negativo: el signo de a = −1 fuera de las raíces.'), right: 'b',
        why: t('Un trinôme a le signe de a à l’extérieur des racines et le signe contraire entre elles. Ici a = −1 : la parabole est tournée vers le bas.', 'A quadratic has the sign of a outside the roots and the opposite sign between them. Here a = −1: the parabola opens downwards.', 'إشارة ثلاثي الحدود هي إشارة a خارج الجذرين.', 'Un trinomio tiene el signo de a fuera de las raíces.'),
      });
    } },
  ],

  // ───────────── Exponentielle ─────────────
  expo: [
    { build: rng => {
      const a = between(rng, 2, 5), b = a === 2 ? between(rng, 3, 6) : between(rng, 2, 6);
      return whoIsRight(rng, {
        context: S(`e${sup(a)} × e${sup(b)} = ?`),
        a: S(`e${sup(a + b)}`), b: S(`e${sup(a * b)}`), right: 'a',
        why: t('eᵃ × eᵇ = eᵃ⁺ᵇ : on ajoute les exposants, comme pour les puissances.', 'eᵃ × eᵇ = eᵃ⁺ᵇ: add the exponents, as with powers.', 'eᵃ × eᵇ = eᵃ⁺ᵇ.', 'eᵃ × eᵇ = eᵃ⁺ᵇ.'),
      });
    } },
    { build: rng => whoIsRight(rng, {
      a: t('eˣ est négatif quand x est négatif.', 'eˣ is negative when x is negative.', 'eˣ سالب عندما يكون x سالبًا.', 'eˣ es negativo cuando x es negativo.'),
      b: t('eˣ est strictement positif pour tout réel x.', 'eˣ is strictly positive for every real x.', 'eˣ موجب قطعًا لكل عدد حقيقي x.', 'eˣ es estrictamente positivo para todo x.'), right: 'b',
      why: t('e⁻² = 1/e² ≈ 0,14 > 0 : un exposant négatif donne un petit nombre positif, jamais un nombre négatif.', 'e⁻² = 1/e² ≈ 0.14 > 0: a negative exponent gives a small positive number, never a negative one.', 'e⁻² = 1/e² > 0.', 'e⁻² = 1/e² > 0.'),
    }) },
    { build: rng => {
      const k = between(rng, 2, 7);
      return whoIsRight(rng, {
        context: S(`f(x) = e${sup(k)}ˣ. f′(x) = ?`),
        a: S(`${k}e${sup(k)}ˣ`), b: S(`e${sup(k)}ˣ`), right: 'a',
        why: t(`(e^(kx))′ = k e^(kx) : on multiplie par la dérivée de kx, c’est-à-dire ${k}.`, `(e^(kx))′ = k e^(kx): multiply by the derivative of kx, i.e. ${k}.`, `(e^(kx))′ = k e^(kx).`, `(e^(kx))′ = k e^(kx).`),
      });
    } },
  ],

  // ───────────── Produit scalaire ─────────────
  scalar: [
    { build: rng => whoIsRight(rng, {
      context: t(`${V('u')} · ${V('v')} = 0, avec ${V('u')} et ${V('v')} non nuls.`, `${V('u')} · ${V('v')} = 0, with ${V('u')} and ${V('v')} non-zero.`, `${V('u')} · ${V('v')} = 0 مع متجهتين غير منعدمتين.`, `${V('u')} · ${V('v')} = 0, con vectores no nulos.`),
      a: t('Les vecteurs sont orthogonaux.', 'The vectors are orthogonal.', 'المتجهتان متعامدتان.', 'Los vectores son ortogonales.'),
      b: t('Les vecteurs sont colinéaires.', 'The vectors are collinear.', 'المتجهتان مستقيميتان.', 'Los vectores son colineales.'), right: 'a',
      why: t('Un produit scalaire nul (vecteurs non nuls) caractérise l’orthogonalité : cos de l’angle = 0.', 'A zero dot product (non-zero vectors) means orthogonal: the cosine of the angle is 0.', 'الجداء السلمي المنعدم يميز التعامد.', 'Un producto escalar nulo significa ortogonalidad.'),
    }) },
    { build: rng => {
      const a = between(rng, 1, 5), b = between(rng, 1, 5), c = between(rng, 1, 5), d = between(rng, 1, 5);
      const good = a * c + b * d;
      const wrongs: [string, number][] = [[`(${a} + ${c}) × (${b} + ${d})`, (a + c) * (b + d)], [`${a} × ${b} + ${c} × ${d}`, a * b + c * d], [`(${a} + ${b}) × (${c} + ${d})`, (a + b) * (c + d)], [`${a} × ${c} × ${b} × ${d}`, a * b * c * d]];
      const [wrongText, wrongVal] = wrongs.find(([, v]) => v !== good) ?? wrongs[0]!;
      return whoIsRight(rng, {
        context: S(`${V('u')}(${a} ; ${b}), ${V('v')}(${c} ; ${d}). ${V('u')} · ${V('v')} = ?`),
        a: S(`${a} × ${c} + ${b} × ${d} = ${good}`), b: S(`${wrongText} = ${wrongVal}`), right: 'a',
        why: t('En repère orthonormé, u⃗ · v⃗ = xx′ + yy′ : abscisse fois abscisse plus ordonnée fois ordonnée.', 'In an orthonormal frame, u⃗ · v⃗ = xx′ + yy′.', 'في معلم متعامد ممنظم: u⃗ · v⃗ = xx′ + yy′.', 'En base ortonormal: u⃗ · v⃗ = xx′ + yy′.'),
      });
    } },
    { build: rng => whoIsRight(rng, {
      context: S(`${V('u')} · ${V('u')} = ?`),
      a: S(`‖${V('u')}‖²`), b: S(`2‖${V('u')}‖`), right: 'a',
      why: t('L’angle d’un vecteur avec lui-même est nul (cos 0 = 1) : u⃗ · u⃗ = ‖u⃗‖ × ‖u⃗‖ = ‖u⃗‖².', 'A vector’s angle with itself is 0 (cos 0 = 1): u⃗ · u⃗ = ‖u⃗‖².', 'u⃗ · u⃗ = ‖u⃗‖².', 'u⃗ · u⃗ = ‖u⃗‖².'),
    }) },
  ],

  // ───────────── Fonctions trigonométriques ─────────────
  trigfn: [
    { build: rng => whoIsRight(rng, {
      context: t('La période de la fonction cosinus ?', 'The period of the cosine function?', 'دور دالة الجيب تمام؟', '¿El periodo de la función coseno?'),
      a: S('2π'), b: S('π'), right: 'a',
      why: t('Un tour complet du cercle trigonométrique mesure 2π : cos(x + 2π) = cos x. Avec π, on n’a fait qu’un demi-tour : cos(x + π) = −cos x.', 'A full turn of the unit circle is 2π: cos(x + 2π) = cos x. π is half a turn: cos(x + π) = −cos x.', 'الدورة الكاملة 2π: cos(x + 2π) = cos x.', 'Una vuelta completa es 2π: cos(x + 2π) = cos x.'),
    }) },
    { build: rng => whoIsRight(rng, {
      context: S('(sin x)′ = ?'),
      a: S('cos x'), b: S('−cos x'), right: 'a',
      why: t('(sin x)′ = cos x et (cos x)′ = −sin x. Le signe moins apparaît en dérivant le cosinus.', '(sin x)′ = cos x and (cos x)′ = −sin x. The minus sign comes when differentiating cosine.', '(sin x)′ = cos x و (cos x)′ = −sin x.', '(sin x)′ = cos x y (cos x)′ = −sin x.'),
    }) },
    { build: rng => whoIsRight(rng, {
      context: S('sin(−x) = ?'),
      a: S('−sin x'), b: S('sin x'), right: 'a',
      why: t('Les points associés à x et −x sont symétriques par rapport à l’axe des abscisses : ordonnées (sinus) opposées. La fonction sinus est impaire.', 'The points for x and −x are symmetric about the x-axis: opposite y (sine). Sine is odd.', 'دالة الجيب فردية: sin(−x) = −sin x.', 'El seno es impar: sin(−x) = −sin x.'),
    }) },
  ],

  // ───────────── Limites ─────────────
  limits: [
    { build: rng => whoIsRight(rng, {
      context: S('lim (x → +∞) 1/x = ?'),
      a: S('0'), b: S('+∞'), right: 'a',
      why: t('Plus x est grand, plus 1/x est proche de 0 (1/1000 = 0,001…).', 'The bigger x is, the closer 1/x is to 0 (1/1000 = 0.001…).', 'كلما كبر x اقترب 1/x من 0.', 'Cuanto mayor es x, más cerca de 0 está 1/x.'),
    }) },
    { build: rng => whoIsRight(rng, {
      context: t('lim f = +∞ et lim g = +∞. Que vaut lim (f − g) ?', 'lim f = +∞ and lim g = +∞. What is lim (f − g)?', 'lim f = +∞ و lim g = +∞. كم تساوي lim (f − g)؟', 'lim f = +∞ y lim g = +∞. ¿lim (f − g)?'),
      a: S('0'), b: t('On ne peut pas conclure directement : forme indéterminée.', 'You cannot conclude directly: indeterminate form.', 'لا يمكن الاستنتاج مباشرة: شكل غير محدد.', 'No se puede concluir directamente: indeterminación.'), right: 'b',
      why: t('« ∞ − ∞ » est indéterminé : x² − x → +∞ mais x − x = 0. Il faut transformer l’expression (factoriser par le terme dominant).', '“∞ − ∞” is indeterminate: x² − x → +∞ but x − x = 0. Transform the expression (factor the dominant term).', '« ∞ − ∞ » غير محدد: نعمل بالحد المهيمن.', '«∞ − ∞» es indeterminado: se factoriza el término dominante.'),
    }) },
    { build: rng => {
      const a = between(rng, 2, 7), b = between(rng, 1, 9), c = between(rng, 1, 9);
      return whoIsRight(rng, {
        context: S(`lim (x → +∞) (${a}x + ${b}) / (x + ${c}) = ?`),
        a: S(`${a}`), b: S('1'), right: 'a',
        why: t(`On factorise par x : (${a} + ${b}/x) / (1 + ${c}/x) → ${a} / 1 = ${a}. Ce sont les termes dominants qui comptent.`, `Factor out x: (${a} + ${b}/x) / (1 + ${c}/x) → ${a}. The dominant terms decide.`, `نعمل بـ x: النهاية ${a}.`, `Se factoriza x: el límite es ${a}.`),
      });
    } },
  ],

  // ───────────── Logarithme ─────────────
  ln: [
    { build: rng => whoIsRight(rng, {
      context: S('ln(a × b) = ?  (a, b > 0)'),
      a: S('ln a + ln b'), b: S('ln a × ln b'), right: 'a',
      why: t('Le logarithme transforme les produits en sommes : ln(ab) = ln a + ln b.', 'The logarithm turns products into sums: ln(ab) = ln a + ln b.', 'اللوغاريتم يحوّل الجداءات إلى مجاميع.', 'El logaritmo convierte productos en sumas.'),
    }) },
    { build: rng => whoIsRight(rng, {
      context: t('La fonction ln est définie…', 'The ln function is defined…', 'الدالة ln معرفة…', 'La función ln está definida…'),
      a: S(']0 ; +∞['), b: S('[0 ; +∞['), right: 'a',
      why: t('ln x n’existe que pour x > 0 : 0 est exclu (ln x → −∞ quand x → 0).', 'ln x exists only for x > 0: 0 is excluded (ln x → −∞ as x → 0).', 'ln x معرفة فقط من أجل x > 0.', 'ln x solo existe para x > 0.'),
    }) },
    { build: rng => {
      const k = between(rng, 2, 9);
      return whoIsRight(rng, {
        context: S(`ln(e${sup(k)}) = ?`),
        a: S(`${k}`), b: S(`e${sup(k)}`), right: 'a',
        why: t('ln et exp sont réciproques : ln(eˣ) = x.', 'ln and exp are inverse functions: ln(eˣ) = x.', 'ln و exp متعاكستان: ln(eˣ) = x.', 'ln y exp son recíprocas: ln(eˣ) = x.'),
      });
    } },
  ],

  // ───────────── Intégrales ─────────────
  integral: [
    { build: rng => {
      const b = between(rng, 1, 4);
      return whoIsRight(rng, {
        context: S(`∫₀^${b} x dx = ?`),
        a: S(`${b}² / 2 = ${fmt(b * b / 2)}`), b: S(`${b}`), right: 'a',
        why: t(`Une primitive de x est x²/2 : ∫₀^${b} x dx = ${b}²/2 − 0 = ${fmt(b * b / 2)}. C’est aussi l’aire d’un triangle de base ${b} et de hauteur ${b}.`, `A primitive of x is x²/2: the integral is ${b}²/2 = ${fmt(b * b / 2)}, the area of a triangle with base and height ${b}.`, `دالة أصلية لـ x هي x²/2: التكامل ${fmt(b * b / 2)}.`, `Una primitiva de x es x²/2: la integral vale ${fmt(b * b / 2)}.`),
      });
    } },
    { build: rng => whoIsRight(rng, {
      context: t('f est positive sur [a ; b]. ∫ₐᵇ f(x) dx représente…', 'f is positive on [a; b]. ∫ₐᵇ f(x) dx represents…', 'f موجبة على [a ؛ b]. التكامل يمثل…', 'f es positiva en [a; b]. ∫ₐᵇ f(x) dx representa…'),
      a: t('l’aire sous la courbe, entre a et b.', 'the area under the curve between a and b.', 'المساحة تحت المنحنى بين a و b.', 'el área bajo la curva entre a y b.'),
      b: t('la longueur de la courbe entre a et b.', 'the length of the curve between a and b.', 'طول المنحنى بين a و b.', 'la longitud de la curva entre a y b.'), right: 'a',
      why: t('Pour f positive, l’intégrale est l’aire du domaine entre la courbe, l’axe des abscisses et les droites x = a et x = b (en unités d’aire).', 'For positive f, the integral is the area between the curve, the x-axis and the lines x = a and x = b.', 'التكامل هو مساحة الحيز تحت المنحنى.', 'La integral es el área bajo la curva.'),
    }) },
    { build: rng => justify(rng, {
      claim: S('∫ₐᵇ f(x) dx = F(b) − F(a)'),
      right: t('F est une primitive de f sur [a ; b].', 'F is a primitive (antiderivative) of f on [a; b].', 'F دالة أصلية لـ f على [a ؛ b].', 'F es una primitiva de f en [a; b].'),
      wrong: [t('F est la dérivée de f.', 'F is the derivative of f.', 'F مشتقة f.', 'F es la derivada de f.'), t('f est positive.', 'f is positive.', 'f موجبة.', 'f es positiva.'), t('a est plus petit que b.', 'a is less than b.', 'a أصغر من b.', 'a es menor que b.')],
      why: t('Le théorème fondamental : si F′ = f, alors ∫ₐᵇ f = F(b) − F(a). Il vaut aussi pour f négative.', 'Fundamental theorem: if F′ = f then ∫ₐᵇ f = F(b) − F(a). It also holds for negative f.', 'إذا كان F′ = f فإن التكامل = F(b) − F(a).', 'Si F′ = f, la integral es F(b) − F(a).'),
    }) },
  ],

  // ───────────── Géométrie dans l’espace ─────────────
  space: [
    { build: rng => whoIsRight(rng, {
      context: t('Dans l’espace, deux droites ne se coupent pas.', 'In space, two lines do not meet.', 'في الفضاء، مستقيمان لا يتقاطعان.', 'En el espacio, dos rectas no se cortan.'),
      a: t('Elles sont donc parallèles.', 'So they are parallel.', 'إذن هما متوازيان.', 'Así que son paralelas.'),
      b: t('Pas forcément : elles peuvent ne pas être dans un même plan.', 'Not necessarily: they may not lie in the same plane.', 'ليس بالضرورة: قد لا يكونان في نفس المستوى.', 'No necesariamente: pueden no ser coplanarias.'), right: 'b',
      why: t('Dans l’espace, deux droites sans point commun sont parallèles OU non coplanaires (comme une arête du haut et une arête du bas « croisées » d’un cube).', 'In space, two lines with no common point are parallel OR not coplanar (like crossing top and bottom edges of a cube).', 'في الفضاء: متوازيان أو غير مستويين.', 'En el espacio: paralelas o no coplanarias.'),
    }) },
    { build: rng => {
      const a = between(rng, 1, 5), b = between(rng, 1, 5), c = between(rng, 1, 5), d0 = between(rng, 1, 8), d = d0 >= c ? d0 + 1 : d0;
      return whoIsRight(rng, {
        context: t(`Un vecteur normal au plan ${a}x + ${b}y + ${c}z + ${d} = 0 ?`, `A normal vector to the plane ${a}x + ${b}y + ${c}z + ${d} = 0?`, `متجهة منظمية على المستوى ${a}x + ${b}y + ${c}z + ${d} = 0؟`, `¿Un vector normal al plano ${a}x + ${b}y + ${c}z + ${d} = 0?`),
        a: S(`(${a} ; ${b} ; ${c})`), b: S(`(${a} ; ${b} ; ${d})`), right: 'a',
        why: t('Pour ax + by + cz + d = 0, le vecteur (a ; b ; c) est normal au plan ; d fixe seulement la position du plan.', 'For ax + by + cz + d = 0, (a; b; c) is normal; d only fixes the plane’s position.', '(a ؛ b ؛ c) منظمية؛ d يحدد الموضع فقط.', '(a; b; c) es normal; d solo fija la posición.'),
      });
    } },
    { build: rng => whoIsRight(rng, {
      context: t('Pour qu’une droite soit orthogonale à un plan, il suffit qu’elle soit orthogonale…', 'For a line to be orthogonal to a plane, it is enough that it is orthogonal…', 'لكي يكون مستقيم عموديًا على مستوى يكفي أن يكون عموديًا…', 'Para que una recta sea ortogonal a un plano basta con que sea ortogonal…'),
      a: t('à deux droites sécantes de ce plan.', 'to two intersecting lines of the plane.', 'على مستقيمين متقاطعين منه.', 'a dos rectas secantes del plano.'),
      b: t('à une seule droite de ce plan.', 'to a single line of the plane.', 'على مستقيم واحد منه.', 'a una sola recta del plano.'), right: 'a',
      why: t('Une seule droite ne suffit pas : une droite peut être orthogonale à une droite du plan tout en étant penchée. Avec deux droites sécantes, c’est garanti.', 'One line is not enough: a line can be orthogonal to one line of the plane and still be slanted. Two intersecting lines guarantee it.', 'مستقيم واحد لا يكفي.', 'Una sola recta no basta.'),
    }) },
  ],

  // ───────────── Dénombrement ─────────────
  counting: [
    { build: rng => {
      const n = between(rng, 4, 6);
      return whoIsRight(rng, {
        context: t(`De combien de façons peut-on ranger ${n} livres différents sur une étagère ?`, `In how many ways can ${n} different books be arranged on a shelf?`, `بكم طريقة يمكن ترتيب ${n} كتب مختلفة على رف؟`, `¿De cuántas formas se pueden ordenar ${n} libros distintos?`),
        a: S(`${n}! = ${fact(n)}`), b: S(`${n}² = ${n * n}`), right: 'a',
        why: t(`${n} choix pour la 1re place, puis ${n - 1}, puis ${n - 2}… : ${n} × ${n - 1} × … × 1 = ${n}!.`, `${n} choices for the 1st place, then ${n - 1}, then ${n - 2}…: ${n}!.`, `${n} اختيارات للمكان الأول ثم ${n - 1}…: ${n}!.`, `${n} opciones para el 1.º, luego ${n - 1}…: ${n}!.`),
      });
    } },
    { build: rng => {
      const n = between(rng, 5, 10);
      return whoIsRight(rng, {
        context: t(`Nombre de façons de choisir 2 délégués parmi ${n} élèves ?`, `Number of ways to choose 2 delegates from ${n} pupils?`, `عدد طرق اختيار مندوبين اثنين من ${n} تلاميذ؟`, `¿Formas de elegir 2 delegados entre ${n} alumnos?`),
        a: S(`C(${n} ; 2) = ${n * (n - 1) / 2}`), b: S(`${n} × ${n - 1} = ${n * (n - 1)}`), right: 'a',
        why: t(`L’ordre ne compte pas (le binôme {A ; B} est le même que {B ; A}) : on divise ${n * (n - 1)} par 2.`, `Order does not matter ({A; B} = {B; A}): divide ${n * (n - 1)} by 2.`, `الترتيب لا يهم: نقسم ${n * (n - 1)} على 2.`, `El orden no importa: se divide ${n * (n - 1)} entre 2.`),
      });
    } },
    { build: rng => {
      const n = between(rng, 3, 6);
      return whoIsRight(rng, {
        context: t(`Combien de sous-ensembles a un ensemble à ${n} éléments ?`, `How many subsets does a set with ${n} elements have?`, `كم عدد أجزاء مجموعة ذات ${n} عناصر؟`, `¿Cuántos subconjuntos tiene un conjunto de ${n} elementos?`),
        a: S(`2${sup(n)} = ${2 ** n}`), b: S(`${n}² = ${n * n}`), right: n === 4 ? 'both' : 'a',
        why: t(`Pour chaque élément, deux choix (dedans ou dehors) : 2${sup(n)} sous-ensembles, vide et ensemble entier compris.`, `For each element, two choices (in or out): 2${sup(n)} subsets, including the empty set and the whole set.`, `لكل عنصر اختياران: 2${sup(n)} جزءًا.`, `Para cada elemento, dos opciones: 2${sup(n)} subconjuntos.`),
      });
    } },
  ],

  // ───────────── Équations différentielles ─────────────
  diffeq: [
    { build: rng => {
      const k = between(rng, 2, 5);
      return whoIsRight(rng, {
        context: t(`Solutions de y′ = ${k}y ?`, `Solutions of y′ = ${k}y?`, `حلول y′ = ${k}y؟`, `¿Soluciones de y′ = ${k}y?`),
        a: S(`y = C e${sup(k)}ˣ`), b: S(`y = ${k}x + C`), right: 'a',
        why: t(`Si y = C e^(${k}x), alors y′ = ${k}C e^(${k}x) = ${k}y. Avec y = ${k}x + C, y′ = ${k}, qui n’est pas ${k}y.`, `If y = C e^(${k}x), y′ = ${k}y. With y = ${k}x + C, y′ = ${k}, not ${k}y.`, `إذا y = C e^(${k}x) فإن y′ = ${k}y.`, `Si y = C e^(${k}x), y′ = ${k}y.`),
      });
    } },
    { build: rng => {
      const k = between(rng, 2, 9);
      return whoIsRight(rng, {
        context: t(`Solutions de y′ = ${k} ?`, `Solutions of y′ = ${k}?`, `حلول y′ = ${k}؟`, `¿Soluciones de y′ = ${k}?`),
        a: S(`y = ${k}x + C`), b: S(`y = ${k}`), right: 'a',
        why: t(`On cherche une fonction dont la dérivée vaut ${k} : y = ${k}x + C. La fonction constante ${k} a une dérivée nulle.`, `We want a function whose derivative is ${k}: y = ${k}x + C. The constant function ${k} has derivative 0.`, `دالة مشتقتها ${k}: y = ${k}x + C.`, `Una función de derivada ${k}: y = ${k}x + C.`),
      });
    } },
    { build: rng => {
      const a = between(rng, 2, 5), b = a * between(rng, 1, 4);
      return whoIsRight(rng, {
        context: t(`Solution constante de y′ = ${a}y − ${b} ?`, `Constant solution of y′ = ${a}y − ${b}?`, `الحل الثابت لـ y′ = ${a}y − ${b}؟`, `¿Solución constante de y′ = ${a}y − ${b}?`),
        a: S(`y = ${b / a}`), b: S(`y = −${b / a}`), right: 'a',
        why: t(`Une constante a une dérivée nulle : 0 = ${a}y − ${b}, donc y = ${b}/${a} = ${b / a}.`, `A constant has zero derivative: 0 = ${a}y − ${b}, so y = ${b / a}.`, `0 = ${a}y − ${b} إذن y = ${b / a}.`, `0 = ${a}y − ${b}, así y = ${b / a}.`),
      });
    } },
  ],

  // ───────────── Nombres complexes ─────────────
  complex: [
    { build: rng => whoIsRight(rng, {
      context: S('i² = ?'),
      a: S('−1'), b: S('1'), right: 'a',
      why: t('C’est la définition de i : un nombre dont le carré vaut −1. C’est pour cela qu’il n’est pas réel.', 'That is the definition of i: a number whose square is −1, which is why it is not real.', 'هذا تعريف i: عدد مربعه −1.', 'Es la definición de i: su cuadrado vale −1.'),
    }) },
    { build: rng => {
      const [a, b, m] = ([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10]] as const)[between(rng, 0, 3)]!;
      return whoIsRight(rng, {
        context: S(`|${a} + ${b}i| = ?`),
        a: S(`√(${a}² + ${b}²) = ${m}`), b: S(`${a} + ${b} = ${a + b}`), right: 'a',
        why: t('Le module est la distance à l’origine du point (a ; b) : √(a² + b²), par Pythagore.', 'The modulus is the distance from the origin to (a; b): √(a² + b²), by Pythagoras.', 'الطويلة هي المسافة إلى الأصل: √(a² + b²).', 'El módulo es la distancia al origen: √(a² + b²).'),
      });
    } },
    { build: rng => {
      const a = between(rng, 1, 9), b = between(rng, 1, 9);
      return whoIsRight(rng, {
        context: t(`Conjugué de ${a} + ${b}i ?`, `Conjugate of ${a} + ${b}i?`, `مرافق ${a} + ${b}i؟`, `¿Conjugado de ${a} + ${b}i?`),
        a: S(`${a} − ${b}i`), b: S(`−${a} + ${b}i`), right: 'a',
        why: t('Le conjugué change seulement le signe de la partie imaginaire : son point est le symétrique par rapport à l’axe des réels.', 'The conjugate only changes the sign of the imaginary part: its point is the reflection in the real axis.', 'المرافق يغيّر فقط إشارة الجزء التخيلي.', 'El conjugado solo cambia el signo de la parte imaginaria.'),
      });
    } },
  ],

  // ───────────── Statistiques à deux variables ─────────────
  twovar: [
    { build: rng => whoIsRight(rng, {
      context: t('Dans des villes, le nombre de glaces vendues et le nombre de coups de soleil sont fortement corrélés.', 'In towns, ice-cream sales and sunburns are strongly correlated.', 'في المدن، مبيعات المثلجات وحروق الشمس مرتبطة بقوة.', 'En ciudades, la venta de helados y las quemaduras solares están muy correlacionadas.'),
      a: t('Manger des glaces provoque des coups de soleil.', 'Eating ice cream causes sunburn.', 'أكل المثلجات يسبب حروق الشمس.', 'Comer helado provoca quemaduras.'),
      b: t('Les deux augmentent ensemble, sans doute à cause d’une troisième cause : le soleil.', 'Both rise together, probably because of a third cause: the sun.', 'يزدادان معًا بسبب عامل ثالث: الشمس.', 'Ambos suben juntos, por una tercera causa: el sol.'), right: 'b',
      why: t('Une corrélation n’est pas une causalité : deux grandeurs peuvent varier ensemble parce qu’elles dépendent d’un même facteur.', 'Correlation is not causation: two quantities can vary together because they depend on the same factor.', 'الارتباط ليس سببية.', 'Correlación no es causalidad.'),
    }) },
    { build: rng => whoIsRight(rng, {
      context: t('La droite d’ajustement par les moindres carrés passe toujours…', 'The least-squares regression line always goes through…', 'مستقيم التعديل بالمربعات الدنيا يمر دائمًا…', 'La recta de mínimos cuadrados siempre pasa…'),
      a: t('par le point moyen G(x̄ ; ȳ).', 'the mean point G(x̄; ȳ).', 'بالنقطة المتوسطة G(x̄ ؛ ȳ).', 'por el punto medio G(x̄; ȳ).'),
      b: t('par l’origine du repère.', 'the origin.', 'بأصل المعلم.', 'por el origen.'), right: 'a',
      why: t('La droite des moindres carrés passe par le point moyen du nuage ; elle ne passe par l’origine que par hasard.', 'The least-squares line goes through the mean point of the scatter plot; through the origin only by chance.', 'يمر بالنقطة المتوسطة للسحابة.', 'Pasa por el punto medio de la nube.'),
    }) },
    { build: rng => whoIsRight(rng, {
      context: t('Un ajustement fait sur les années 2015 à 2025 sert à prévoir l’année 2080.', 'A fit made on 2015–2025 is used to predict 2080.', 'تعديل على سنوات 2015 إلى 2025 لتوقع سنة 2080.', 'Un ajuste de 2015 a 2025 se usa para predecir 2080.'),
      a: t('C’est risqué : rien ne garantit que la tendance continue si loin des données.', 'Risky: nothing guarantees the trend lasts so far beyond the data.', 'مخاطرة: لا شيء يضمن استمرار الاتجاه.', 'Arriesgado: nada garantiza que la tendencia siga.'),
      b: t('C’est fiable : la droite est valable pour toutes les années.', 'Reliable: the line works for every year.', 'موثوق: المستقيم صالح لكل السنوات.', 'Fiable: la recta vale para todos los años.'), right: 'a',
      why: t('Un ajustement décrit les données observées ; l’extrapolation loin de ces données est une hypothèse, pas une certitude.', 'A fit describes the observed data; extrapolating far beyond is an assumption, not a certainty.', 'الاستقراء بعيدًا عن المعطيات فرضية.', 'Extrapolar lejos de los datos es una hipótesis.'),
    }) },
  ],

  // ───────────── Arithmétique, congruences ─────────────
  congru: [
    { build: rng => {
      const n = between(rng, 3, 9), q = between(rng, 2, 9), r = between(rng, 1, n - 1), a = n * q + r, w = r + 1 < n ? r + 1 : r - 1;
      return whoIsRight(rng, {
        context: t(`${a} modulo ${n} ?`, `${a} modulo ${n}?`, `${a} بترديد ${n}؟`, `${a} módulo ${n}?`),
        a: S(`${a} ≡ ${r} [${n}]`), b: S(`${a} ≡ ${w} [${n}]`), right: 'a',
        why: t(`${a} = ${n} × ${q} + ${r} : le reste de la division par ${n} est ${r}.`, `${a} = ${n} × ${q} + ${r}: the remainder on division by ${n} is ${r}.`, `${a} = ${n} × ${q} + ${r}: الباقي ${r}.`, `${a} = ${n} × ${q} + ${r}: el resto es ${r}.`),
      });
    } },
    { build: rng => whoIsRight(rng, {
      context: t('a ≡ b [n]. A-t-on a² ≡ b² [n] ?', 'a ≡ b [n]. Is a² ≡ b² [n]?', 'a ≡ b [n]. هل a² ≡ b² [n]؟', 'a ≡ b [n]. ¿Es a² ≡ b² [n]?'),
      a: t('Oui, les congruences sont compatibles avec la multiplication.', 'Yes, congruences are compatible with multiplication.', 'نعم، الموافقة متلائمة مع الضرب.', 'Sí, las congruencias son compatibles con el producto.'),
      b: t('Pas forcément, il faut vérifier au cas par cas.', 'Not necessarily, it must be checked case by case.', 'ليس بالضرورة.', 'No necesariamente.'), right: 'a',
      why: t('Si a ≡ b et c ≡ d [n], alors ac ≡ bd [n]. Avec c = a et d = b : a² ≡ b² [n].', 'If a ≡ b and c ≡ d [n], then ac ≡ bd [n]. With c = a, d = b: a² ≡ b² [n].', 'إذا a ≡ b و c ≡ d فإن ac ≡ bd.', 'Si a ≡ b y c ≡ d, entonces ac ≡ bd.'),
    }) },
    { build: rng => {
      const [a, b] = ([[8, 9], [4, 15], [14, 25], [9, 16], [21, 22]] as const)[between(rng, 0, 4)]!;
      return whoIsRight(rng, {
        context: t(`${a} et ${b} sont premiers entre eux.`, `${a} and ${b} are coprime.`, `${a} و ${b} أوليان فيما بينهما.`, `${a} y ${b} son primos entre sí.`),
        a: t(`Cela veut dire que PGCD(${a} ; ${b}) = 1.`, `It means that gcd(${a}; ${b}) = 1.`, `يعني PGCD(${a} ؛ ${b}) = 1.`, `Significa que mcd(${a}; ${b}) = 1.`),
        b: t(`Cela veut dire que ${a} et ${b} sont des nombres premiers.`, `It means that ${a} and ${b} are prime numbers.`, `يعني أن ${a} و ${b} عددان أوليان.`, `Significa que ${a} y ${b} son primos.`), right: 'a',
        why: t(`Premiers entre eux : leur seul diviseur commun positif est 1. ${a} et ${b} ne sont pas premiers eux-mêmes.`, `Coprime: their only common positive divisor is 1. ${a} and ${b} are not prime themselves.`, `قاسمهما المشترك الوحيد 1.`, `Su único divisor común es 1.`),
      });
    } },
  ],

  // ───────────── Structures algébriques ─────────────
  structures: [
    { build: rng => whoIsRight(rng, {
      context: t('L’élément neutre de (ℤ, +) ?', 'The identity element of (ℤ, +)?', 'العنصر المحايد في (ℤ، +)؟', '¿El elemento neutro de (ℤ, +)?'),
      a: S('0'), b: S('1'), right: 'a',
      why: t('Pour tout entier a, a + 0 = 0 + a = a. 1 est le neutre de la multiplication.', 'For any integer a, a + 0 = 0 + a = a. 1 is the identity for multiplication.', 'a + 0 = a. أما 1 فهو محايد الضرب.', 'a + 0 = a. 1 es el neutro del producto.'),
    }) },
    { build: rng => whoIsRight(rng, {
      context: t('Pourquoi (ℕ, +) n’est-il pas un groupe ?', 'Why is (ℕ, +) not a group?', 'لماذا (ℕ، +) ليست زمرة؟', '¿Por qué (ℕ, +) no es un grupo?'),
      a: t('Il manque les symétriques : 3 n’a pas d’opposé dans ℕ.', 'Inverses are missing: 3 has no opposite in ℕ.', 'تنقص المماثلات: 3 ليس له مقابل في ℕ.', 'Faltan los simétricos: 3 no tiene opuesto en ℕ.'),
      b: t('L’addition n’y est pas associative.', 'Addition is not associative there.', 'الجمع ليس تجميعيًا فيها.', 'La suma no es asociativa.'), right: 'a',
      why: t('L’addition est associative et 0 est neutre, mais −3 ∉ ℕ : il n’existe pas de n ∈ ℕ tel que 3 + n = 0.', 'Addition is associative and 0 is neutral, but −3 ∉ ℕ: no n in ℕ gives 3 + n = 0.', '−3 ∉ ℕ.', '−3 ∉ ℕ.'),
    }) },
    { build: rng => whoIsRight(rng, {
      context: t('Dans un groupe, l’élément neutre…', 'In a group, the identity element…', 'في زمرة، العنصر المحايد…', 'En un grupo, el elemento neutro…'),
      a: t('est unique.', 'is unique.', 'وحيد.', 'es único.'),
      b: t('peut ne pas être unique.', 'may not be unique.', 'قد لا يكون وحيدًا.', 'puede no ser único.'), right: 'a',
      why: t('Si e et e′ sont neutres, e = e ∗ e′ = e′ : ils sont égaux.', 'If e and e′ are both identities, e = e ∗ e′ = e′: they are equal.', 'إذا كان e و e′ محايدين فإن e = e ∗ e′ = e′.', 'Si e y e′ son neutros, e = e ∗ e′ = e′.'),
    }) },
  ],
};

const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
/** Indice en caractères abaissés. */
function sub(n: number) { return String(n).split('').map(c => SUB[c] ?? c).join(''); }
