// Niveau « Expliquer » — 4e question de chaque chapitre (erreurs fréquentes non couvertes par les trois premières).
// Elles s'ajoutent À LA FIN de la liste du chapitre : les indices des questions existantes (signalements) ne changent pas.
import { fmt, pick, t } from './skill-kit';
import type { FigureKind } from './figures';
import { between, findError, justify, same as S, whoIsRight, type ExplainTemplate } from './explain-kit';
import { sup } from './explain-college';

const V = (u: string) => `⟦${u}⟧`;
const neg = (n: number) => (n < 0 ? `−${-n}` : String(n));

export const EXPLAIN_EXTRA: Partial<Record<FigureKind, ExplainTemplate>> = {
  // ───────────── Collège ─────────────
  fractions: { build: rng => {
    const b = between(rng, 3, 6), a = between(rng, 2, b - 1), n = b * between(rng, 2, 6);
    return whoIsRight(rng, {
      context: t(`Combien font les ${a}/${b} de ${n} ?`, `What is ${a}/${b} of ${n}?`, `كم يساوي ${a}/${b} من ${n}؟`, `¿Cuánto es ${a}/${b} de ${n}?`),
      a: S(`${n} ÷ ${b} × ${a} = ${n * a / b}`), b: S(`${n} ÷ ${a} × ${b} = ${fmt(n * b / a)}`), right: 'a',
      why: t(`Prendre les ${a}/${b}, c’est partager en ${b} parts égales (${n} ÷ ${b} = ${n / b}) puis en prendre ${a} : ${n / b} × ${a} = ${n * a / b}. Le résultat est plus petit que ${n}, car ${a}/${b} < 1.`, `Taking ${a}/${b} means splitting into ${b} equal parts (${n} ÷ ${b} = ${n / b}) then taking ${a}: ${n / b} × ${a} = ${n * a / b}. The result is less than ${n}, because ${a}/${b} < 1.`, `أخذ ${a}/${b} يعني التقسيم إلى ${b} أجزاء متساوية (${n} ÷ ${b} = ${n / b}) ثم أخذ ${a} منها: ${n * a / b}. النتيجة أصغر من ${n} لأن ${a}/${b} < 1.`, `Tomar ${a}/${b} es dividir en ${b} partes iguales (${n} ÷ ${b} = ${n / b}) y tomar ${a}: ${n * a / b}. El resultado es menor que ${n}, porque ${a}/${b} < 1.`),
    });
  } },
  decimals: { build: rng => {
    const u1 = between(rng, 1, 6), u2 = between(rng, 1, 3), d = pick(rng, [12, 13, 14, 21, 23, 24, 31, 32, 34, 41, 42, 43]), e = between(rng, 2, 5);
    const x = `${u1},${d}`, y = `${u2},${e}`;
    return whoIsRight(rng, {
      context: S(`${x} + ${y} = ?`),
      a: S(`${x} + ${y} = ${fmt(u1 + u2 + (d + e) / 100)}`), b: S(`${x} + ${y} = ${fmt(u1 + u2 + d / 100 + e / 10)}`), right: 'b',
      why: t(`On aligne les virgules : les dixièmes avec les dixièmes. ${y} = ${u2},${e}0, donc on ajoute ${e} dixièmes (et non ${e} centièmes).`, `Line up the decimal points: tenths with tenths. ${y} = ${u2},${e}0, so you add ${e} tenths (not ${e} hundredths).`, `نضع الفواصل تحت بعضها: الأعشار مع الأعشار. ${y} = ${u2},${e}0، إذن نضيف ${e} أعشار وليس ${e} أجزاء من المائة.`, `Se alinean las comas: décimas con décimas. ${y} = ${u2},${e}0, así que se suman ${e} décimas (no ${e} centésimas).`),
    });
  } },
  proportion: { build: rng => {
    const k = between(rng, 2, 5), m = between(rng, 2, 9) * 10, g = k * m;
    return whoIsRight(rng, {
      context: t(`Pour ${k} personnes, il faut ${g} g de farine. Pour ${k + 2} personnes ?`, `For ${k} people you need ${g} g of flour. For ${k + 2} people?`, `لـ ${k} أشخاص نحتاج ${g} غ من الدقيق. ولـ ${k + 2} أشخاص؟`, `Para ${k} personas hacen falta ${g} g de harina. ¿Y para ${k + 2}?`),
      a: t(`2 personnes de plus, donc 2 g de plus : ${g + 2} g.`, `2 more people, so 2 more grams: ${g + 2} g.`, `شخصان إضافيان، إذن 2 غ إضافية: ${g + 2} غ.`, `2 personas más, así que 2 g más: ${g + 2} g.`),
      b: t(`${m} g par personne, donc ${m} × ${k + 2} = ${m * (k + 2)} g.`, `${m} g per person, so ${m} × ${k + 2} = ${m * (k + 2)} g.`, `${m} غ لكل شخص، إذن ${m} × ${k + 2} = ${m * (k + 2)} غ.`, `${m} g por persona, así que ${m} × ${k + 2} = ${m * (k + 2)} g.`), right: 'b',
      why: t('La quantité est proportionnelle au nombre de personnes : on passe par la quantité pour une personne (ou on multiplie). Ajouter le même nombre ne conserve pas la proportion.', 'The amount is proportional to the number of people: go through the amount for one person (or multiply). Adding the same number does not keep the ratio.', 'الكمية متناسبة مع عدد الأشخاص: نمر بكمية الشخص الواحد. إضافة نفس العدد لا تحافظ على التناسب.', 'La cantidad es proporcional al número de personas: se pasa por la cantidad para una persona. Sumar el mismo número no conserva la proporción.'),
    });
  } },
  lines: { build: rng => whoIsRight(rng, {
    context: t('(d₁) // (d) et (d₂) // (d).', '(d₁) // (d) and (d₂) // (d).', '(d₁) // (d) و (d₂) // (d).', '(d₁) // (d) y (d₂) // (d).'),
    a: S('(d₁) // (d₂)'), b: S('(d₁) ⊥ (d₂)'), right: 'a',
    why: t('Si deux droites sont parallèles à une même droite, alors elles sont parallèles entre elles.', 'If two lines are parallel to the same line, they are parallel to each other.', 'إذا كان مستقيمان موازيين لنفس المستقيم فهما متوازيان.', 'Si dos rectas son paralelas a una misma recta, son paralelas entre sí.'),
  }) },
  symmetry: { build: rng => {
    const d = between(rng, 2, 9);
    return whoIsRight(rng, {
      context: t(`A′ est le symétrique de A par rapport au point O, et OA = ${d} cm. AA′ = ?`, `A′ is the image of A by the point reflection in O, and OA = ${d} cm. AA′ = ?`, `A′ مماثلة A بالنسبة للنقطة O و OA = ${d} سم. AA′ = ؟`, `A′ es el simétrico de A respecto del punto O y OA = ${d} cm. ¿AA′?`),
      a: S(`AA′ = ${2 * d} cm`), b: S(`AA′ = ${d} cm`), right: 'a',
      why: t(`O est le milieu de [AA′] : OA′ = OA = ${d} cm, donc AA′ = ${2 * d} cm.`, `O is the midpoint of [AA′]: OA′ = OA = ${d} cm, so AA′ = ${2 * d} cm.`, `O منتصف [AA′]: OA′ = OA = ${d} سم، إذن AA′ = ${2 * d} سم.`, `O es el punto medio de [AA′]: OA′ = OA = ${d} cm, así que AA′ = ${2 * d} cm.`),
    });
  } },
  measures: { build: rng => {
    const x = between(rng, 2, 9);
    return whoIsRight(rng, {
      context: S(`${x} L = ? cm³`),
      a: S(`${x} L = ${x * 1000} cm³`), b: S(`${x} L = ${x * 100} cm³`), right: 'a',
      why: t(`1 L = 1 dm³, et 1 dm³ = 10 × 10 × 10 = 1 000 cm³. Donc ${x} L = ${x * 1000} cm³.`, `1 L = 1 dm³, and 1 dm³ = 10 × 10 × 10 = 1,000 cm³. So ${x} L = ${x * 1000} cm³.`, `1 L = 1 dm³ و 1 dm³ = 10 × 10 × 10 = 1000 cm³. إذن ${x} L = ${x * 1000} cm³.`, `1 L = 1 dm³ y 1 dm³ = 10 × 10 × 10 = 1000 cm³. Así que ${x} L = ${x * 1000} cm³.`),
    });
  } },
  data: { build: rng => {
    const [angle, pct] = pick(rng, [[90, '25'], [180, '50'], [36, '10'], [72, '20'], [45, '12,5'], [54, '15']] as const);
    return whoIsRight(rng, {
      context: t(`Dans un diagramme circulaire, un secteur mesure ${angle}°. Quelle part de l’effectif ?`, `In a pie chart, a sector measures ${angle}°. What share of the total?`, `في مخطط دائري، قطاع قياسه ${angle}°. ما هي حصته من المجموع؟`, `En un diagrama circular, un sector mide ${angle}°. ¿Qué parte del total?`),
      a: S(`${angle} %`), b: S(`${angle}/360 = ${pct} %`), right: 'b',
      why: t(`Le disque entier (360°) représente 100 % de l’effectif. La part est donc ${angle}/360, soit ${pct} %.`, `The whole disc (360°) is 100% of the total. The share is ${angle}/360, i.e. ${pct}%.`, `القرص كاملًا (360°) يمثل 100 %. الحصة إذن ${angle}/360 أي ${pct} %.`, `El disco entero (360°) es el 100 %. La parte es ${angle}/360, o sea ${pct} %.`),
    });
  } },
  arith: { build: rng => {
    const b = between(rng, 4, 9), q = between(rng, 3, 9), r = between(rng, b, 2 * b - 1), n = b * q + r;
    return whoIsRight(rng, {
      context: t(`Division euclidienne de ${n} par ${b} ?`, `Euclidean division of ${n} by ${b}?`, `القسمة الإقليدية لـ ${n} على ${b}؟`, `¿División euclídea de ${n} entre ${b}?`),
      a: S(`${n} = ${b} × ${q} + ${r}`), b: S(`${n} = ${b} × ${q + 1} + ${r - b}`), right: 'b',
      why: t(`Les deux égalités sont justes, mais dans la division euclidienne le reste doit être plus petit que le diviseur : ${r} ≥ ${b}, on peut encore mettre ${b} une fois. Quotient ${q + 1}, reste ${r - b}.`, `Both equalities are true, but in Euclidean division the remainder must be less than the divisor: ${r} ≥ ${b}, ${b} still fits once more. Quotient ${q + 1}, remainder ${r - b}.`, `المساواتان صحيحتان، لكن الباقي يجب أن يكون أصغر من القاسم: ${r} ≥ ${b}. الخارج ${q + 1} والباقي ${r - b}.`, `Las dos igualdades son ciertas, pero el resto debe ser menor que el divisor: ${r} ≥ ${b}. Cociente ${q + 1}, resto ${r - b}.`),
    });
  } },
  polygons: { build: rng => whoIsRight(rng, {
    context: t('Un carré est-il un rectangle ?', 'Is a square a rectangle?', 'هل المربع مستطيل؟', '¿Un cuadrado es un rectángulo?'),
    a: t('Oui : il a quatre angles droits.', 'Yes: it has four right angles.', 'نعم: له أربع زوايا قائمة.', 'Sí: tiene cuatro ángulos rectos.'),
    b: t('Non : un rectangle a deux longueurs différentes.', 'No: a rectangle has two different lengths.', 'لا: للمستطيل طولان مختلفان.', 'No: un rectángulo tiene dos longitudes distintas.'), right: 'a',
    why: t('Un rectangle est un quadrilatère qui a quatre angles droits. Le carré les a : c’est un rectangle particulier (et aussi un losange particulier).', 'A rectangle is a quadrilateral with four right angles. A square has them: it is a special rectangle (and a special rhombus).', 'المستطيل رباعي له أربع زوايا قائمة. المربع كذلك: هو مستطيل خاص (ومعين خاص).', 'Un rectángulo es un cuadrilátero con cuatro ángulos rectos. El cuadrado los tiene: es un rectángulo particular (y un rombo particular).'),
  }) },
  stats: { build: rng => {
    const n1 = between(rng, 10, 15), n2 = n1 + between(rng, 6, 12), m1 = between(rng, 9, 12), m2 = m1 + between(rng, 3, 6);
    const w = (n1 * m1 + n2 * m2) / (n1 + n2);
    return whoIsRight(rng, {
      context: t(`Groupe A : ${n1} élèves, moyenne ${m1}. Groupe B : ${n2} élèves, moyenne ${m2}. Moyenne de tous les élèves ?`, `Group A: ${n1} pupils, mean ${m1}. Group B: ${n2} pupils, mean ${m2}. Mean of all pupils?`, `الفوج A: ${n1} تلميذًا، المعدل ${m1}. الفوج B: ${n2} تلميذًا، المعدل ${m2}. معدل جميع التلاميذ؟`, `Grupo A: ${n1} alumnos, media ${m1}. Grupo B: ${n2} alumnos, media ${m2}. ¿Media de todos?`),
      a: S(`(${m1} + ${m2}) ÷ 2 = ${fmt((m1 + m2) / 2)}`), b: S(`(${n1} × ${m1} + ${n2} × ${m2}) ÷ ${n1 + n2} ≈ ${fmt(w)}`), right: 'b',
      why: t('Les groupes n’ont pas le même effectif : il faut la somme de toutes les notes divisée par le nombre total d’élèves (moyenne pondérée).', 'The groups are not the same size: take the sum of all marks divided by the total number of pupils (weighted mean).', 'الفوجان مختلفان في العدد: نقسم مجموع كل النقط على العدد الإجمالي (معدل موزون).', 'Los grupos no tienen el mismo tamaño: suma de todas las notas entre el número total de alumnos (media ponderada).'),
    });
  } },
  relatives: { build: rng => {
    const a = between(rng, 2, 6), b = a + between(rng, 1, 6);
    return whoIsRight(rng, {
      context: S(`−${a} + ${b} = ?`),
      a: S(`−${a} + ${b} = −${a + b}`), b: S(`−${a} + ${b} = ${b - a}`), right: 'b',
      why: t(`On part de −${a} et on avance de ${b} vers la droite : on dépasse 0 et on arrive à ${b - a}. Les signes sont différents : on soustrait les distances à zéro et on garde le signe du plus éloigné.`, `Start at −${a} and move ${b} to the right: you pass 0 and reach ${b - a}. Different signs: subtract the distances to zero and keep the sign of the farther one.`, `ننطلق من −${a} ونتقدم ${b} نحو اليمين فنصل إلى ${b - a}.`, `Se parte de −${a} y se avanza ${b} a la derecha: se pasa el 0 y se llega a ${b - a}.`),
    });
  } },
  expressions: { build: rng => {
    const p = between(rng, 2, 9), q = between(rng, 2, 9);
    return whoIsRight(rng, {
      context: t(`Peut-on réduire ${p}x + ${q} ?`, `Can ${p}x + ${q} be simplified?`, `هل يمكن اختزال ${p}x + ${q}؟`, `¿Se puede reducir ${p}x + ${q}?`),
      a: t(`Oui : ${p}x + ${q} = ${p + q}x.`, `Yes: ${p}x + ${q} = ${p + q}x.`, `نعم: ${p}x + ${q} = ${p + q}x.`, `Sí: ${p}x + ${q} = ${p + q}x.`),
      b: t(`Non : ${p}x et ${q} ne sont pas des termes semblables.`, `No: ${p}x and ${q} are not like terms.`, `لا: ${p}x و ${q} ليسا حدين متشابهين.`, `No: ${p}x y ${q} no son términos semejantes.`), right: 'b',
      why: t(`Essaie x = 10 : ${p}x + ${q} = ${p * 10 + q}, mais ${p + q}x = ${(p + q) * 10}. On n’ajoute que des « x » avec des « x ».`, `Try x = 10: ${p}x + ${q} = ${p * 10 + q}, but ${p + q}x = ${(p + q) * 10}. Only add x’s to x’s.`, `جرّب x = 10: ${p}x + ${q} = ${p * 10 + q} لكن ${p + q}x = ${(p + q) * 10}.`, `Prueba x = 10: ${p}x + ${q} = ${p * 10 + q}, pero ${p + q}x = ${(p + q) * 10}.`),
    });
  } },
  primes: { build: rng => {
    const [p, q] = pick(rng, [[7, 13], [7, 11], [11, 13], [7, 17], [13, 17], [11, 17], [7, 19]] as const), n = p * q;
    return justify(rng, {
      claim: t(`${n} n’est pas un nombre premier.`, `${n} is not a prime number.`, `${n} ليس عددًا أوليًا.`, `${n} no es un número primo.`),
      right: t(`${n} = ${p} × ${q} : il a d’autres diviseurs que 1 et lui-même.`, `${n} = ${p} × ${q}: it has divisors other than 1 and itself.`, `${n} = ${p} × ${q}: له قواسم غير 1 ونفسه.`, `${n} = ${p} × ${q}: tiene otros divisores además de 1 y él mismo.`),
      wrong: [t('Parce qu’il est impair.', 'Because it is odd.', 'لأنه فردي.', 'Porque es impar.'), t('Parce qu’il est plus grand que 50.', 'Because it is greater than 50.', 'لأنه أكبر من 50.', 'Porque es mayor que 50.'), t('Parce qu’il n’est divisible ni par 2, ni par 3, ni par 5.', 'Because it is not divisible by 2, 3 or 5.', 'لأنه لا يقبل القسمة على 2 ولا 3 ولا 5.', 'Porque no es divisible entre 2, 3 ni 5.')],
      why: t(`Un nombre premier a exactement deux diviseurs : 1 et lui-même. Il suffit d’un autre diviseur (ici ${p}) pour montrer que ${n} n’est pas premier. Être impair ou grand ne prouve rien.`, `A prime has exactly two divisors: 1 and itself. One other divisor (here ${p}) is enough to show ${n} is not prime. Being odd or large proves nothing.`, `للعدد الأولي قاسمان فقط. يكفي قاسم آخر (هنا ${p}).`, `Un primo tiene exactamente dos divisores. Basta otro divisor (aquí ${p}).`),
    });
  } },
  angles: { build: rng => {
    const a = between(rng, 25, 80);
    return whoIsRight(rng, {
      context: t(`Deux droites sécantes forment un angle de ${a}°. L’angle opposé par le sommet ?`, `Two intersecting lines form an angle of ${a}°. The vertically opposite angle?`, `مستقيمان متقاطعان يكونان زاوية ${a}°. الزاوية المتقابلة بالرأس؟`, `Dos rectas secantes forman un ángulo de ${a}°. ¿El opuesto por el vértice?`),
      a: S(`${a}°`), b: S(`180° − ${a}° = ${180 - a}°`), right: 'a',
      why: t(`Deux angles opposés par le sommet sont égaux. ${180 - a}° est la mesure des angles adjacents (supplémentaires).`, `Vertically opposite angles are equal. ${180 - a}° is the measure of the adjacent (supplementary) angles.`, `الزاويتان المتقابلتان بالرأس متقايستان. ${180 - a}° هو قياس الزاويتين المتجاورتين.`, `Los ángulos opuestos por el vértice son iguales. ${180 - a}° es la medida de los adyacentes.`),
    });
  } },
  surfaces: { build: rng => {
    const s = between(rng, 9, 14), l1 = between(rng, 1, 2), l2 = l1 + between(rng, 2, 3), L1 = s - l1, L2 = s - l2;
    return whoIsRight(rng, {
      context: t(`Deux rectangles ont le même périmètre, ${2 * s} cm. Ont-ils la même aire ?`, `Two rectangles have the same perimeter, ${2 * s} cm. Same area?`, `مستطيلان لهما نفس المحيط ${2 * s} سم. هل لهما نفس المساحة؟`, `Dos rectángulos tienen el mismo perímetro, ${2 * s} cm. ¿Misma área?`),
      a: t('Oui, même périmètre veut dire même aire.', 'Yes, same perimeter means same area.', 'نعم، نفس المحيط يعني نفس المساحة.', 'Sí, mismo perímetro significa misma área.'),
      b: t('Pas forcément.', 'Not necessarily.', 'ليس بالضرورة.', 'No necesariamente.'), right: 'b',
      why: t(`${L1} cm × ${l1} cm et ${L2} cm × ${l2} cm ont tous deux un périmètre de ${2 * s} cm, mais des aires de ${L1 * l1} cm² et ${L2 * l2} cm².`, `${L1} cm × ${l1} cm and ${L2} cm × ${l2} cm both have a perimeter of ${2 * s} cm, but areas of ${L1 * l1} cm² and ${L2 * l2} cm².`, `${L1} × ${l1} و ${L2} × ${l2} لهما نفس المحيط ${2 * s} سم لكن مساحتين ${L1 * l1} و ${L2 * l2} سم².`, `${L1} × ${l1} y ${L2} × ${l2} tienen perímetro ${2 * s} cm, pero áreas ${L1 * l1} y ${L2 * l2} cm².`),
    });
  } },
  chance: { build: rng => {
    const s = pick(rng, [6, 7, 8]), r = pick(rng, [2, 12]), ways = 6 - Math.abs(s - 7);
    return whoIsRight(rng, {
      context: t(`On lance deux dés. Obtenir une somme de ${s} ou de ${r} : est-ce aussi probable ?`, `Two dice are thrown. Is a sum of ${s} as likely as a sum of ${r}?`, `نرمي نردين. هل الحصول على مجموع ${s} محتمل مثل ${r}؟`, `Se lanzan dos dados. ¿Es igual de probable sumar ${s} que ${r}?`),
      a: t('Oui, toutes les sommes ont la même chance.', 'Yes, all sums are equally likely.', 'نعم، كل المجاميع لها نفس الحظ.', 'Sí, todas las sumas tienen la misma probabilidad.'),
      b: t(`Non, ${s} est plus probable.`, `No, ${s} is more likely.`, `لا، ${s} أكثر احتمالًا.`, `No, ${s} es más probable.`), right: 'b',
      why: t(`Il y a 36 couples équiprobables. ${s} s’obtient de ${ways} façons, ${r} d’une seule (${r === 2 ? '1 + 1' : '6 + 6'}) : ${ways}/36 contre 1/36.`, `There are 36 equally likely pairs. ${s} comes in ${ways} ways, ${r} in only one (${r === 2 ? '1 + 1' : '6 + 6'}): ${ways}/36 against 1/36.`, `هناك 36 زوجًا متساوية الاحتمال. ${s} تتحقق بـ ${ways} طرق و ${r} بطريقة واحدة.`, `Hay 36 pares equiprobables. ${s} sale de ${ways} formas, ${r} de una sola.`),
    });
  } },
  pythagoras: { build: rng => {
    const k = between(rng, 1, 3), right = rng() < 0.5;
    const [a, b, c] = right ? [3 * k, 4 * k, 5 * k] : [3 * k, 4 * k, 5 * k + 1];
    return whoIsRight(rng, {
      context: t(`Le triangle de côtés ${a} cm, ${b} cm et ${c} cm est-il rectangle ?`, `Is the triangle with sides ${a} cm, ${b} cm and ${c} cm right-angled?`, `هل المثلث ذو الأضلاع ${a} و ${b} و ${c} سم قائم؟`, `¿Es rectángulo el triángulo de lados ${a}, ${b} y ${c} cm?`),
      a: t('Oui, il est rectangle.', 'Yes, it is right-angled.', 'نعم، هو قائم.', 'Sí, es rectángulo.'),
      b: t('Non, il n’est pas rectangle.', 'No, it is not right-angled.', 'لا، ليس قائمًا.', 'No, no es rectángulo.'), right: right ? 'a' : 'b',
      why: t(`On compare le carré du plus grand côté à la somme des carrés des deux autres : ${c}² = ${c * c} et ${a}² + ${b}² = ${a * a + b * b}. ${right ? 'Égalité : le triangle est rectangle (réciproque de Pythagore).' : 'Pas d’égalité : il n’est pas rectangle.'}`, `Compare the square of the longest side with the sum of the other two squares: ${c}² = ${c * c} and ${a}² + ${b}² = ${a * a + b * b}. ${right ? 'Equal: it is right-angled (converse of Pythagoras).' : 'Not equal: it is not right-angled.'}`, `${c}² = ${c * c} و ${a}² + ${b}² = ${a * a + b * b}. ${right ? 'تساوٍ: المثلث قائم.' : 'لا تساوي: ليس قائمًا.'}`, `${c}² = ${c * c} y ${a}² + ${b}² = ${a * a + b * b}. ${right ? 'Igualdad: es rectángulo.' : 'No hay igualdad: no es rectángulo.'}`),
    });
  } },
  thales: { build: rng => {
    const am = between(rng, 1, 4), k = between(rng, 2, 4);
    const an = am + between(rng, 1, 4);
    const ab = am * k, ac = an * k, wrong = ac - (ab - am);
    return whoIsRight(rng, {
      context: t(`(MN) // (BC), AM = ${am}, AB = ${ab}, AC = ${ac}. AN = ?`, `(MN) // (BC), AM = ${am}, AB = ${ab}, AC = ${ac}. AN = ?`, `(MN) // (BC)، AM = ${am}، AB = ${ab}، AC = ${ac}. AN = ؟`, `(MN) // (BC), AM = ${am}, AB = ${ab}, AC = ${ac}. ¿AN?`),
      a: t(`AB − AM = ${ab - am}, donc AN = ${ac} − ${ab - am} = ${wrong}.`, `AB − AM = ${ab - am}, so AN = ${ac} − ${ab - am} = ${wrong}.`, `AB − AM = ${ab - am}، إذن AN = ${wrong}.`, `AB − AM = ${ab - am}, así que AN = ${wrong}.`),
      b: t(`AN/AC = AM/AB, donc AN = ${ac} × ${am}/${ab} = ${an}.`, `AN/AC = AM/AB, so AN = ${ac} × ${am}/${ab} = ${an}.`, `AN/AC = AM/AB، إذن AN = ${an}.`, `AN/AC = AM/AB, así que AN = ${an}.`), right: 'b',
      why: t('Le théorème de Thalès donne des rapports égaux (on multiplie), pas des différences égales.', 'Thales’ theorem gives equal ratios (multiply), not equal differences.', 'مبرهنة طاليس تعطي نسبًا متساوية وليس فروقًا متساوية.', 'El teorema de Tales da razones iguales, no diferencias iguales.'),
    });
  } },
  signs: { build: rng => {
    const a = between(rng, 2, 9);
    return whoIsRight(rng, {
      context: t(`Compare (−${a})² et −${a}².`, `Compare (−${a})² and −${a}².`, `قارن (−${a})² و −${a}².`, `Compara (−${a})² y −${a}².`),
      a: t(`Ils sont égaux à ${a * a}.`, `Both equal ${a * a}.`, `كلاهما يساوي ${a * a}.`, `Ambos valen ${a * a}.`),
      b: S(`(−${a})² = ${a * a}, −${a}² = −${a * a}`), right: 'b',
      why: t(`Dans (−${a})², on élève −${a} au carré : (−${a}) × (−${a}) = ${a * a}. Dans −${a}², le carré porte seulement sur ${a} : −(${a} × ${a}) = −${a * a}.`, `In (−${a})², −${a} is squared: (−${a}) × (−${a}) = ${a * a}. In −${a}², only ${a} is squared: −(${a} × ${a}) = −${a * a}.`, `في (−${a})² نربع −${a}. في −${a}² المربع على ${a} فقط.`, `En (−${a})² se eleva −${a}. En −${a}² solo ${a} va al cuadrado.`),
    });
  } },
  sci: { build: rng => {
    const a = between(rng, 2, 4), b = between(rng, a + 2, 9), p = between(rng, 2, 6);
    const x = `${a} × 10⁻${sup(p)}`, y = `${b} × 10⁻${sup(p + 1)}`;
    return whoIsRight(rng, {
      context: t(`Lequel est le plus grand : ${x} ou ${y} ?`, `Which is greater: ${x} or ${y}?`, `أيهما أكبر: ${x} أم ${y}؟`, `¿Cuál es mayor: ${x} o ${y}?`),
      a: t(`${y}, car ${b} > ${a}.`, `${y}, because ${b} > ${a}.`, `${y} لأن ${b} > ${a}.`, `${y}, porque ${b} > ${a}.`),
      b: t(`${x}, car sa puissance de 10 est plus grande.`, `${x}, because its power of 10 is greater.`, `${x} لأن قوة 10 فيه أكبر.`, `${x}, porque su potencia de 10 es mayor.`), right: 'b',
      why: t(`En notation scientifique, on compare d’abord les puissances de 10 : 10⁻${sup(p)} = 10 × 10⁻${sup(p + 1)}. Donc ${x} = ${a * 10} × 10⁻${sup(p + 1)} > ${y}.`, `In scientific notation, compare the powers of 10 first: 10⁻${sup(p)} = 10 × 10⁻${sup(p + 1)}. So ${x} = ${a * 10} × 10⁻${sup(p + 1)} > ${y}.`, `نقارن أولًا قوى 10: ${x} = ${a * 10} × 10⁻${sup(p + 1)} > ${y}.`, `Se comparan primero las potencias de 10: ${x} = ${a * 10} × 10⁻${sup(p + 1)} > ${y}.`),
    });
  } },
  literal: { build: rng => {
    const a = between(rng, 2, 9);
    return whoIsRight(rng, {
      context: S(`−(x − ${a}) = ?`),
      a: S(`−x − ${a}`), b: S(`−x + ${a}`), right: 'b',
      why: t(`Le signe − devant la parenthèse change le signe de chaque terme : −x et −(−${a}) = +${a}.`, `The minus sign before the bracket changes the sign of every term: −x and −(−${a}) = +${a}.`, `إشارة − أمام القوس تغيّر إشارة كل حد: −x و +${a}.`, `El signo − delante del paréntesis cambia el signo de cada término: −x y +${a}.`),
    });
  } },
  linear: { build: rng => {
    const k = between(rng, 2, 9), q = between(rng, 2, 9);
    return whoIsRight(rng, {
      context: t(`On résout −${k}x = ${k * q}.`, `We solve −${k}x = ${k * q}.`, `نحل −${k}x = ${k * q}.`, `Resolvemos −${k}x = ${k * q}.`),
      a: S(`x = −${q}`), b: S(`x = ${q}`), right: 'a',
      why: t(`On divise les deux membres par −${k} : x = ${k * q} ÷ (−${k}) = −${q}. Vérification : −${k} × (−${q}) = ${k * q}.`, `Divide both sides by −${k}: x = ${k * q} ÷ (−${k}) = −${q}. Check: −${k} × (−${q}) = ${k * q}.`, `نقسم الطرفين على −${k}: x = −${q}. تحقق: −${k} × (−${q}) = ${k * q}.`, `Se dividen ambos miembros entre −${k}: x = −${q}. Comprobación: −${k} × (−${q}) = ${k * q}.`),
    });
  } },
  powers: { build: rng => {
    const b = between(rng, 2, 9);
    return whoIsRight(rng, {
      context: S(`${b}⁰ = ?`),
      a: S('1'), b: S('0'), right: 'a',
      why: t(`${b}³ ÷ ${b}³ = ${b}³⁻³ = ${b}⁰, et un nombre divisé par lui-même vaut 1. Donc ${b}⁰ = 1.`, `${b}³ ÷ ${b}³ = ${b}³⁻³ = ${b}⁰, and a number divided by itself is 1. So ${b}⁰ = 1.`, `${b}³ ÷ ${b}³ = ${b}⁰ = 1.`, `${b}³ ÷ ${b}³ = ${b}⁰ = 1.`),
    });
  } },
  equations: { build: rng => {
    const c = between(rng, 1, 3), a = c + between(rng, 2, 4), x = between(rng, 2, 6), b = between(rng, 1, 9), d = (a - c) * x + b;
    let wrong = between(rng, 0, 2);
    if (wrong === 2 && d - b - (a - c) === x) wrong = 1;
    const lines = [
      wrong === 0 ? S(`${a}x + ${c}x = ${d} − ${b}`) : S(`${a}x − ${c}x = ${d} − ${b}`),
      wrong === 0 ? S(`${a + c}x = ${d - b}`) : wrong === 1 ? S(`${a - c}x = ${d + b}`) : S(`${a - c}x = ${d - b}`),
      wrong === 0 ? S(`x = ${fmt((d - b) / (a + c))}`) : wrong === 1 ? S(`x = ${fmt((d + b) / (a - c))}`) : S(`x = ${d - b} − ${a - c} = ${d - b - (a - c)}`),
    ];
    return findError({
      intro: t(`On résout ${a}x + ${b} = ${c}x + ${d}.`, `We solve ${a}x + ${b} = ${c}x + ${d}.`, `نحل ${a}x + ${b} = ${c}x + ${d}.`, `Resolvemos ${a}x + ${b} = ${c}x + ${d}.`),
      lines, wrong,
      why: t(`On enlève ${c}x et ${b} des deux côtés : ${a - c}x = ${d - b}, puis on divise par ${a - c} : x = ${x}.`, `Subtract ${c}x and ${b} on both sides: ${a - c}x = ${d - b}, then divide by ${a - c}: x = ${x}.`, `نطرح ${c}x و ${b} من الطرفين: ${a - c}x = ${d - b}، ثم نقسم على ${a - c}: x = ${x}.`, `Se resta ${c}x y ${b} en ambos lados: ${a - c}x = ${d - b}, luego se divide entre ${a - c}: x = ${x}.`),
    });
  } },

  // ───────────── 3e / 2nde ─────────────
  trigo: { build: rng => whoIsRight(rng, {
    context: t('Pour un angle aigu x d’un triangle rectangle, tan x = ?', 'For an acute angle x of a right triangle, tan x = ?', 'لزاوية حادة x في مثلث قائم، tan x = ؟', 'Para un ángulo agudo x de un triángulo rectángulo, ¿tan x?'),
    a: S('sin x / cos x'), b: S('cos x / sin x'), right: 'a',
    why: t('sin x / cos x = (opposé/hypoténuse) ÷ (adjacent/hypoténuse) = opposé/adjacent = tan x.', 'sin x / cos x = (opposite/hypotenuse) ÷ (adjacent/hypotenuse) = opposite/adjacent = tan x.', 'sin x / cos x = المقابل/المجاور = tan x.', 'sin x / cos x = opuesto/contiguo = tan x.'),
  }) },
  inscribed: { build: rng => {
    const n = pick(rng, [5, 6, 8, 9, 10, 12]);
    return whoIsRight(rng, {
      context: t(`Un polygone régulier à ${n} côtés est inscrit dans un cercle de centre O. Angle au centre entre deux sommets consécutifs ?`, `A regular ${n}-sided polygon is inscribed in a circle with centre O. Central angle between two consecutive vertices?`, `مضلع منتظم بـ ${n} أضلاع محاط بدائرة مركزها O. الزاوية المركزية بين رأسين متتاليين؟`, `Un polígono regular de ${n} lados está inscrito en un círculo de centro O. ¿Ángulo central entre dos vértices consecutivos?`),
      a: S(`360° ÷ ${n} = ${fmt(360 / n)}°`), b: S(`180° ÷ ${n} = ${fmt(180 / n)}°`), right: 'a',
      why: t(`Les ${n} angles au centre sont égaux et font le tour complet du point O : 360° ÷ ${n}.`, `The ${n} central angles are equal and go all the way round O: 360° ÷ ${n}.`, `الزوايا المركزية الـ ${n} متقايسة ومجموعها 360°.`, `Los ${n} ángulos centrales son iguales y suman 360°.`),
    });
  } },
  vectors: { build: rng => {
    const k = between(rng, 2, 5);
    return whoIsRight(rng, {
      context: S(`${V('AC')} = −${k} ${V('AB')}`),
      a: t('A, B et C sont alignés.', 'A, B and C are collinear.', 'A و B و C مستقيمية.', 'A, B y C están alineados.'),
      b: t('A, B et C ne sont pas alignés, car le coefficient est négatif.', 'A, B and C are not collinear, because the coefficient is negative.', 'A و B و C غير مستقيمية لأن المعامل سالب.', 'A, B y C no están alineados porque el coeficiente es negativo.'), right: 'a',
      why: t(`Les vecteurs ${V('AC')} et ${V('AB')} sont colinéaires (quel que soit le signe du coefficient) et ont le point A en commun : A, B, C sont alignés. Le signe dit seulement que C et B sont de part et d’autre de A.`, `${V('AC')} and ${V('AB')} are collinear (whatever the sign) and share point A: A, B, C are collinear. The sign only says B and C are on opposite sides of A.`, `المتجهتان مستقيميتان ولهما النقطة A مشتركة، إذن النقط مستقيمية. الإشارة تعني فقط أن B و C في جهتين مختلفتين من A.`, `Los vectores son colineales y comparten A: los puntos están alineados. El signo solo indica que B y C están a ambos lados de A.`),
    });
  } },
  affine: { build: rng => {
    const m = between(rng, 2, 5), p = between(rng, 1, 9), x0 = between(rng, 2, 6), k = m * x0 + p;
    return whoIsRight(rng, {
      context: t(`f(x) = ${m}x + ${p}. Antécédent de ${k} par f ?`, `f(x) = ${m}x + ${p}. Preimage of ${k} under f?`, `f(x) = ${m}x + ${p}. سابقة ${k} بالدالة f؟`, `f(x) = ${m}x + ${p}. ¿Antecedente de ${k} por f?`),
      a: t(`${m * k + p}, car on calcule f(${k}).`, `${m * k + p}, by computing f(${k}).`, `${m * k + p} لأننا نحسب f(${k}).`, `${m * k + p}, calculando f(${k}).`),
      b: t(`${x0}, car f(${x0}) = ${k}.`, `${x0}, because f(${x0}) = ${k}.`, `${x0} لأن f(${x0}) = ${k}.`, `${x0}, porque f(${x0}) = ${k}.`), right: 'b',
      why: t(`Un antécédent de ${k} est un nombre x tel que f(x) = ${k} : on résout ${m}x + ${p} = ${k}, x = ${x0}. f(${k}) est l’image de ${k}, ce n’est pas la question.`, `A preimage of ${k} is a number x with f(x) = ${k}: solve ${m}x + ${p} = ${k}, x = ${x0}. f(${k}) is the image of ${k}.`, `سابقة ${k} هي x بحيث f(x) = ${k}: x = ${x0}. أما f(${k}) فهي صورة ${k}.`, `Un antecedente de ${k} es x con f(x) = ${k}: x = ${x0}. f(${k}) es la imagen de ${k}.`),
    });
  } },
  roots: { build: rng => {
    const [a, b] = pick(rng, [[2, 8], [3, 12], [5, 20], [2, 18], [3, 27], [2, 32]] as const), r = Math.sqrt(a * b);
    return whoIsRight(rng, {
      context: S(`√${a} × √${b} = ?`),
      a: S(`√${a * b} = ${r}`), b: S(`√${a + b}`), right: 'a',
      why: t(`Pour a, b ≥ 0 : √a × √b = √(a × b). Ici √${a * b} = ${r}. On n’ajoute pas sous la racine quand on multiplie.`, `For a, b ≥ 0: √a × √b = √(a × b). Here √${a * b} = ${r}. You do not add under the root when multiplying.`, `√a × √b = √(a × b) = √${a * b} = ${r}.`, `√a × √b = √(a × b) = √${a * b} = ${r}.`),
    });
  } },
  identities: { build: rng => {
    const k = between(rng, 1, 9), n = 100 + k;
    return whoIsRight(rng, {
      context: t(`Calcul mental : ${n}² = ?`, `Mental arithmetic: ${n}² = ?`, `حساب ذهني: ${n}² = ؟`, `Cálculo mental: ${n}² = ?`),
      a: S(`100² + ${k}² = ${10000 + k * k}`), b: S(`100² + 2 × 100 × ${k} + ${k}² = ${n * n}`), right: 'b',
      why: t(`(a + b)² = a² + 2ab + b² : on n’oublie pas le double produit 2 × 100 × ${k} = ${200 * k}.`, `(a + b)² = a² + 2ab + b²: do not forget the cross term 2 × 100 × ${k} = ${200 * k}.`, `(a + b)² = a² + 2ab + b²: لا ننسى الجداء المضاعف ${200 * k}.`, `(a + b)² = a² + 2ab + b²: no olvides el doble producto ${200 * k}.`),
    });
  } },
  inequalities: { build: rng => {
    const k = between(rng, 2, 9);
    return whoIsRight(rng, {
      context: t(`On résout x² > ${k * k}.`, `We solve x² > ${k * k}.`, `نحل x² > ${k * k}.`, `Resolvemos x² > ${k * k}.`),
      a: S(`x > ${k}`), b: S(`x < −${k} ou x > ${k}`), right: 'b',
      why: t(`Les nombres négatifs comptent aussi : (−${k + 1})² = ${(k + 1) ** 2} > ${k * k}. x² > ${k * k} équivaut à |x| > ${k}.`, `Negative numbers count too: (−${k + 1})² = ${(k + 1) ** 2} > ${k * k}. x² > ${k * k} means |x| > ${k}.`, `الأعداد السالبة أيضًا: (−${k + 1})² = ${(k + 1) ** 2} > ${k * k}.`, `Los negativos también: (−${k + 1})² = ${(k + 1) ** 2} > ${k * k}.`),
    });
  } },
  solids: { build: rng => {
    const r = pick(rng, [2, 4, 5, 6]);
    return whoIsRight(rng, {
      context: t(`Volume d’une boule de rayon ${r} cm ?`, `Volume of a ball of radius ${r} cm?`, `حجم كرة شعاعها ${r} سم؟`, `¿Volumen de una bola de radio ${r} cm?`),
      a: S(`4/3 × π × ${r}³ ≈ ${fmt(4 / 3 * Math.PI * r ** 3)} cm³`), b: S(`4 × π × ${r}² ≈ ${fmt(4 * Math.PI * r * r)} cm³`), right: 'a',
      why: t('Le volume d’une boule est 4/3 π r³ (cm³, une longueur au cube). 4 π r² est l’aire de la sphère (cm²).', 'The volume of a ball is 4/3 π r³ (cm³, a length cubed). 4 π r² is the area of the sphere (cm²).', 'حجم الكرة 4/3 π r³ أما 4 π r² فهي مساحة الفلكة.', 'El volumen de la bola es 4/3 π r³; 4 π r² es el área de la esfera.'),
    });
  } },
  systems: { build: rng => {
    const s = between(rng, 2, 9);
    return whoIsRight(rng, {
      context: t(`Système : x + y = ${s} et 2x + 2y = ${2 * s + 1}.`, `System: x + y = ${s} and 2x + 2y = ${2 * s + 1}.`, `النظمة: x + y = ${s} و 2x + 2y = ${2 * s + 1}.`, `Sistema: x + y = ${s} y 2x + 2y = ${2 * s + 1}.`),
      a: t('Il n’a aucune solution.', 'It has no solution.', 'ليس لها أي حل.', 'No tiene solución.'),
      b: t('Il a une infinité de solutions.', 'It has infinitely many solutions.', 'لها ما لا نهاية من الحلول.', 'Tiene infinitas soluciones.'), right: 'a',
      why: t(`La 2e équation donne x + y = ${fmt(s + 0.5)}, incompatible avec x + y = ${s} : les deux droites sont parallèles et distinctes.`, `The 2nd equation gives x + y = ${fmt(s + 0.5)}, which contradicts x + y = ${s}: the two lines are parallel and distinct.`, `المعادلة الثانية تعطي x + y = ${fmt(s + 0.5)}: المستقيمان متوازيان ومختلفان.`, `La 2.ª ecuación da x + y = ${fmt(s + 0.5)}: las rectas son paralelas y distintas.`),
    });
  } },
  intervals: { build: rng => {
    const a = between(rng, -5, 0), c = a + between(rng, 1, 3), b = c + between(rng, 1, 3), d = b + between(rng, 1, 3);
    return whoIsRight(rng, {
      context: S(`[${neg(a)} ; ${b}] ∪ [${neg(c)} ; ${d}] = ?`),
      a: S(`[${neg(a)} ; ${d}]`), b: S(`[${neg(c)} ; ${b}]`), right: 'a',
      why: t(`La réunion contient les nombres qui sont dans l’un OU l’autre intervalle : de ${neg(a)} à ${d}. [${neg(c)} ; ${b}] est l’intersection (dans les deux à la fois).`, `The union holds numbers in one OR the other: from ${neg(a)} to ${d}. [${neg(c)}; ${b}] is the intersection (in both).`, `الاتحاد يضم الأعداد التي في أحدهما: من ${neg(a)} إلى ${d}. أما [${neg(c)} ; ${b}] فهو التقاطع.`, `La unión contiene los números de uno U otro: de ${neg(a)} a ${d}. [${neg(c)} ; ${b}] es la intersección.`),
    });
  } },
  reference: { build: rng => {
    const k = between(rng, 2, 5);
    return whoIsRight(rng, {
      context: S(`(−${k})³ = ?`),
      a: S(`−${k ** 3}`), b: S(`${k ** 3}`), right: 'a',
      why: t(`(−${k})³ = (−${k}) × (−${k}) × (−${k}) : trois facteurs négatifs, le produit est négatif. La fonction cube garde le signe : x³ < 0 quand x < 0.`, `(−${k})³ = (−${k}) × (−${k}) × (−${k}): three negative factors, negative product. The cube function keeps the sign.`, `ثلاثة عوامل سالبة: الجداء سالب. دالة المكعب تحافظ على الإشارة.`, `Tres factores negativos: el producto es negativo. La función cubo conserva el signo.`),
    });
  } },
  signtable: { build: rng => {
    const a = between(rng, 1, 5), b = a + between(rng, 1, 4);
    return whoIsRight(rng, {
      context: t(`Dans le tableau de signes de (x − ${a}) / (x − ${b}), que met-on en x = ${b} ?`, `In the sign table of (x − ${a}) / (x − ${b}), what goes at x = ${b}?`, `في جدول إشارة (x − ${a}) / (x − ${b})، ماذا نضع عند x = ${b}؟`, `En la tabla de signos de (x − ${a}) / (x − ${b}), ¿qué se pone en x = ${b}?`),
      a: t('Un 0, car x − ' + b + ' s’annule.', 'A 0, because x − ' + b + ' is zero.', '0 لأن x − ' + b + ' ينعدم.', 'Un 0, porque x − ' + b + ' se anula.'),
      b: t('Une double barre : la valeur est interdite.', 'A double bar: the value is forbidden.', 'خطان: القيمة ممنوعة.', 'Una doble barra: el valor está prohibido.'), right: 'b',
      why: t(`On ne divise pas par 0 : en x = ${b} le quotient n’existe pas (double barre). Il s’annule seulement en x = ${a}, où le numérateur vaut 0.`, `You cannot divide by 0: at x = ${b} the quotient does not exist (double bar). It is zero only at x = ${a}.`, `لا نقسم على 0: عند x = ${b} الخارج غير معرف. ينعدم فقط عند x = ${a}.`, `No se divide entre 0: en x = ${b} el cociente no existe. Se anula solo en x = ${a}.`),
    });
  } },
  lineeq: { build: rng => {
    const x1 = between(rng, 2, 9), y1 = between(rng, -4, 4), y2 = y1 + between(rng, 1, 5);
    return whoIsRight(rng, {
      context: t(`Équation de la droite (AB), avec A(${x1} ; ${neg(y1)}) et B(${x1} ; ${neg(y2)}) ?`, `Equation of line (AB), with A(${x1}; ${neg(y1)}) and B(${x1}; ${neg(y2)})?`, `معادلة المستقيم (AB) حيث A(${x1} ; ${neg(y1)}) و B(${x1} ; ${neg(y2)})؟`, `¿Ecuación de la recta (AB), con A(${x1} ; ${neg(y1)}) y B(${x1} ; ${neg(y2)})?`),
      a: S(`x = ${x1}`), b: S(`y = ${x1}`), right: 'a',
      why: t(`A et B ont la même abscisse ${x1} : la droite est verticale, ses points vérifient x = ${x1}. Elle n’a pas de coefficient directeur.`, `A and B have the same x-coordinate ${x1}: the line is vertical, x = ${x1}. It has no slope.`, `لـ A و B نفس الأفصول ${x1}: المستقيم رأسي، x = ${x1}.`, `A y B tienen la misma abscisa ${x1}: la recta es vertical, x = ${x1}.`),
    });
  } },
  quartiles: { build: rng => {
    const m = between(rng, 8, 16);
    return whoIsRight(rng, {
      context: t(`La médiane d’une série de notes est ${m}.`, `The median of a set of marks is ${m}.`, `وسيط سلسلة نقط هو ${m}.`, `La mediana de una serie de notas es ${m}.`),
      a: t(`Au moins la moitié des notes sont inférieures ou égales à ${m}.`, `At least half of the marks are ${m} or less.`, `نصف النقط على الأقل أصغر من أو تساوي ${m}.`, `Al menos la mitad de las notas son ≤ ${m}.`),
      b: t(`La moyenne des notes est ${m}.`, `The mean mark is ${m}.`, `المعدل هو ${m}.`, `La media es ${m}.`), right: 'a',
      why: t('La médiane partage la série rangée en deux moitiés. Elle peut être très différente de la moyenne, qui dépend des valeurs extrêmes.', 'The median splits the ordered data into two halves. It can differ a lot from the mean, which depends on extreme values.', 'الوسيط يقسم السلسلة المرتبة إلى نصفين، وقد يختلف عن المعدل.', 'La mediana divide la serie ordenada en dos mitades; puede diferir mucho de la media.'),
    });
  } },
  events: { build: rng => {
    const p = between(rng, 6, 9), q = between(rng, 5, 9);
    return whoIsRight(rng, {
      context: t(`P(A) = ${fmt(p / 10)} et P(B) = ${fmt(q / 10)}. A et B peuvent-ils être incompatibles ?`, `P(A) = ${fmt(p / 10)} and P(B) = ${fmt(q / 10)}. Can A and B be mutually exclusive?`, `P(A) = ${fmt(p / 10)} و P(B) = ${fmt(q / 10)}. هل يمكن أن يكونا غير متلائمين؟`, `P(A) = ${fmt(p / 10)} y P(B) = ${fmt(q / 10)}. ¿Pueden ser incompatibles?`),
      a: t('Non, c’est impossible.', 'No, it is impossible.', 'لا، هذا مستحيل.', 'No, es imposible.'),
      b: t('Oui, si on le décide.', 'Yes, if we decide so.', 'نعم إذا قررنا ذلك.', 'Sí, si se decide así.'), right: 'a',
      why: t(`S’ils étaient incompatibles, on aurait P(A ∪ B) = ${fmt(p / 10)} + ${fmt(q / 10)} = ${fmt((p + q) / 10)} > 1, impossible pour une probabilité.`, `If they were mutually exclusive, P(A ∪ B) = ${fmt(p / 10)} + ${fmt(q / 10)} = ${fmt((p + q) / 10)} > 1, impossible.`, `لو كانا غير متلائمين لكان P(A ∪ B) = ${fmt((p + q) / 10)} > 1، وهذا مستحيل.`, `Si fueran incompatibles, P(A ∪ B) = ${fmt((p + q) / 10)} > 1, imposible.`),
    });
  } },
  unitcircle: { build: rng => {
    const [x, c] = pick(rng, [['π/3', '1/2'], ['π/6', '√3/2'], ['π/4', '√2/2']] as const);
    const y = x === 'π/3' ? '2π/3' : x === 'π/6' ? '5π/6' : '3π/4';
    return whoIsRight(rng, {
      context: S(`cos(${x}) = ${c}. cos(${y}) = ?`),
      a: S(c), b: S(`−${c}`), right: 'b',
      why: t(`${y} = π − ${x} : les deux points du cercle sont symétriques par rapport à l’axe des ordonnées, donc cos(π − x) = −cos x.`, `${y} = π − ${x}: the two points are symmetric about the y-axis, so cos(π − x) = −cos x.`, `${y} = π − ${x}: cos(π − x) = −cos x.`, `${y} = π − ${x}: cos(π − x) = −cos x.`),
    });
  } },

  // ───────────── 1re / Terminale ─────────────
  seq: { build: rng => {
    const k = between(rng, 1, 9);
    return whoIsRight(rng, {
      context: t(`(vₙ) est géométrique de raison ${fmt(k / 10)} et v₀ = 5. Limite de (vₙ) ?`, `(vₙ) is geometric with ratio ${fmt(k / 10)} and v₀ = 5. Limit of (vₙ)?`, `(vₙ) هندسية أساسها ${fmt(k / 10)} و v₀ = 5. نهايتها؟`, `(vₙ) es geométrica de razón ${fmt(k / 10)} y v₀ = 5. ¿Límite?`),
      a: S('0'), b: S('+∞'), right: 'a',
      why: t(`vₙ = 5 × ${fmt(k / 10)}ⁿ et, si 0 < q < 1, qⁿ tend vers 0 : on multiplie sans cesse par un nombre plus petit que 1.`, `vₙ = 5 × ${fmt(k / 10)}ⁿ and, if 0 < q < 1, qⁿ tends to 0.`, `إذا كان 0 < q < 1 فإن qⁿ تؤول إلى 0.`, `Si 0 < q < 1, qⁿ tiende a 0.`),
    });
  } },
  deriv: { build: rng => {
    const k = between(rng, 1, 9);
    return whoIsRight(rng, {
      context: S(`f(x) = x² (x + ${k}). f′(x) = ?`),
      a: S(`2x (x + ${k}) + x²`), b: S('2x × 1 = 2x'), right: 'a',
      why: t('(uv)′ = u′v + uv′ : la dérivée d’un produit n’est pas le produit des dérivées. Ici u = x², v = x + ' + k + '.', '(uv)′ = u′v + uv′: the derivative of a product is not the product of the derivatives.', '(uv)′ = u′v + uv′: مشتقة الجداء ليست جداء المشتقات.', '(uv)′ = u′v + uv′: la derivada de un producto no es el producto de las derivadas.'),
    });
  } },
  proba: { build: rng => {
    const a = pick(rng, [2, 3, 4, 6, 7, 8]), b = between(rng, 1, 9);
    let c = between(rng, 1, 9); if (c === b) c = b === 9 ? 8 : b + 1;
    const total = (a * b + (10 - a) * c) / 100;
    return whoIsRight(rng, {
      context: t(`P(A) = ${fmt(a / 10)}, P_A(B) = ${fmt(b / 10)}, P_Ā(B) = ${fmt(c / 10)}. P(B) = ?`, `P(A) = ${fmt(a / 10)}, P_A(B) = ${fmt(b / 10)}, P_Ā(B) = ${fmt(c / 10)}. P(B) = ?`, `P(A) = ${fmt(a / 10)}، P_A(B) = ${fmt(b / 10)}، P_Ā(B) = ${fmt(c / 10)}. P(B) = ؟`, `P(A) = ${fmt(a / 10)}, P_A(B) = ${fmt(b / 10)}, P_Ā(B) = ${fmt(c / 10)}. ¿P(B)?`),
      a: S(`(${fmt(b / 10)} + ${fmt(c / 10)}) ÷ 2 = ${fmt((b + c) / 20)}`), b: S(`${fmt(a / 10)} × ${fmt(b / 10)} + ${fmt(1 - a / 10)} × ${fmt(c / 10)} = ${fmt(total)}`), right: 'b',
      why: t('Formule des probabilités totales : on suit les deux branches de l’arbre qui mènent à B et on ajoute les produits. La moyenne simple oublie que A et Ā n’ont pas le même poids.', 'Law of total probability: follow both branches leading to B and add the products. A plain average forgets that A and Ā do not weigh the same.', 'قانون الاحتمالات الكلية: نجمع جداءات الفرعين المؤديين إلى B.', 'Probabilidades totales: se suman los productos de las dos ramas que llevan a B.'),
    });
  } },
  quadratic: { build: rng => {
    const b = between(rng, 1, 4), c = Math.floor(b * b / 4) + between(rng, 1, 5), delta = b * b - 4 * c;
    return whoIsRight(rng, {
      context: S(`x² + ${b}x + ${c} = 0. Δ = ${neg(delta)}.`),
      a: t('L’équation n’a pas de solution réelle.', 'The equation has no real solution.', 'المعادلة ليس لها حل حقيقي.', 'La ecuación no tiene solución real.'),
      b: t('Elle a deux solutions, car Δ ≠ 0.', 'It has two solutions, because Δ ≠ 0.', 'لها حلان لأن Δ ≠ 0.', 'Tiene dos soluciones, porque Δ ≠ 0.'), right: 'a',
      why: t('Δ > 0 : deux solutions ; Δ = 0 : une seule ; Δ < 0 : aucune solution réelle (on ne peut pas prendre √Δ).', 'Δ > 0: two solutions; Δ = 0: one; Δ < 0: no real solution (√Δ does not exist).', 'Δ < 0: لا حل حقيقي.', 'Δ < 0: ninguna solución real.'),
    });
  } },
  expo: { build: rng => {
    const k = between(rng, 2, 9);
    return whoIsRight(rng, {
      context: S(`e⁻${sup(k)} < 0 ?`),
      a: t('Oui, car l’exposant est négatif.', 'Yes, because the exponent is negative.', 'نعم لأن الأس سالب.', 'Sí, porque el exponente es negativo.'),
      b: t(`Non : e⁻${sup(k)} = 1/e${sup(k)} > 0.`, `No: e⁻${sup(k)} = 1/e${sup(k)} > 0.`, `لا: e⁻${sup(k)} = 1/e${sup(k)} > 0.`, `No: e⁻${sup(k)} = 1/e${sup(k)} > 0.`), right: 'b',
      why: t('Pour tout réel x, eˣ > 0. Un exposant négatif donne un nombre entre 0 et 1, jamais un nombre négatif.', 'For every real x, eˣ > 0. A negative exponent gives a number between 0 and 1, never a negative one.', 'لكل x حقيقي eˣ > 0.', 'Para todo x real, eˣ > 0.'),
    });
  } },
  scalar: { build: rng => whoIsRight(rng, {
    context: S(`‖${V('u')} + ${V('v')}‖² = ?`),
    a: S(`‖${V('u')}‖² + 2 ${V('u')} · ${V('v')} + ‖${V('v')}‖²`), b: S(`‖${V('u')}‖² + ‖${V('v')}‖²`), right: 'a',
    why: t(`On développe comme (a + b)² : le terme 2 ${V('u')} · ${V('v')} ne disparaît que si les vecteurs sont orthogonaux (théorème de Pythagore).`, `Expand like (a + b)²: the term 2 ${V('u')} · ${V('v')} vanishes only if the vectors are orthogonal (Pythagoras).`, `ننشر مثل (a + b)²: الحد 2 ${V('u')} · ${V('v')} ينعدم فقط إذا كانت المتجهتان متعامدتين.`, `Se desarrolla como (a + b)²: el término 2 ${V('u')} · ${V('v')} solo se anula si son ortogonales.`),
  }) },
  trigfn: { build: rng => whoIsRight(rng, {
    context: S('(cos x)′ = ?'),
    a: S('−sin x'), b: S('sin x'), right: 'a',
    why: t('(cos x)′ = −sin x et (sin x)′ = cos x. Vérifie en 0 < x < π/2 : cos décroît, sa dérivée est négative.', '(cos x)′ = −sin x and (sin x)′ = cos x. Check on 0 < x < π/2: cos decreases, so its derivative is negative.', '(cos x)′ = −sin x: cos تناقصية على ]0 ; π/2[.', '(cos x)′ = −sen x: cos decrece en ]0 ; π/2[.'),
  }) },
  limits: { build: rng => whoIsRight(rng, {
    context: S('lim (x → +∞) eˣ / x = ?'),
    a: t('+∞ (croissances comparées)', '+∞ (comparative growth)', '+∞ (المقارنة بين النمو)', '+∞ (crecimientos comparados)'),
    b: t('1, car ∞/∞ = 1', '1, because ∞/∞ = 1', '1 لأن ∞/∞ = 1', '1, porque ∞/∞ = 1'), right: 'a',
    why: t('∞/∞ est une forme indéterminée, pas 1. L’exponentielle l’emporte sur toute puissance de x : eˣ/x → +∞.', '∞/∞ is an indeterminate form, not 1. The exponential beats any power of x: eˣ/x → +∞.', '∞/∞ شكل غير محدد. الأسية تتغلب على x: eˣ/x → +∞.', '∞/∞ es indeterminado. La exponencial gana: eˣ/x → +∞.'),
  }) },
  ln: { build: rng => {
    const a = between(rng, 2, 5), b = between(rng, 3, 9);
    return whoIsRight(rng, {
      context: S(`ln(${a} + ${b}) = ?`),
      a: S(`ln ${a} + ln ${b}`), b: S(`ln ${a + b}`), right: 'b',
      why: t(`ln transforme les produits en sommes : ln ${a} + ln ${b} = ln ${a * b}, pas ln ${a + b}. ln(${a} + ${b}) ne se simplifie pas : c’est ln ${a + b}.`, `ln turns products into sums: ln ${a} + ln ${b} = ln ${a * b}, not ln ${a + b}.`, `ln ${a} + ln ${b} = ln ${a * b} وليس ln ${a + b}.`, `ln ${a} + ln ${b} = ln ${a * b}, no ln ${a + b}.`),
    });
  } },
  integral: { build: rng => {
    const k = between(rng, 2, 9), a = between(rng, 2, 6);
    return whoIsRight(rng, {
      context: S(`∫₀^${a} ${k} dx = ?`),
      a: S(`${k * a}`), b: S(`${k}`), right: 'a',
      why: t(`L’aire sous la droite y = ${k}, entre 0 et ${a}, est un rectangle ${a} × ${k} = ${k * a}. Une primitive de ${k} est ${k}x.`, `The area under y = ${k} from 0 to ${a} is a ${a} × ${k} rectangle = ${k * a}. An antiderivative of ${k} is ${k}x.`, `المساحة مستطيل ${a} × ${k} = ${k * a}.`, `El área es un rectángulo ${a} × ${k} = ${k * a}.`),
    });
  } },
  space: { build: rng => whoIsRight(rng, {
    context: t('Trois points de l’espace définissent-ils toujours un plan ?', 'Do three points in space always define a plane?', 'هل تحدد ثلاث نقط في الفضاء مستوى دائمًا؟', '¿Tres puntos del espacio definen siempre un plano?'),
    a: t('Oui, toujours.', 'Yes, always.', 'نعم، دائمًا.', 'Sí, siempre.'),
    b: t('Seulement s’ils ne sont pas alignés.', 'Only if they are not collinear.', 'فقط إذا لم تكن مستقيمية.', 'Solo si no están alineados.'), right: 'b',
    why: t('Trois points alignés appartiennent à une infinité de plans (tous ceux qui contiennent leur droite). Trois points non alignés définissent un unique plan.', 'Three collinear points lie in infinitely many planes. Three non-collinear points define a unique plane.', 'ثلاث نقط مستقيمية تنتمي إلى ما لا نهاية من المستويات.', 'Tres puntos alineados están en infinitos planos.'),
  }) },
  counting: { build: rng => {
    const k = between(rng, 2, 5);
    return whoIsRight(rng, {
      context: t(`Combien de codes de ${k} chiffres (de 0 à 9, répétitions permises) ?`, `How many ${k}-digit codes (0 to 9, repeats allowed)?`, `كم رمزًا من ${k} أرقام (من 0 إلى 9 مع التكرار)؟`, `¿Cuántos códigos de ${k} cifras (de 0 a 9, con repetición)?`),
      a: S(`10${sup(k)} = ${10 ** k}`), b: S(`10 × ${k} = ${10 * k}`), right: 'a',
      why: t(`10 choix pour le 1er chiffre, ET 10 pour le 2e, etc. : on multiplie, 10 × 10 × … (${k} fois) = 10${sup(k)}.`, `10 choices for the 1st digit AND 10 for the 2nd, etc.: multiply, 10 × 10 × … (${k} times) = 10${sup(k)}.`, `10 اختيارات لكل رقم: 10${sup(k)}.`, `10 opciones por cifra: 10${sup(k)}.`),
    });
  } },
  diffeq: { build: rng => {
    const a = between(rng, 2, 5), y0 = between(rng, 2, 9);
    return whoIsRight(rng, {
      context: t(`Solution de y′ = ${a}y telle que y(0) = ${y0} ?`, `Solution of y′ = ${a}y with y(0) = ${y0}?`, `حل y′ = ${a}y بحيث y(0) = ${y0}؟`, `¿Solución de y′ = ${a}y con y(0) = ${y0}?`),
      a: S(`y = ${y0} e${sup(a)}ˣ`), b: S(`y = e${sup(a)}ˣ + ${y0 - 1}`), right: 'a',
      why: t(`Les solutions de y′ = ${a}y sont y = C e${sup(a)}ˣ ; y(0) = C = ${y0}. L’autre fonction vaut bien ${y0} en 0 mais sa dérivée ${a}e${sup(a)}ˣ n’est pas égale à ${a}y.`, `Solutions of y′ = ${a}y are y = C e${sup(a)}ˣ; y(0) = C = ${y0}. The other function equals ${y0} at 0, but its derivative is not ${a}y.`, `حلول y′ = ${a}y هي C e${sup(a)}ˣ و C = ${y0}.`, `Las soluciones son C e${sup(a)}ˣ y C = ${y0}.`),
    });
  } },
  complex: { build: rng => {
    const a = between(rng, 1, 6), b = between(rng, 1, 6);
    return whoIsRight(rng, {
      context: S(`(${a} + ${b}i)(${a} − ${b}i) = ?`),
      a: S(`${a}² − ${b}² = ${a * a - b * b}`), b: S(`${a}² + ${b}² = ${a * a + b * b}`), right: 'b',
      why: t(`(${a} + ${b}i)(${a} − ${b}i) = ${a}² − (${b}i)² = ${a * a} − ${b * b} × i² = ${a * a} + ${b * b}, car i² = −1. C’est |z|².`, `(${a} + ${b}i)(${a} − ${b}i) = ${a}² − (${b}i)² = ${a * a} + ${b * b}, because i² = −1. It is |z|².`, `لأن i² = −1 نحصل على ${a * a + b * b} = |z|².`, `Como i² = −1, se obtiene ${a * a + b * b} = |z|².`),
    });
  } },
  twovar: { build: rng => {
    const r = between(rng, 85, 98);
    return whoIsRight(rng, {
      context: t(`Le coefficient de corrélation entre x et y vaut −0,${r}.`, `The correlation coefficient between x and y is −0.${r}.`, `معامل الارتباط بين x و y هو −0,${r}.`, `El coeficiente de correlación entre x e y es −0,${r}.`),
      a: t('Liaison linéaire forte : y diminue quand x augmente.', 'Strong linear link: y decreases as x increases.', 'ارتباط خطي قوي: y يتناقص عندما يتزايد x.', 'Relación lineal fuerte: y disminuye cuando x aumenta.'),
      b: t('Pas de lien, car le coefficient est négatif.', 'No link, because the coefficient is negative.', 'لا علاقة لأن المعامل سالب.', 'Ninguna relación, porque el coeficiente es negativo.'), right: 'a',
      why: t('C’est |r| proche de 1 qui indique une liaison linéaire forte ; le signe en donne le sens (négatif : décroissante). Pas de lien linéaire : r proche de 0.', '|r| close to 1 means a strong linear link; the sign gives the direction (negative: decreasing). No linear link: r close to 0.', '|r| قريب من 1 يعني ارتباطًا قويًا، والإشارة تعطي الاتجاه.', '|r| cercano a 1 indica relación fuerte; el signo da el sentido.'),
    });
  } },
  congru: { build: rng => {
    const m = between(rng, 5, 9), r = between(rng, Math.ceil(m / 2), m - 1);
    return whoIsRight(rng, {
      context: t(`a ≡ ${r} [${m}]. Reste de la division de 2a par ${m} ?`, `a ≡ ${r} [${m}]. Remainder of 2a divided by ${m}?`, `a ≡ ${r} [${m}]. باقي قسمة 2a على ${m}؟`, `a ≡ ${r} [${m}]. ¿Resto de 2a entre ${m}?`),
      a: S(`${2 * r}`), b: S(`${2 * r - m}`), right: 'b',
      why: t(`2a ≡ ${2 * r} [${m}], mais un reste est entre 0 et ${m - 1} : ${2 * r} = ${m} + ${2 * r - m}, donc le reste est ${2 * r - m}.`, `2a ≡ ${2 * r} [${m}], but a remainder is between 0 and ${m - 1}: ${2 * r} = ${m} + ${2 * r - m}, so it is ${2 * r - m}.`, `2a ≡ ${2 * r} [${m}] لكن الباقي بين 0 و ${m - 1}: الباقي ${2 * r - m}.`, `2a ≡ ${2 * r} [${m}], pero el resto está entre 0 y ${m - 1}: es ${2 * r - m}.`),
    });
  } },
  structures: { build: rng => whoIsRight(rng, {
    context: t('(ℤ, ×) est-il un groupe ?', 'Is (ℤ, ×) a group?', 'هل (ℤ، ×) زمرة؟', '¿Es (ℤ, ×) un grupo?'),
    a: t('Non : 2 n’a pas d’inverse dans ℤ.', 'No: 2 has no inverse in ℤ.', 'لا: 2 ليس له مقلوب في ℤ.', 'No: 2 no tiene inverso en ℤ.'),
    b: t('Oui : 1 est l’élément neutre.', 'Yes: 1 is the identity element.', 'نعم: 1 هو العنصر المحايد.', 'Sí: 1 es el elemento neutro.'), right: 'a',
    why: t('Avoir un neutre ne suffit pas : chaque élément doit avoir un symétrique. 2 × x = 1 n’a pas de solution entière (x = 1/2 ∉ ℤ).', 'Having an identity is not enough: every element needs an inverse. 2 × x = 1 has no integer solution.', 'لا يكفي وجود عنصر محايد: يجب أن يكون لكل عنصر مماثل.', 'No basta con un neutro: cada elemento necesita un simétrico.'),
  }) },
};
