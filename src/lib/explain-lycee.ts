// Niveau « Expliquer » — 3e et 2nde (et 3e année du collège, tronc commun au Maroc).
import { fmt, t } from './skill-kit';
import type { FigureKind } from './figures';
import { between, findError, justify, same, whoIsRight, type ExplainTemplate } from './explain-kit';

const S = same;
const V = (ab: string) => `⟦${ab}⟧`;

export const EXPLAIN_LYCEE: Partial<Record<FigureKind, ExplainTemplate[]>> = {
  // ───────────── Trigonométrie ─────────────
  trigo: [
    { build: rng => whoIsRight(rng, {
      context: t('ABC est rectangle en A. Que vaut cos B ?', 'ABC is right-angled at A. What is cos B?', 'ABC قائم في A. كم يساوي cos B؟', 'ABC es rectángulo en A. ¿Cuánto vale cos B?'),
      a: S('cos B = AB / BC'), b: S('cos B = AC / BC'), right: 'a',
      why: t('cos = côté adjacent / hypoténuse. Le côté adjacent à B est [AB] (il touche B et n’est pas l’hypoténuse) ; [AC] est le côté opposé, qui sert pour le sinus.', 'cos = adjacent / hypotenuse. The side adjacent to B is [AB]; [AC] is the opposite side, used for the sine.', 'cos = المجاور / الوتر. الضلع المجاور لـ B هو [AB]؛ أما [AC] فهو المقابل ويُستعمل للجيب.', 'cos = cateto contiguo / hipotenusa. El contiguo a B es [AB]; [AC] es el opuesto, para el seno.'),
    }) },
    { build: rng => whoIsRight(rng, {
      context: t('Dans un triangle rectangle, pour un angle aigu x…', 'In a right triangle, for an acute angle x…', 'في مثلث قائم، من أجل زاوية حادة x…', 'En un triángulo rectángulo, para un ángulo agudo x…'),
      a: t('cos x peut valoir 1,3 si le triangle est grand.', 'cos x can be 1.3 if the triangle is big.', 'قد يساوي cos x العدد 1,3 إذا كان المثلث كبيرًا.', 'cos x puede valer 1,3 si el triángulo es grande.'),
      b: t('cos x est toujours compris entre 0 et 1.', 'cos x is always between 0 and 1.', 'cos x دائمًا بين 0 و 1.', 'cos x siempre está entre 0 y 1.'), right: 'b',
      why: t('cos x = adjacent / hypoténuse, et l’hypoténuse est le plus grand côté : le quotient est inférieur à 1, quelle que soit la taille du triangle.', 'cos x = adjacent / hypotenuse, and the hypotenuse is the longest side: the ratio is below 1 whatever the size of the triangle.', 'الوتر أطول ضلع، فالنسبة أصغر من 1 مهما كان حجم المثلث.', 'La hipotenusa es el lado mayor: el cociente es menor que 1, sea cual sea el tamaño.'),
    }) },
    { build: rng => {
      const h = between(rng, 4, 9) * 2, wrong = between(rng, 0, 1);
      return findError({
        intro: t(`ABC rectangle en A, BC = ${h} cm, angle B = 60°. On cherche AB.`, `ABC right-angled at A, BC = ${h} cm, angle B = 60°. Find AB.`, `ABC قائم في A، BC = ${h} سم، الزاوية B = 60°. نبحث عن AB.`, `ABC rectángulo en A, BC = ${h} cm, ángulo B = 60°. Buscamos AB.`),
        lines: [S('cos B = AB / BC'), S(wrong === 0 ? 'AB = BC / cos B' : 'AB = BC × cos B'), S(`AB = ${wrong === 0 ? `${h} / 0,5 = ${h * 2}` : `${h} × 0,5 = ${h / 2}`} cm`)],
        wrong: wrong === 0 ? 1 : -1,
        why: t(`De cos B = AB / BC on tire AB = BC × cos B = ${h} × 0,5 = ${h / 2} cm. Un côté de l’angle droit est plus court que l’hypoténuse.`, `From cos B = AB / BC, AB = BC × cos B = ${h} × 0.5 = ${h / 2} cm. A leg is shorter than the hypotenuse.`, `AB = BC × cos B = ${h / 2} سم. ضلع الزاوية القائمة أقصر من الوتر.`, `AB = BC × cos B = ${h / 2} cm. Un cateto es más corto que la hipotenusa.`),
      });
    } },
  ],

  // ───────────── Angles inscrits ─────────────
  inscribed: [
    { build: rng => {
      const x = between(rng, 2, 8) * 10;
      return whoIsRight(rng, {
        context: t(`Un angle inscrit mesure ${x}°. L’angle au centre qui intercepte le même arc ?`, `An inscribed angle measures ${x}°. The central angle on the same arc?`, `زاوية محيطية قياسها ${x}°. الزاوية المركزية التي تحصر نفس القوس؟`, `Un ángulo inscrito mide ${x}°. ¿El ángulo central del mismo arco?`),
        a: S(`${2 * x}°`), b: S(`${x}°`), right: 'a',
        why: t('L’angle au centre mesure le double de l’angle inscrit qui intercepte le même arc.', 'The central angle is twice the inscribed angle on the same arc.', 'الزاوية المركزية ضعف الزاوية المحيطية التي تحصر نفس القوس.', 'El ángulo central mide el doble del inscrito que abarca el mismo arco.'),
      });
    } },
    { build: rng => whoIsRight(rng, {
      context: t('Deux angles inscrits interceptent le même arc.', 'Two inscribed angles intercept the same arc.', 'زاويتان محيطيتان تحصران نفس القوس.', 'Dos ángulos inscritos abarcan el mismo arco.'),
      a: t('Ils ont la même mesure.', 'They have the same measure.', 'لهما نفس القياس.', 'Tienen la misma medida.'),
      b: t('Le plus éloigné de l’arc est le plus petit.', 'The one further from the arc is smaller.', 'الأبعد عن القوس أصغر.', 'El más alejado del arco es menor.'), right: 'a',
      why: t('Chacun mesure la moitié de l’angle au centre correspondant : ils sont donc égaux, où que soit le sommet sur le cercle (du même côté de la corde).', 'Each is half of the same central angle, so they are equal wherever the vertex is on the circle (same side of the chord).', 'كل منهما نصف نفس الزاوية المركزية فهما متساويتان.', 'Cada uno es la mitad del mismo ángulo central: son iguales.'),
    }) },
    { build: rng => justify(rng, {
      claim: t('[AB] est un diamètre du cercle et M est sur le cercle : le triangle AMB est rectangle en M.', '[AB] is a diameter and M is on the circle: triangle AMB is right-angled at M.', '[AB] قطر للدائرة و M عليها: المثلث AMB قائم في M.', '[AB] es un diámetro y M está en la circunferencia: AMB es rectángulo en M.'),
      right: t('L’angle inscrit AMB intercepte un demi-cercle : il mesure la moitié de 180°, soit 90°.', 'The inscribed angle AMB intercepts a semicircle: it is half of 180°, i.e. 90°.', 'الزاوية المحيطية AMB تحصر نصف دائرة: قياسها نصف 180° أي 90°.', 'El ángulo AMB abarca una semicircunferencia: mide la mitad de 180°, 90°.'),
      wrong: [t('MA = MB.', 'MA = MB.', 'MA = MB.', 'MA = MB.'), t('Le triangle a l’air rectangle.', 'The triangle looks right-angled.', 'يبدو المثلث قائمًا.', 'El triángulo parece rectángulo.'), t('M est le milieu de l’arc.', 'M is the midpoint of the arc.', 'M منتصف القوس.', 'M es el punto medio del arco.')],
      why: t('C’est vrai pour tout point M du cercle (autre que A et B), pas seulement au milieu de l’arc.', 'It is true for any point M on the circle (other than A and B), not only at the middle of the arc.', 'هذا صحيح لكل نقطة M من الدائرة (غير A و B).', 'Es cierto para todo punto M de la circunferencia (salvo A y B).'),
    }) },
  ],

  // ───────────── Vecteurs ─────────────
  vectors: [
    { build: rng => whoIsRight(rng, {
      context: t(`Quatre points non alignés vérifient ${V('AB')} = ${V('DC')}.`, `Four non-collinear points satisfy ${V('AB')} = ${V('DC')}.`, `أربع نقط غير مستقيمية تحقق ${V('AB')} = ${V('DC')}.`, `Cuatro puntos no alineados cumplen ${V('AB')} = ${V('DC')}.`),
      a: t('ABCD est un parallélogramme.', 'ABCD is a parallelogram.', 'ABCD متوازي أضلاع.', 'ABCD es un paralelogramo.'),
      b: t('ABDC est un parallélogramme.', 'ABDC is a parallelogram.', 'ABDC متوازي أضلاع.', 'ABDC es un paralelogramo.'), right: 'a',
      why: t(`${V('AB')} = ${V('DC')} équivaut à « ABCD est un parallélogramme » (attention à l’ordre des lettres : A→B, puis D→C).`, `${V('AB')} = ${V('DC')} means ABCD is a parallelogram (mind the letter order).`, `${V('AB')} = ${V('DC')} يكافئ « ABCD متوازي أضلاع ».`, `${V('AB')} = ${V('DC')} equivale a «ABCD es un paralelogramo».`),
    }) },
    { build: rng => whoIsRight(rng, {
      context: S(`${V('AB')} + ${V('BC')} = ?`),
      a: S(V('AC')), b: S(V('CA')), right: 'a',
      why: t(`Relation de Chasles : on va de A à B, puis de B à C, donc de A à C. ${V('CA')} est le vecteur opposé.`, `Chasles’ relation: from A to B, then B to C, so from A to C. ${V('CA')} is the opposite vector.`, `علاقة شال: من A إلى B ثم من B إلى C، أي من A إلى C.`, `Relación de Chasles: de A a B y de B a C, o sea de A a C.`),
    }) },
    { build: rng => whoIsRight(rng, {
      a: t(`${V('AB')} = ${V('BA')}, car ils ont la même longueur.`, `${V('AB')} = ${V('BA')}, because they have the same length.`, `${V('AB')} = ${V('BA')} لأن لهما نفس الطول.`, `${V('AB')} = ${V('BA')}, porque tienen la misma longitud.`),
      b: t(`${V('BA')} = −${V('AB')} : même direction, même longueur, sens contraire.`, `${V('BA')} = −${V('AB')}: same direction and length, opposite way.`, `${V('BA')} = −${V('AB')}: نفس الاتجاه والطول، منحى معاكس.`, `${V('BA')} = −${V('AB')}: misma dirección y longitud, sentido contrario.`), right: 'b',
      why: t('Deux vecteurs sont égaux s’ils ont même direction, même sens et même longueur. Le sens compte.', 'Two vectors are equal if they have the same direction, sense and length. The sense matters.', 'يتساوى متجهان إذا كان لهما نفس الاتجاه والمنحى والطول.', 'Dos vectores son iguales si tienen igual dirección, sentido y longitud.'),
    }) },
  ],

  // ───────────── Fonctions affines ─────────────
  affine: [
    { build: rng => {
      const a = between(rng, 2, 6), b0 = between(rng, 1, 8), b = b0 >= a ? b0 + 1 : b0;
      return whoIsRight(rng, {
        context: S(`f(x) = ${a}x + ${b}`),
        a: t(`Le coefficient directeur est ${a}.`, `The slope is ${a}.`, `المعامل الموجه هو ${a}.`, `La pendiente es ${a}.`),
        b: t(`Le coefficient directeur est ${b}.`, `The slope is ${b}.`, `المعامل الموجه هو ${b}.`, `La pendiente es ${b}.`), right: 'a',
        why: t(`Dans f(x) = ax + b, a (le nombre devant x) est le coefficient directeur ; b = ${b} est l’ordonnée à l’origine, f(0).`, `In f(x) = ax + b, a (in front of x) is the slope; b = ${b} is the y-intercept, f(0).`, `في f(x) = ax + b، a هو المعامل الموجه و b = ${b} هو الأرتوب عند الأصل.`, `En f(x) = ax + b, a es la pendiente; b = ${b} es la ordenada en el origen.`),
      });
    } },
    { build: rng => {
      const m = between(rng, 2, 5), p = between(rng, 1, 9);
      return whoIsRight(rng, {
        context: S(`f(x) = −${m}x + ${p}`),
        a: t('f est croissante, car +' + p + ' est positif.', `f is increasing, because +${p} is positive.`, `f تزايدية لأن +${p} موجب.`, `f es creciente, porque +${p} es positivo.`),
        b: t('f est décroissante.', 'f is decreasing.', 'f تناقصية.', 'f es decreciente.'), right: 'b',
        why: t(`Le sens de variation dépend du coefficient directeur −${m}, négatif : f est décroissante. L’ordonnée à l’origine n’y change rien.`, `The direction depends on the slope −${m}, which is negative: f is decreasing. The intercept does not matter.`, `منحى التغير يتعلق بالمعامل الموجه −${m} السالب: f تناقصية.`, `La monotonía depende de la pendiente −${m}, negativa: f es decreciente.`),
      });
    } },
    { build: rng => {
      const x1 = between(rng, 0, 3), x2 = x1 + between(rng, 1, 4), a = between(rng, 2, 5), b = between(rng, 0, 6), y1 = a * x1 + b, y2 = a * x2 + b, wrong = between(rng, 0, 1);
      return findError({
        intro: t(`La droite passe par A(${x1} ; ${y1}) et B(${x2} ; ${y2}). Coefficient directeur ?`, `The line goes through A(${x1}; ${y1}) and B(${x2}; ${y2}). Slope?`, `المستقيم يمر من A(${x1} ؛ ${y1}) و B(${x2} ؛ ${y2}). المعامل الموجه؟`, `La recta pasa por A(${x1}; ${y1}) y B(${x2}; ${y2}). ¿Pendiente?`),
        lines: [S(wrong === 0 ? `a = (${x2} − ${x1}) / (${y2} − ${y1})` : `a = (${y2} − ${y1}) / (${x2} − ${x1})`), S(wrong === 0 ? `a = ${x2 - x1} / ${y2 - y1} = ${fmt((x2 - x1) / (y2 - y1))}` : `a = ${y2 - y1} / ${x2 - x1} = ${a}`)],
        wrong: wrong === 0 ? 0 : -1,
        why: t(`a = (y_B − y_A) / (x_B − x_A) : la variation verticale divisée par la variation horizontale. Ici a = ${a}.`, `a = (y_B − y_A) / (x_B − x_A): vertical change over horizontal change. Here a = ${a}.`, `a = (y_B − y_A) / (x_B − x_A). هنا a = ${a}.`, `a = (y_B − y_A) / (x_B − x_A). Aquí a = ${a}.`),
      });
    } },
  ],

  // ───────────── Racines carrées ─────────────
  roots: [
    { build: rng => {
      const [p, q, r] = ([[9, 16, 5], [36, 64, 10], [25, 144, 13], [64, 36, 10]] as const)[between(rng, 0, 3)]!;
      return whoIsRight(rng, {
        context: S(`√(${p} + ${q}) = ?`),
        a: S(`√${p} + √${q} = ${Math.sqrt(p) + Math.sqrt(q)}`), b: S(`√${p + q} = ${r}`), right: 'b',
        why: t(`On calcule d’abord sous la racine : ${p} + ${q} = ${p + q}, et √${p + q} = ${r}. La racine d’une somme n’est pas la somme des racines.`, `First compute under the root: ${p} + ${q} = ${p + q}, and √${p + q} = ${r}. The root of a sum is not the sum of the roots.`, `نحسب أولًا تحت الجذر: ${p + q}، و √${p + q} = ${r}. جذر المجموع ليس مجموع الجذور.`, `Primero bajo la raíz: ${p + q}, y √${p + q} = ${r}. La raíz de una suma no es la suma de raíces.`),
      });
    } },
    { build: rng => {
      const k = between(rng, 2, 5), m = [2, 3, 5][between(rng, 0, 2)]!, n = k * k * m;
      return whoIsRight(rng, {
        context: t(`Simplifier √${n}.`, `Simplify √${n}.`, `بسّط √${n}.`, `Simplifica √${n}.`),
        a: S(`√${n} = ${k}√${m}`), b: S(`√${n} = ${k * k}√${m}`), right: 'a',
        why: t(`√${n} = √(${k * k} × ${m}) = √${k * k} × √${m} = ${k}√${m}.`, `√${n} = √(${k * k} × ${m}) = √${k * k} × √${m} = ${k}√${m}.`, `√${n} = √${k * k} × √${m} = ${k}√${m}.`, `√${n} = √${k * k} × √${m} = ${k}√${m}.`),
      });
    } },
    { build: rng => {
      const x = between(rng, 2, 9);
      return whoIsRight(rng, {
        context: S(`√((−${x})²) = ?`),
        a: S(`−${x}`), b: S(`${x}`), right: 'b',
        why: t(`(−${x})² = ${x * x} et √${x * x} = ${x} : une racine carrée est toujours positive. En général √(a²) = |a|.`, `(−${x})² = ${x * x} and √${x * x} = ${x}: a square root is never negative. In general √(a²) = |a|.`, `(−${x})² = ${x * x} و √${x * x} = ${x}: الجذر المربع موجب دائمًا.`, `(−${x})² = ${x * x} y √${x * x} = ${x}: una raíz cuadrada nunca es negativa.`),
      });
    } },
  ],

  // ───────────── Identités remarquables ─────────────
  identities: [
    { build: rng => {
      const k = between(rng, 2, 9);
      return whoIsRight(rng, {
        context: S(`(x + ${k})² = ?`),
        a: S(`x² + ${k * k}`), b: S(`x² + ${2 * k}x + ${k * k}`), right: 'b',
        why: t(`(a + b)² = a² + 2ab + b² : il ne faut pas oublier le double produit 2 × x × ${k} = ${2 * k}x. Vérifie avec x = 1 : (1 + ${k})² = ${(1 + k) ** 2}, et 1 + ${k * k} = ${1 + k * k}.`, `(a + b)² = a² + 2ab + b²: don’t forget the cross term 2 × x × ${k} = ${2 * k}x. Check with x = 1: (1 + ${k})² = ${(1 + k) ** 2}, but 1 + ${k * k} = ${1 + k * k}.`, `(a + b)² = a² + 2ab + b²: لا ننسى الجداء المضاعف ${2 * k}x.`, `(a + b)² = a² + 2ab + b²: no olvides el doble producto ${2 * k}x.`),
      });
    } },
    { build: rng => {
      const k = between(rng, 2, 9), wrong = between(rng, 0, 2);
      return findError({
        intro: t(`On développe (x − ${k})².`, `We expand (x − ${k})².`, `ننشر (x − ${k})².`, `Desarrollamos (x − ${k})².`),
        lines: [S(`(x − ${k})² = x² − 2 × x × ${k} + ${k}²`), S(`= x² − ${2 * k}x ${wrong === 1 ? '−' : '+'} ${k * k}`)],
        wrong: wrong === 1 ? 1 : -1,
        why: t(`(a − b)² = a² − 2ab + b² : le carré ${k}² = ${k * k} est positif, seul le double produit est soustrait.`, `(a − b)² = a² − 2ab + b²: the square ${k}² = ${k * k} is positive; only the cross term is subtracted.`, `(a − b)² = a² − 2ab + b²: المربع ${k * k} موجب.`, `(a − b)² = a² − 2ab + b²: el cuadrado ${k * k} es positivo.`),
      });
    } },
    { build: rng => {
      const k = between(rng, 2, 9);
      return whoIsRight(rng, {
        context: t(`Factoriser x² − ${k * k}.`, `Factorise x² − ${k * k}.`, `عمّل x² − ${k * k}.`, `Factoriza x² − ${k * k}.`),
        a: S(`(x − ${k})(x + ${k})`), b: S(`(x − ${k})²`), right: 'a',
        why: t(`a² − b² = (a − b)(a + b). Alors que (x − ${k})² = x² − ${2 * k}x + ${k * k}.`, `a² − b² = (a − b)(a + b). Whereas (x − ${k})² = x² − ${2 * k}x + ${k * k}.`, `a² − b² = (a − b)(a + b).`, `a² − b² = (a − b)(a + b).`),
      });
    } },
  ],

  // ───────────── Inéquations ─────────────
  inequalities: [
    { build: rng => {
      const a = between(rng, 2, 5), x = between(rng, 1, 6);
      return whoIsRight(rng, {
        context: t(`On résout −${a}x < ${a * x}.`, `We solve −${a}x < ${a * x}.`, `نحل −${a}x < ${a * x}.`, `Resolvemos −${a}x < ${a * x}.`),
        a: S(`x < −${x}`), b: S(`x > −${x}`), right: 'b',
        why: t(`On divise par −${a}, un nombre négatif : le sens de l’inégalité change. Vérifie avec x = 0 : −${a} × 0 = 0 < ${a * x}, et 0 > −${x}.`, `Dividing by −${a}, a negative number, reverses the inequality. Check with x = 0: 0 < ${a * x}, and 0 > −${x}.`, `القسمة على عدد سالب تعكس منحى المتراجحة. تحقق بـ x = 0.`, `Al dividir entre un negativo se invierte la desigualdad. Comprueba con x = 0.`),
      });
    } },
    { build: rng => {
      const a = between(rng, 1, 9), b = between(rng, 1, 9);
      return justify(rng, {
        claim: t(`Si x > ${a}, alors x + ${b} > ${a + b}.`, `If x > ${a}, then x + ${b} > ${a + b}.`, `إذا كان x > ${a} فإن x + ${b} > ${a + b}.`, `Si x > ${a}, entonces x + ${b} > ${a + b}.`),
        right: t('On peut ajouter un même nombre aux deux membres sans changer le sens de l’inégalité.', 'Adding the same number to both sides keeps the inequality’s direction.', 'إضافة نفس العدد إلى الطرفين لا تغيّر منحى المتراجحة.', 'Sumar el mismo número a ambos lados conserva la desigualdad.'),
        wrong: [t(`${a + b} est plus grand que ${a}.`, `${a + b} is greater than ${a}.`, `${a + b} أكبر من ${a}.`, `${a + b} es mayor que ${a}.`), t('x est positif.', 'x is positive.', 'x موجب.', 'x es positivo.'), t('On multiplie par un nombre positif.', 'We multiply by a positive number.', 'نضرب في عدد موجب.', 'Se multiplica por un positivo.')],
        why: t('Ajouter ou soustraire ne change jamais le sens ; seule la multiplication (ou division) par un nombre négatif l’inverse.', 'Adding or subtracting never reverses it; only multiplying (or dividing) by a negative number does.', 'الجمع والطرح لا يغيّران المنحى؛ فقط الضرب في عدد سالب يعكسه.', 'Sumar o restar nunca la invierte; solo multiplicar por un negativo.'),
      });
    } },
    { build: rng => {
      const a = between(rng, 2, 5), x = between(rng, 1, 6), b = between(rng, 1, 9), c = a * x - b, wrong = between(rng, 0, 1);
      return findError({
        intro: t(`On résout ${a}x − ${b} ≥ ${c}.`, `We solve ${a}x − ${b} ≥ ${c}.`, `نحل ${a}x − ${b} ≥ ${c}.`, `Resolvemos ${a}x − ${b} ≥ ${c}.`),
        lines: [S(`${a}x ≥ ${c} + ${b}`), S(`${a}x ≥ ${a * x}`), S(`x ${wrong === 0 ? '≤' : '≥'} ${x}`)],
        wrong: wrong === 0 ? 2 : -1,
        why: t(`On divise par ${a}, positif : le sens ne change pas, x ≥ ${x}.`, `Divide by ${a}, positive: the direction stays, x ≥ ${x}.`, `نقسم على ${a} الموجب: لا يتغير المنحى، x ≥ ${x}.`, `Se divide entre ${a}, positivo: x ≥ ${x}.`),
      });
    } },
  ],

  // ───────────── Solides ─────────────
  solids: [
    { build: rng => {
      const r = between(rng, 2, 6), h = between(rng, 3, 10);
      return whoIsRight(rng, {
        context: t(`Volume d’un cylindre de rayon ${r} cm et de hauteur ${h} cm ?`, `Volume of a cylinder with radius ${r} cm and height ${h} cm?`, `حجم أسطوانة شعاعها ${r} سم وارتفاعها ${h} سم؟`, `¿Volumen de un cilindro de radio ${r} cm y altura ${h} cm?`),
        a: S(`π × ${r}² × ${h} = ${r * r * h}π cm³`), b: S(`2 × π × ${r} × ${h} = ${2 * r * h}π cm³`), right: 'a',
        why: t('Volume = aire de la base × hauteur = π r² h. 2πrh est l’aire latérale (en cm², pas en cm³).', 'Volume = base area × height = π r² h. 2πrh is the lateral area (cm², not cm³).', 'الحجم = مساحة القاعدة × الارتفاع = π r² h. أما 2πrh فهي المساحة الجانبية.', 'Volumen = área de la base × altura = π r² h. 2πrh es el área lateral.'),
      });
    } },
    { build: rng => {
      const k = between(rng, 2, 3);
      return whoIsRight(rng, {
        context: t(`On agrandit un solide en multipliant toutes ses longueurs par ${k}.`, `A solid is enlarged by multiplying all lengths by ${k}.`, `نكبّر مجسمًا بضرب كل أطواله في ${k}.`, `Se amplía un sólido multiplicando sus longitudes por ${k}.`),
        a: t(`Son volume est multiplié par ${k}.`, `Its volume is multiplied by ${k}.`, `حجمه يُضرب في ${k}.`, `Su volumen se multiplica por ${k}.`),
        b: t(`Son volume est multiplié par ${k}³ = ${k ** 3}.`, `Its volume is multiplied by ${k}³ = ${k ** 3}.`, `حجمه يُضرب في ${k}³ = ${k ** 3}.`, `Su volumen se multiplica por ${k}³ = ${k ** 3}.`), right: 'b',
        why: t(`Les longueurs sont × ${k}, les aires × ${k}², les volumes × ${k}³.`, `Lengths × ${k}, areas × ${k}², volumes × ${k}³.`, `الأطوال × ${k}، المساحات × ${k}²، الأحجام × ${k}³.`, `Longitudes × ${k}, áreas × ${k}², volúmenes × ${k}³.`),
      });
    } },
    { build: rng => whoIsRight(rng, {
      context: t('Un cône et un cylindre ont la même base et la même hauteur.', 'A cone and a cylinder have the same base and height.', 'مخروط وأسطوانة لهما نفس القاعدة والارتفاع.', 'Un cono y un cilindro tienen igual base y altura.'),
      a: t('Le volume du cône est le tiers de celui du cylindre.', 'The cone’s volume is a third of the cylinder’s.', 'حجم المخروط ثلث حجم الأسطوانة.', 'El volumen del cono es un tercio del cilindro.'),
      b: t('Le volume du cône est la moitié de celui du cylindre.', 'The cone’s volume is half of the cylinder’s.', 'حجم المخروط نصف حجم الأسطوانة.', 'El volumen del cono es la mitad del cilindro.'), right: 'a',
      why: t('V(cône) = (1/3) × aire de la base × hauteur. Il faut trois cônes pleins d’eau pour remplir le cylindre.', 'V(cone) = (1/3) × base area × height. Three cones of water fill the cylinder.', 'حجم المخروط = (1/3) × مساحة القاعدة × الارتفاع.', 'V(cono) = (1/3) × área de la base × altura.'),
    }) },
  ],

  // ───────────── Systèmes ─────────────
  systems: [
    { build: rng => {
      const x = between(rng, 1, 5), y = between(rng, 1, 5), s = x + y, d = 2 * x - y;
      return justify(rng, {
        claim: t(`(${x} ; ${y}) est solution du système x + y = ${s} et 2x − y = ${d}.`, `(${x}; ${y}) solves the system x + y = ${s} and 2x − y = ${d}.`, `(${x} ؛ ${y}) حل للنظمة x + y = ${s} و 2x − y = ${d}.`, `(${x}; ${y}) es solución de x + y = ${s} y 2x − y = ${d}.`),
        right: t(`Le couple vérifie les deux équations : ${x} + ${y} = ${s} et 2 × ${x} − ${y} = ${d}.`, `The pair satisfies both equations: ${x} + ${y} = ${s} and 2 × ${x} − ${y} = ${d}.`, `الزوج يحقق المعادلتين معًا.`, `El par cumple las dos ecuaciones.`),
        wrong: [t(`Il vérifie la première équation : ${x} + ${y} = ${s}.`, `It satisfies the first equation: ${x} + ${y} = ${s}.`, `يحقق المعادلة الأولى.`, `Cumple la primera ecuación.`), t('x et y sont positifs.', 'x and y are positive.', 'x و y موجبان.', 'x e y son positivos.'), t('x et y sont des entiers.', 'x and y are whole numbers.', 'x و y عددان صحيحان.', 'x e y son enteros.')],
        why: t('Une solution d’un système doit vérifier toutes les équations à la fois ; une seule ne suffit pas.', 'A solution of a system must satisfy all the equations at once; one is not enough.', 'حل النظمة يجب أن يحقق كل المعادلات معًا.', 'Una solución debe cumplir todas las ecuaciones a la vez.'),
      });
    } },
    { build: rng => {
      const x = between(rng, 2, 9), y = between(rng, 1, x - 1), s = x + y, d = x - y, wrong = between(rng, 0, 1);
      return findError({
        intro: t(`On résout x + y = ${s} et x − y = ${d} en ajoutant les deux équations.`, `We solve x + y = ${s} and x − y = ${d} by adding the equations.`, `نحل x + y = ${s} و x − y = ${d} بجمع المعادلتين.`, `Resolvemos x + y = ${s} y x − y = ${d} sumando las ecuaciones.`),
        lines: [S(`2x = ${wrong === 0 ? s - d : s + d}`), S(`x = ${wrong === 0 ? (s - d) / 2 : x}`), S(`y = ${s} − ${wrong === 0 ? (s - d) / 2 : x} = ${wrong === 0 ? s - (s - d) / 2 : y}`)],
        wrong: wrong === 0 ? 0 : -1,
        why: t(`(x + y) + (x − y) = 2x, et ${s} + ${d} = ${s + d} : donc x = ${x} et y = ${y}.`, `(x + y) + (x − y) = 2x and ${s} + ${d} = ${s + d}: so x = ${x}, y = ${y}.`, `بالجمع: 2x = ${s + d} إذن x = ${x} و y = ${y}.`, `Al sumar: 2x = ${s + d}, x = ${x}, y = ${y}.`),
      });
    } },
    { build: rng => whoIsRight(rng, {
      context: t('Graphiquement, un système de deux équations de droites a une seule solution…', 'Graphically, a system of two line equations has exactly one solution…', 'بيانيًا، لنظمة معادلتي مستقيمين حل وحيد…', 'Gráficamente, un sistema de dos rectas tiene una única solución…'),
      a: t('quand les deux droites sont sécantes.', 'when the two lines intersect.', 'عندما يتقاطع المستقيمان.', 'cuando las rectas se cortan.'),
      b: t('quand les deux droites sont parallèles.', 'when the two lines are parallel.', 'عندما يتوازى المستقيمان.', 'cuando las rectas son paralelas.'), right: 'a',
      why: t('La solution est le point commun aux deux droites. Parallèles distinctes : aucun point commun ; confondues : une infinité.', 'The solution is the point common to both lines. Distinct parallel lines: none; identical: infinitely many.', 'الحل هو النقطة المشتركة. المتوازيان: لا حل؛ المنطبقان: ما لا نهاية.', 'La solución es el punto común. Paralelas: ninguno; coincidentes: infinitos.'),
    }) },
  ],

  // ───────────── Intervalles ─────────────
  intervals: [
    { build: rng => {
      const a = between(rng, -5, 3), b = a + between(rng, 2, 6);
      return whoIsRight(rng, {
        context: t(`${b} appartient-il à [${a} ; ${b}[ ?`, `Does ${b} belong to [${a}; ${b})?`, `هل ${b} ينتمي إلى [${a} ؛ ${b}[؟`, `¿Pertenece ${b} a [${a}; ${b}[?`),
        a: t(`Oui, c’est une borne de l’intervalle.`, 'Yes, it is an endpoint of the interval.', 'نعم، إنه طرف المجال.', 'Sí, es un extremo del intervalo.'),
        b: t(`Non : le crochet est tourné vers l’extérieur, ${b} est exclu.`, `No: the bracket is open, ${b} is excluded.`, `لا: المعقوف مفتوح، ${b} مستثنى.`, `No: el corchete es abierto, ${b} queda excluido.`), right: 'b',
        why: t(`[${a} ; ${b}[ contient les x tels que ${a} ≤ x < ${b} : ${a} est inclus, ${b} est exclu.`, `[${a}; ${b}) contains x with ${a} ≤ x < ${b}: ${a} is included, ${b} excluded.`, `المجال يضم x بحيث ${a} ≤ x < ${b}.`, `Contiene los x con ${a} ≤ x < ${b}.`),
      });
    } },
    { build: rng => {
      const a = between(rng, -3, 2), b = a + between(rng, 3, 6), c = a + between(rng, 1, b - a - 1), d = b + between(rng, 1, 4);
      return whoIsRight(rng, {
        context: S(`[${a} ; ${b}] ∩ [${c} ; ${d}] = ?`),
        a: S(`[${c} ; ${b}]`), b: S(`[${a} ; ${d}]`), right: 'a',
        why: t(`L’intersection ∩ contient les nombres qui sont dans les deux intervalles à la fois : de ${c} à ${b}. [${a} ; ${d}] est la réunion ∪.`, `The intersection ∩ holds the numbers in both intervals: from ${c} to ${b}. [${a}; ${d}] is the union ∪.`, `التقاطع ∩ يضم الأعداد المشتركة: من ${c} إلى ${b}. أما [${a} ؛ ${d}] فهو الاتحاد.`, `La intersección ∩ contiene los números de ambos: de ${c} a ${b}. [${a}; ${d}] es la unión.`),
      });
    } },
    { build: rng => {
      const a = between(rng, -4, 6);
      return whoIsRight(rng, {
        context: t(`Les nombres x tels que x ≥ ${a} forment l’intervalle…`, `The numbers x with x ≥ ${a} form the interval…`, `الأعداد x بحيث x ≥ ${a} تكوّن المجال…`, `Los números x con x ≥ ${a} forman el intervalo…`),
        a: S(`[${a} ; +∞[`), b: S(`]${a} ; +∞[`), right: 'a',
        why: t(`« ≥ » inclut ${a} : crochet fermé du côté de ${a}. Du côté de +∞, le crochet est toujours ouvert.`, `“≥” includes ${a}: closed bracket at ${a}. At +∞ the bracket is always open.`, `« ≥ » يشمل ${a}: معقوف مغلق. عند +∞ المعقوف مفتوح دائمًا.`, `«≥» incluye ${a}: corchete cerrado. En +∞ siempre abierto.`),
      });
    } },
  ],

  // ───────────── Fonctions de référence ─────────────
  reference: [
    { build: rng => whoIsRight(rng, {
      context: t('La fonction carré x ↦ x²…', 'The square function x ↦ x²…', 'دالة المربع x ↦ x²…', 'La función cuadrado x ↦ x²…'),
      a: t('est croissante sur ℝ.', 'is increasing on ℝ.', 'تزايدية على ℝ.', 'es creciente en ℝ.'),
      b: t('est décroissante sur ]−∞ ; 0] et croissante sur [0 ; +∞[.', 'decreases on (−∞; 0] and increases on [0; +∞).', 'تناقصية على ]−∞ ؛ 0] وتزايدية على [0 ؛ +∞[.', 'decrece en ]−∞; 0] y crece en [0; +∞[.'), right: 'b',
      why: t('(−3)² = 9 > (−1)² = 1 : sur les négatifs, quand x augmente, x² diminue. La courbe est une parabole de sommet O.', '(−3)² = 9 > (−1)² = 1: on negatives, as x grows, x² shrinks. The graph is a parabola with vertex O.', '(−3)² = 9 > (−1)² = 1: على السوالب عندما يزداد x يتناقص x².', '(−3)² = 9 > (−1)² = 1: en los negativos, x² disminuye.'),
    }) },
    { build: rng => {
      const a = -between(rng, 3, 6), b = between(rng, 1, 2);
      return whoIsRight(rng, {
        context: t('Si a < b, alors a² < b² ?', 'If a < b, then a² < b²?', 'إذا كان a < b فهل a² < b²؟', 'Si a < b, ¿entonces a² < b²?'),
        a: t('Oui, toujours : le carré conserve l’ordre.', 'Yes, always: squaring keeps the order.', 'نعم دائمًا.', 'Sí, siempre.'),
        b: t(`Pas toujours : ${a} < ${b} mais ${a * a} > ${b * b}.`, `Not always: ${a} < ${b} but ${a * a} > ${b * b}.`, `ليس دائمًا: ${a} < ${b} لكن ${a * a} > ${b * b}.`, `No siempre: ${a} < ${b} pero ${a * a} > ${b * b}.`), right: 'b',
        why: t('Le carré conserve l’ordre seulement pour des nombres positifs (la fonction carré est croissante sur [0 ; +∞[).', 'Squaring keeps the order only for positive numbers (increasing on [0; +∞)).', 'المربع يحافظ على الترتيب للأعداد الموجبة فقط.', 'El cuadrado conserva el orden solo para positivos.'),
      });
    } },
    { build: rng => whoIsRight(rng, {
      context: t('La fonction inverse x ↦ 1/x sur ]0 ; +∞[ : si 0 < a < b…', 'The reciprocal function x ↦ 1/x on (0; +∞): if 0 < a < b…', 'دالة المقلوب على ]0 ؛ +∞[: إذا كان 0 < a < b…', 'La función inversa en ]0; +∞[: si 0 < a < b…'),
      a: S('1/a > 1/b'), b: S('1/a < 1/b'), right: 'a',
      why: t('La fonction inverse est décroissante sur ]0 ; +∞[ : elle inverse l’ordre. Exemple : 2 < 4 et 1/2 > 1/4.', 'The reciprocal function decreases on (0; +∞): it reverses the order. Example: 2 < 4 and 1/2 > 1/4.', 'دالة المقلوب تناقصية: 2 < 4 و 1/2 > 1/4.', 'Es decreciente: 2 < 4 y 1/2 > 1/4.'),
    }) },
  ],

  // ───────────── Tableaux de signes ─────────────
  signtable: [
    { build: rng => {
      const a = between(rng, 2, 5), r = between(rng, 1, 6);
      return whoIsRight(rng, {
        context: t(`Signe de ${a}x − ${a * r} ?`, `Sign of ${a}x − ${a * r}?`, `إشارة ${a}x − ${a * r}؟`, `¿Signo de ${a}x − ${a * r}?`),
        a: t(`Positif pour x > ${r}.`, `Positive for x > ${r}.`, `موجب من أجل x > ${r}.`, `Positivo para x > ${r}.`),
        b: t(`Positif pour x < ${r}.`, `Positive for x < ${r}.`, `موجب من أجل x < ${r}.`, `Positivo para x < ${r}.`), right: 'a',
        why: t(`${a}x − ${a * r} s’annule en x = ${r} ; son coefficient ${a} est positif, donc l’expression est négative avant ${r} et positive après.`, `${a}x − ${a * r} is zero at x = ${r}; its coefficient ${a} is positive, so it is negative before ${r} and positive after.`, `ينعدم في x = ${r}، والمعامل ${a} موجب: سالب قبل ${r} وموجب بعده.`, `Se anula en x = ${r}; el coeficiente ${a} es positivo: negativo antes, positivo después.`),
      });
    } },
    { build: rng => {
      const a = between(rng, 2, 5), r = between(rng, 1, 6);
      return whoIsRight(rng, {
        context: t(`Signe de −${a}x + ${a * r} ?`, `Sign of −${a}x + ${a * r}?`, `إشارة −${a}x + ${a * r}؟`, `¿Signo de −${a}x + ${a * r}?`),
        a: t(`Positif pour x > ${r}, comme toujours après la racine.`, `Positive for x > ${r}, as always after the root.`, `موجب من أجل x > ${r} كما هو الحال دائمًا بعد الجذر.`, `Positivo para x > ${r}, como siempre tras la raíz.`),
        b: t(`Positif pour x < ${r}.`, `Positive for x < ${r}.`, `موجب من أجل x < ${r}.`, `Positivo para x < ${r}.`), right: 'b',
        why: t(`Le coefficient −${a} est négatif : l’expression a le signe de −${a} (négatif) après la racine ${r}, et le signe contraire avant. Teste x = 0 : ${a * r} > 0.`, `The coefficient −${a} is negative: after the root ${r} the expression is negative, before it positive. Test x = 0: ${a * r} > 0.`, `المعامل −${a} سالب: بعد الجذر سالب وقبله موجب. جرب x = 0.`, `El coeficiente −${a} es negativo: tras la raíz es negativo, antes positivo.`),
      });
    } },
    { build: rng => {
      const p = between(rng, 1, 4), q = between(rng, 1, 4);
      return justify(rng, {
        claim: t(`(x − ${p})(x + ${q}) est négatif pour x entre −${q} et ${p}.`, `(x − ${p})(x + ${q}) is negative for x between −${q} and ${p}.`, `(x − ${p})(x + ${q}) سالب من أجل x بين −${q} و ${p}.`, `(x − ${p})(x + ${q}) es negativo para x entre −${q} y ${p}.`),
        right: t('Entre les deux racines, les deux facteurs sont de signes contraires.', 'Between the two roots, the two factors have opposite signs.', 'بين الجذرين، العاملان مختلفا الإشارة.', 'Entre las dos raíces, los factores tienen signos contrarios.'),
        wrong: [t(`${p} est positif et −${q} négatif.`, `${p} is positive and −${q} negative.`, `${p} موجب و −${q} سالب.`, `${p} es positivo y −${q} negativo.`), t('Un produit est toujours négatif entre deux nombres.', 'A product is always negative between two numbers.', 'الجداء دائمًا سالب بين عددين.', 'Un producto siempre es negativo entre dos números.'), t('x est négatif dans cet intervalle.', 'x is negative on this interval.', 'x سالب في هذا المجال.', 'x es negativo en ese intervalo.')],
        why: t(`Pour x entre −${q} et ${p} : x − ${p} < 0 et x + ${q} > 0, donc le produit est négatif. On le lit dans un tableau de signes.`, `For x between −${q} and ${p}: x − ${p} < 0 and x + ${q} > 0, so the product is negative. A sign table shows it.`, `x − ${p} < 0 و x + ${q} > 0 إذن الجداء سالب.`, `x − ${p} < 0 y x + ${q} > 0: el producto es negativo.`),
      });
    } },
  ],

  // ───────────── Équations de droites ─────────────
  lineeq: [
    { build: rng => {
      const m = between(rng, 2, 6), p0 = between(rng, 1, 8), p = p0 >= m ? p0 + 1 : p0;
      return whoIsRight(rng, {
        context: t(`Droite de coefficient directeur ${m} qui coupe l’axe des ordonnées en ${p}.`, `Line with slope ${m} crossing the y-axis at ${p}.`, `مستقيم معامله الموجه ${m} يقطع محور الأراتيب في ${p}.`, `Recta de pendiente ${m} que corta el eje y en ${p}.`),
        a: S(`y = ${m}x + ${p}`), b: S(`y = ${p}x + ${m}`), right: 'a',
        why: t('y = mx + p : m (devant x) est le coefficient directeur, p est l’ordonnée à l’origine (la valeur de y pour x = 0).', 'y = mx + p: m (in front of x) is the slope, p the y-intercept (y when x = 0).', 'y = mx + p: m المعامل الموجه و p الأرتوب عند الأصل.', 'y = mx + p: m es la pendiente, p la ordenada en el origen.'),
      });
    } },
    { build: rng => whoIsRight(rng, {
      context: t('Deux droites (non verticales) sont parallèles quand elles ont…', 'Two (non-vertical) lines are parallel when they have…', 'يتوازى مستقيمان (غير عموديين) إذا كان لهما…', 'Dos rectas (no verticales) son paralelas si tienen…'),
      a: t('le même coefficient directeur.', 'the same slope.', 'نفس المعامل الموجه.', 'la misma pendiente.'),
      b: t('la même ordonnée à l’origine.', 'the same y-intercept.', 'نفس الأرتوب عند الأصل.', 'la misma ordenada en el origen.'), right: 'a',
      why: t('Même coefficient directeur = même « pente » : les droites ne se coupent pas (ou sont confondues). Même ordonnée à l’origine : elles se coupent sur l’axe des ordonnées.', 'Same slope = same steepness: the lines never meet (or coincide). Same intercept: they cross on the y-axis.', 'نفس المعامل الموجه = نفس الميل. نفس الأرتوب: يتقاطعان على محور الأراتيب.', 'Misma pendiente: no se cortan. Misma ordenada: se cortan en el eje y.'),
    }) },
    { build: rng => {
      const m = between(rng, 2, 5), p = between(rng, 1, 6), x = between(rng, 1, 5), y = m * x + p, wrong = between(rng, 0, 1);
      return findError({
        intro: t(`Le point A(${x} ; ${y}) est-il sur la droite y = ${m}x + ${p} ?`, `Is A(${x}; ${y}) on the line y = ${m}x + ${p}?`, `هل A(${x} ؛ ${y}) على المستقيم y = ${m}x + ${p}؟`, `¿Está A(${x}; ${y}) en la recta y = ${m}x + ${p}?`),
        lines: [S(`${m} × ${x} + ${p} = ${wrong === 0 ? m * x + p + 1 : y}`), t(wrong === 0 ? `${m * x + p + 1} ≠ ${y}, donc A n’est pas sur la droite.` : `${y} = ${y}, donc A est sur la droite.`, wrong === 0 ? `${m * x + p + 1} ≠ ${y}, so A is not on the line.` : `${y} = ${y}, so A is on the line.`, wrong === 0 ? `${m * x + p + 1} ≠ ${y} إذن A ليست على المستقيم.` : `${y} = ${y} إذن A على المستقيم.`, wrong === 0 ? `${m * x + p + 1} ≠ ${y}, A no está en la recta.` : `${y} = ${y}, A está en la recta.`)],
        wrong: wrong === 0 ? 0 : -1,
        why: t(`${m} × ${x} + ${p} = ${y} : on retrouve l’ordonnée de A, donc A est sur la droite.`, `${m} × ${x} + ${p} = ${y}: that is A’s y-coordinate, so A is on the line.`, `${m} × ${x} + ${p} = ${y}: A على المستقيم.`, `${m} × ${x} + ${p} = ${y}: A está en la recta.`),
      });
    } },
  ],

  // ───────────── Quartiles ─────────────
  quartiles: [
    { build: rng => whoIsRight(rng, {
      context: t('Le premier quartile Q1 d’une série…', 'The first quartile Q1 of a data set…', 'الربيع الأول Q1 لسلسلة…', 'El primer cuartil Q1 de una serie…'),
      a: t('est la plus petite valeur telle qu’au moins 25 % des valeurs lui sont inférieures ou égales.', 'is the smallest value with at least 25% of values less than or equal to it.', 'أصغر قيمة بحيث 25٪ على الأقل من القيم أصغر منها أو تساويها.', 'es el menor valor con al menos el 25 % de los valores menores o iguales.'),
      b: t('est la moyenne du quart des plus petites valeurs.', 'is the mean of the smallest quarter of values.', 'معدل ربع القيم الأصغر.', 'es la media del cuarto de valores más pequeños.'), right: 'a',
      why: t('Les quartiles, comme la médiane, sont des valeurs de position : ils partagent la série rangée, ce ne sont pas des moyennes.', 'Quartiles, like the median, are position values: they split the ordered data, they are not means.', 'الربيعات مثل الوسيط قيم موقع وليست معدلات.', 'Los cuartiles, como la mediana, son valores de posición, no medias.'),
    }) },
    { build: rng => {
      const q1 = between(rng, 5, 9), q3 = q1 + between(rng, 3, 8), mn = q1 - between(rng, 2, 4), mx = q3 + between(rng, 2, 6);
      return whoIsRight(rng, {
        context: t(`min = ${mn}, Q1 = ${q1}, Q3 = ${q3}, max = ${mx}. Écart interquartile ?`, `min = ${mn}, Q1 = ${q1}, Q3 = ${q3}, max = ${mx}. Interquartile range?`, `الأدنى ${mn}، Q1 = ${q1}، Q3 = ${q3}، الأقصى ${mx}. الانحراف الربيعي؟`, `mín = ${mn}, Q1 = ${q1}, Q3 = ${q3}, máx = ${mx}. ¿Rango intercuartílico?`),
        a: S(`${q3} − ${q1} = ${q3 - q1}`), b: S(`${mx} − ${mn} = ${mx - mn}`), right: 'a',
        why: t(`L’écart interquartile est Q3 − Q1 = ${q3 - q1} : il mesure la dispersion de la moitié centrale. max − min = ${mx - mn} est l’étendue.`, `The interquartile range is Q3 − Q1 = ${q3 - q1}: the spread of the middle half. max − min = ${mx - mn} is the range.`, `الانحراف الربيعي Q3 − Q1 = ${q3 - q1}. أما الأقصى − الأدنى فهو المدى.`, `El rango intercuartílico es Q3 − Q1 = ${q3 - q1}. máx − mín es el recorrido.`),
      });
    } },
    { build: rng => whoIsRight(rng, {
      context: t('Dans une série de salaires, on remplace le plus grand par un salaire énorme.', 'In a set of salaries, the largest is replaced by a huge one.', 'في سلسلة أجور نعوّض الأكبر بأجر ضخم.', 'En una serie de sueldos, el mayor se cambia por uno enorme.'),
      a: t('La médiane augmente beaucoup.', 'The median rises a lot.', 'الوسيط يرتفع كثيرًا.', 'La mediana sube mucho.'),
      b: t('La moyenne augmente beaucoup, la médiane ne bouge pas.', 'The mean rises a lot; the median does not move.', 'المعدل يرتفع كثيرًا والوسيط لا يتغير.', 'La media sube mucho; la mediana no cambia.'), right: 'b',
      why: t('La médiane dépend de l’ordre des valeurs, pas de leur grandeur : une valeur extrême ne la déplace pas. La moyenne, elle, y est très sensible.', 'The median depends on order, not size: an extreme value does not move it. The mean is very sensitive to it.', 'الوسيط يتعلق بالترتيب لا بالقيم، فلا تؤثر فيه قيمة متطرفة. أما المعدل فيتأثر كثيرًا.', 'La mediana depende del orden: un valor extremo no la mueve. La media es muy sensible.'),
    }) },
  ],

  // ───────────── Événements et probabilités ─────────────
  events: [
    { build: rng => {
      const a = between(rng, 3, 6) / 10, b = between(rng, 2, 5) / 10, i = between(rng, 1, 2) / 10;
      return whoIsRight(rng, {
        context: t(`P(A) = ${fmt(a)}, P(B) = ${fmt(b)}, P(A ∩ B) = ${fmt(i)}. P(A ∪ B) ?`, `P(A) = ${fmt(a)}, P(B) = ${fmt(b)}, P(A ∩ B) = ${fmt(i)}. P(A ∪ B)?`, `P(A) = ${fmt(a)}، P(B) = ${fmt(b)}، P(A ∩ B) = ${fmt(i)}. P(A ∪ B)؟`, `P(A) = ${fmt(a)}, P(B) = ${fmt(b)}, P(A ∩ B) = ${fmt(i)}. ¿P(A ∪ B)?`),
        a: S(`${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}`), b: S(`${fmt(a)} + ${fmt(b)} − ${fmt(i)} = ${fmt(a + b - i)}`), right: 'b',
        why: t('P(A ∪ B) = P(A) + P(B) − P(A ∩ B) : les issues communes ont été comptées deux fois.', 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B): shared outcomes were counted twice.', 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B): الحالات المشتركة حُسبت مرتين.', 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B): los casos comunes se contaron dos veces.'),
      });
    } },
    { build: rng => {
      const p = between(rng, 1, 4) / 5;
      return whoIsRight(rng, {
        context: t(`P(A) = ${fmt(p)}. Probabilité de l’événement contraire ?`, `P(A) = ${fmt(p)}. Probability of the complement?`, `P(A) = ${fmt(p)}. احتمال الحدث المضاد؟`, `P(A) = ${fmt(p)}. ¿Probabilidad del contrario?`),
        a: S(`1 − ${fmt(p)} = ${fmt(1 - p)}`), b: S(`1 / ${fmt(p)} = ${fmt(1 / p)}`), right: 'a',
        why: t('A et son contraire se partagent toutes les issues : leurs probabilités ont pour somme 1. Une probabilité ne dépasse jamais 1.', 'A and its complement share all outcomes: their probabilities add up to 1. A probability never exceeds 1.', 'مجموع احتمالي A وضده يساوي 1.', 'A y su contrario suman 1.'),
      });
    } },
    { build: rng => whoIsRight(rng, {
      context: t('Deux événements A et B sont incompatibles quand…', 'Two events A and B are mutually exclusive when…', 'يكون الحدثان A و B غير منسجمين عندما…', 'Dos sucesos A y B son incompatibles cuando…'),
      a: t('ils ne peuvent pas se réaliser en même temps.', 'they cannot happen at the same time.', 'لا يمكن أن يتحققا في نفس الوقت.', 'no pueden ocurrir a la vez.'),
      b: t('ils ont la même probabilité.', 'they have the same probability.', 'لهما نفس الاحتمال.', 'tienen la misma probabilidad.'), right: 'a',
      why: t('Incompatibles : A ∩ B est vide (P(A ∩ B) = 0). Avec un dé : « obtenir 1 » et « obtenir un nombre pair ».', 'Mutually exclusive: A ∩ B is empty (P(A ∩ B) = 0). With a die: “get 1” and “get an even number”.', 'غير منسجمين: A ∩ B خالٍ.', 'Incompatibles: A ∩ B vacío.'),
    }) },
  ],

  // ───────────── Cercle trigonométrique ─────────────
  unitcircle: [
    { build: rng => whoIsRight(rng, {
      context: S('cos(π) = ?'),
      a: S('−1'), b: S('0'), right: 'a',
      why: t('Le point associé à π est (−1 ; 0) : son abscisse, −1, est le cosinus.', 'The point for π is (−1; 0): its x-coordinate, −1, is the cosine.', 'النقطة المرتبطة بـ π هي (−1 ؛ 0): أفصولها −1 هو الجيب تمام.', 'El punto de π es (−1; 0): su abscisa, −1, es el coseno.'),
    }) },
    { build: rng => whoIsRight(rng, {
      context: t('Le point du cercle trigonométrique associé à π/2 ?', 'The point of the unit circle for π/2?', 'نقطة الدائرة المثلثية المرتبطة بـ π/2؟', '¿El punto de la circunferencia para π/2?'),
      a: S('(0 ; 1)'), b: S('(1 ; 0)'), right: 'a',
      why: t('π/2 est un quart de tour dans le sens direct depuis (1 ; 0) : on arrive en haut, au point (0 ; 1). Donc cos(π/2) = 0 et sin(π/2) = 1.', 'π/2 is a quarter turn anticlockwise from (1; 0): you reach the top, (0; 1). So cos(π/2) = 0 and sin(π/2) = 1.', 'π/2 ربع دورة في المنحى المباشر: نصل إلى (0 ؛ 1).', 'π/2 es un cuarto de vuelta: se llega a (0; 1).'),
    }) },
    { build: rng => whoIsRight(rng, {
      context: S('cos(−x) = ?'),
      a: S('cos x'), b: S('−cos x'), right: 'a',
      why: t('Les points associés à x et −x sont symétriques par rapport à l’axe des abscisses : même abscisse (cosinus), ordonnées opposées (sinus). Donc cos(−x) = cos x et sin(−x) = −sin x.', 'The points for x and −x are symmetric about the x-axis: same x-coordinate (cosine), opposite y (sine). So cos(−x) = cos x and sin(−x) = −sin x.', 'النقطتان متماثلتان بالنسبة لمحور الأفاصيل: cos(−x) = cos x و sin(−x) = −sin x.', 'Los puntos son simétricos respecto al eje x: cos(−x) = cos x, sin(−x) = −sin x.'),
    }) },
  ],
};
