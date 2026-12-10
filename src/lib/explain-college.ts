// Niveau « Expliquer » — collège (6e à 4e, et 1re–2e années du collège marocain).
// Chaque question juge un raisonnement : « Qui a raison ? », « La bonne justification », « Où est l'erreur ? ».
import { fmt, t } from './skill-kit';
import type { FigureKind } from './figures';
import { between, findError, justify, same, whoIsRight, type ExplainTemplate } from './explain-kit';

const S = same;

export const EXPLAIN_COLLEGE: Partial<Record<FigureKind, ExplainTemplate[]>> = {
  // ───────────── Fractions ─────────────
  fractions: [
    { skill: 'frac-add-subtract', build: rng => {
      const b = between(rng, 2, 5), d = b + between(rng, 1, 3), a = between(rng, 1, b - 1), c = between(rng, 1, d - 1);
      const num = a * d + c * b, den = b * d;
      return whoIsRight(rng, {
        context: S(`${a}/${b} + ${c}/${d} = ?`),
        a: S(`${a}/${b} + ${c}/${d} = ${a + c}/${b + d}`), b: S(`${a}/${b} + ${c}/${d} = ${num}/${den}`), right: 'b',
        why: t(`On ne peut ajouter que des parts de même taille : on met au même dénominateur (${den}), puis on ajoute les numérateurs. On n’ajoute jamais les dénominateurs.`, `You can only add parts of the same size: use a common denominator (${den}), then add the numerators. Never add the denominators.`, `لا نجمع إلا أجزاء من نفس الحجم: نوحّد المقامات (${den}) ثم نجمع البسوط. لا نجمع المقامات أبدًا.`, `Solo se suman partes del mismo tamaño: se busca un denominador común (${den}) y se suman los numeradores. Nunca se suman los denominadores.`),
      });
    } },
    { skill: 'frac-equivalent', build: rng => {
      const a = between(rng, 1, 4), b = a + between(rng, 1, 4), k = between(rng, 2, 5);
      return justify(rng, {
        claim: t(`${a}/${b} = ${a * k}/${b * k}`, `${a}/${b} = ${a * k}/${b * k}`, `${a}/${b} = ${a * k}/${b * k}`, `${a}/${b} = ${a * k}/${b * k}`),
        right: t(`On a multiplié le numérateur et le dénominateur par le même nombre, ${k}.`, `The numerator and the denominator were multiplied by the same number, ${k}.`, `ضربنا البسط والمقام في نفس العدد ${k}.`, `Se multiplicaron el numerador y el denominador por el mismo número, ${k}.`),
        wrong: [t(`On a ajouté ${k} en haut et en bas.`, `${k} was added at the top and the bottom.`, `أضفنا ${k} إلى البسط والمقام.`, `Se sumó ${k} arriba y abajo.`), t('Les deux fractions ont des nombres plus grands, donc elles sont égales.', 'Both fractions have bigger numbers, so they are equal.', 'الكسران بأعداد أكبر، إذن هما متساويان.', 'Las dos fracciones tienen números mayores, así que son iguales.'), t('On a multiplié seulement le numérateur.', 'Only the numerator was multiplied.', 'ضربنا البسط فقط.', 'Solo se multiplicó el numerador.')],
        why: t('Une fraction ne change pas quand on multiplie (ou divise) son numérateur et son dénominateur par un même nombre non nul. Ajouter un même nombre la change.', 'A fraction does not change when its numerator and denominator are multiplied (or divided) by the same non-zero number. Adding a number changes it.', 'لا يتغير الكسر عند ضرب (أو قسمة) بسطه ومقامه في نفس العدد غير المنعدم. الإضافة تغيّره.', 'Una fracción no cambia si se multiplican (o dividen) numerador y denominador por el mismo número no nulo. Sumar la cambia.'),
      });
    } },
    { skill: 'frac-compare', build: rng => {
      const b = between(rng, 3, 5), d = b + between(rng, 1, 3);
      const a = between(rng, 1, b - 1);
      let c = between(rng, 1, d - 1);
      if (a * d === c * b) c = c === 1 ? 2 : c - 1;
      if (c >= d) c = d - 1;
      const l = d, r = b, x = a * l, y = c * r, bigger = x > y;
      const wrongLine = between(rng, 0, 2);
      const lines = [
        S(`${a}/${b} = ${wrongLine === 0 ? x + 1 : x}/${b * d}`),
        S(`${c}/${d} = ${y}/${b * d}`),
        S(`${a}/${b} ${(wrongLine === 2 ? !bigger : bigger) ? '>' : '<'} ${c}/${d}`),
      ];
      return findError({
        intro: t(`On compare ${a}/${b} et ${c}/${d}.`, `We compare ${a}/${b} and ${c}/${d}.`, `نقارن ${a}/${b} و ${c}/${d}.`, `Comparamos ${a}/${b} y ${c}/${d}.`),
        lines: wrongLine === 1 ? [lines[0]!, S(`${c}/${d} = ${y + 1}/${b * d}`), S(`${a}/${b} ${x > y + 1 ? '>' : '<'} ${c}/${d}`)] : lines,
        wrong: wrongLine,
        why: t(`Au même dénominateur ${b * d} : ${a}/${b} = ${x}/${b * d} et ${c}/${d} = ${y}/${b * d}. On compare alors les numérateurs : ${a}/${b} ${bigger ? '>' : '<'} ${c}/${d}.`, `With the common denominator ${b * d}: ${a}/${b} = ${x}/${b * d} and ${c}/${d} = ${y}/${b * d}. Then compare the numerators: ${a}/${b} ${bigger ? '>' : '<'} ${c}/${d}.`, `بالمقام المشترك ${b * d}: ${a}/${b} = ${x}/${b * d} و ${c}/${d} = ${y}/${b * d}. نقارن البسوط: ${a}/${b} ${bigger ? '>' : '<'} ${c}/${d}.`, `Con el denominador común ${b * d}: ${a}/${b} = ${x}/${b * d} y ${c}/${d} = ${y}/${b * d}. Se comparan los numeradores: ${a}/${b} ${bigger ? '>' : '<'} ${c}/${d}.`),
      });
    } },
  ],

  // ───────────── Nombres décimaux ─────────────
  decimals: [
    { build: rng => {
      const u = between(rng, 0, 4), d1 = between(rng, 5, 9), d2 = between(rng, 11, 49);
      const x = `${u},${d1}`, y = `${u},${d2}`;
      return whoIsRight(rng, {
        context: t(`Lequel est le plus grand : ${x} ou ${y} ?`, `Which is greater: ${x} or ${y}?`, `أيهما أكبر: ${x} أم ${y}؟`, `¿Cuál es mayor: ${x} o ${y}?`),
        a: t(`${y} est plus grand, car ${d2} est plus grand que ${d1}.`, `${y} is greater, because ${d2} is greater than ${d1}.`, `${y} أكبر لأن ${d2} أكبر من ${d1}.`, `${y} es mayor, porque ${d2} es mayor que ${d1}.`),
        b: t(`${x} est plus grand, car ${x} = ${u},${d1}0 et ${d1}0 > ${d2}.`, `${x} is greater, because ${x} = ${u},${d1}0 and ${d1}0 > ${d2}.`, `${x} أكبر لأن ${x} = ${u},${d1}0 و ${d1}0 > ${d2}.`, `${x} es mayor, porque ${x} = ${u},${d1}0 y ${d1}0 > ${d2}.`), right: 'b',
        why: t('On compare chiffre par chiffre après la virgule (dixièmes, puis centièmes) ; on peut ajouter des zéros à droite pour avoir le même nombre de décimales.', 'Compare digit by digit after the decimal point (tenths, then hundredths); you can add zeros on the right to get the same number of decimals.', 'نقارن رقمًا برقم بعد الفاصلة (الأعشار ثم الأجزاء من المائة)، ويمكن إضافة أصفار على اليمين.', 'Se compara cifra a cifra tras la coma (décimas, luego centésimas); se pueden añadir ceros a la derecha.'),
      });
    } },
    { build: rng => {
      const a = between(rng, 1, 9), b = between(rng, 1, 9), x = `${a},${b}`;
      return whoIsRight(rng, {
        context: S(`${x} × 10 = ?`),
        a: t(`On ajoute un zéro : ${x} × 10 = ${x}0.`, `Add a zero: ${x} × 10 = ${x}0.`, `نضيف صفرًا: ${x} × 10 = ${x}0.`, `Se añade un cero: ${x} × 10 = ${x}0.`),
        b: t(`Chaque chiffre prend une valeur dix fois plus grande : ${x} × 10 = ${a}${b}.`, `Each digit becomes worth ten times more: ${x} × 10 = ${a}${b}.`, `كل رقم تصبح قيمته عشر مرات أكبر: ${x} × 10 = ${a}${b}.`, `Cada cifra vale diez veces más: ${x} × 10 = ${a}${b}.`), right: 'b',
        why: t(`Multiplier par 10 décale chaque chiffre d’un rang vers la gauche (la virgule « recule » d’un rang). Ajouter un zéro à droite de la partie décimale ne change rien : ${x}0 = ${x}.`, `Multiplying by 10 moves each digit one place to the left. Adding a zero at the end of the decimal part changes nothing: ${x}0 = ${x}.`, `الضرب في 10 يزيح كل رقم برتبة نحو اليسار. إضافة صفر في نهاية الجزء العشري لا تغيّر شيئًا: ${x}0 = ${x}.`, `Multiplicar por 10 desplaza cada cifra un lugar a la izquierda. Añadir un cero al final de la parte decimal no cambia nada: ${x}0 = ${x}.`),
      });
    } },
    { build: rng => {
      const k = between(rng, 2, 9), x = fmt(k / 10), n = between(rng, 2, 9);
      return whoIsRight(rng, {
        context: t(`${n} × ${x} est-il plus grand que ${n} ?`, `Is ${n} × ${x} greater than ${n}?`, `هل ${n} × ${x} أكبر من ${n}؟`, `¿Es ${n} × ${x} mayor que ${n}?`),
        a: t('Oui, une multiplication rend toujours plus grand.', 'Yes, multiplying always makes bigger.', 'نعم، الضرب يكبّر دائمًا.', 'Sí, multiplicar siempre agranda.'),
        b: t(`Non : on multiplie par un nombre plus petit que 1, le résultat (${fmt(n * k / 10)}) est plus petit que ${n}.`, `No: we multiply by a number less than 1, so the result (${fmt(n * k / 10)}) is less than ${n}.`, `لا: نضرب في عدد أصغر من 1، فالنتيجة (${fmt(n * k / 10)}) أصغر من ${n}.`, `No: se multiplica por un número menor que 1, el resultado (${fmt(n * k / 10)}) es menor que ${n}.`), right: 'b',
        why: t('Multiplier par un nombre compris entre 0 et 1 donne un résultat plus petit : c’est prendre une partie du nombre.', 'Multiplying by a number between 0 and 1 gives a smaller result: it takes a part of the number.', 'الضرب في عدد بين 0 و 1 يعطي نتيجة أصغر: نأخذ جزءًا من العدد.', 'Multiplicar por un número entre 0 y 1 da un resultado menor: es tomar una parte del número.'),
      });
    } },
  ],

  // ───────────── Proportionnalité ─────────────
  proportion: [
    { build: rng => {
      const n = between(rng, 2, 5), p = between(rng, 3, 9), m = n * between(rng, 2, 3);
      return whoIsRight(rng, {
        context: t(`${n} cahiers coûtent ${p} €. Combien coûtent ${m} cahiers ?`, `${n} notebooks cost €${p}. How much do ${m} notebooks cost?`, `${n} دفاتر ثمنها ${p} دراهم. كم ثمن ${m} دفاتر؟`, `${n} cuadernos cuestan ${p} €. ¿Cuánto cuestan ${m} cuadernos?`),
        a: t(`${p * m / n} €, car il y a ${m / n} fois plus de cahiers.`, `€${p * m / n}, because there are ${m / n} times as many notebooks.`, `${p * m / n} لأن عدد الدفاتر ${m / n} مرات أكثر.`, `${p * m / n} €, porque hay ${m / n} veces más cuadernos.`),
        b: t(`${p + m - n} €, car il y a ${m - n} cahiers de plus.`, `€${p + m - n}, because there are ${m - n} more notebooks.`, `${p + m - n} لأن هناك ${m - n} دفاتر إضافية.`, `${p + m - n} €, porque hay ${m - n} cuadernos más.`), right: 'a',
        why: t('Le prix est proportionnel au nombre de cahiers : quand on multiplie la quantité, on multiplie le prix par le même nombre. Ajouter ne convient pas.', 'The price is proportional to the number of notebooks: when the quantity is multiplied, the price is multiplied by the same number. Adding does not work.', 'الثمن متناسب مع عدد الدفاتر: عند ضرب الكمية نضرب الثمن في نفس العدد. الجمع لا يصلح.', 'El precio es proporcional al número de cuadernos: si se multiplica la cantidad, se multiplica el precio por el mismo número. Sumar no sirve.'),
      });
    } },
    { build: rng => {
      const k = between(rng, 2, 6), a = between(rng, 2, 5), b = a + between(rng, 2, 5);
      return justify(rng, {
        claim: t(`Le tableau (${a} → ${a * k} ; ${b} → ${b * k}) est un tableau de proportionnalité.`, `The table (${a} → ${a * k}; ${b} → ${b * k}) is a proportional table.`, `الجدول (${a} ← ${a * k} ؛ ${b} ← ${b * k}) جدول تناسبي.`, `La tabla (${a} → ${a * k}; ${b} → ${b * k}) es de proporcionalidad.`),
        right: t(`On passe de la 1re ligne à la 2e en multipliant toujours par ${k}.`, `You always go from the 1st row to the 2nd by multiplying by ${k}.`, `ننتقل من السطر الأول إلى الثاني بالضرب دائمًا في ${k}.`, `Se pasa de la 1.ª fila a la 2.ª multiplicando siempre por ${k}.`),
        wrong: [t('Les nombres de la 2e ligne sont plus grands.', 'The numbers in the 2nd row are bigger.', 'أعداد السطر الثاني أكبر.', 'Los números de la 2.ª fila son mayores.'), t(`On ajoute toujours le même nombre.`, 'The same number is always added.', 'نضيف دائمًا نفس العدد.', 'Siempre se suma el mismo número.'), t('Les deux lignes augmentent en même temps.', 'Both rows increase together.', 'السطران يزدادان معًا.', 'Las dos filas aumentan a la vez.')],
        why: t('Un tableau est de proportionnalité quand on passe d’une ligne à l’autre en multipliant toujours par le même nombre (le coefficient). « Augmenter ensemble » ne suffit pas.', 'A table is proportional when you go from one row to the other by always multiplying by the same number (the coefficient). “Increasing together” is not enough.', 'يكون الجدول تناسبيًا إذا انتقلنا من سطر إلى آخر بالضرب دائمًا في نفس العدد (المعامل). الازدياد معًا لا يكفي.', 'Una tabla es de proporcionalidad si se pasa de una fila a la otra multiplicando siempre por el mismo número (coeficiente). «Aumentar a la vez» no basta.'),
      });
    } },
    { build: rng => {
      const p = between(rng, 2, 5) * 10, r = between(rng, 1, 3) * 10, final = p * (1 + r / 100) * (1 - r / 100);
      return whoIsRight(rng, {
        context: t(`Un article à ${p} € augmente de ${r} %, puis baisse de ${r} %.`, `An item at €${p} goes up ${r}%, then down ${r}%.`, `سلعة بـ ${p} درهمًا يرتفع ثمنها ${r}٪ ثم ينخفض ${r}٪.`, `Un artículo de ${p} € sube un ${r} % y luego baja un ${r} %.`),
        a: t(`Il revient à ${p} €.`, `It is back to €${p}.`, `يعود إلى ${p}.`, `Vuelve a ${p} €.`),
        b: t(`Il coûte ${fmt(final)} € : un peu moins qu’au départ.`, `It costs €${fmt(final)}: a little less than at first.`, `يصبح ${fmt(final)}: أقل قليلًا من البداية.`, `Cuesta ${fmt(final)} €: un poco menos que al principio.`), right: 'b',
        why: t(`La baisse de ${r} % porte sur le nouveau prix, plus grand : on retire plus qu’on n’avait ajouté. ${p} × ${fmt(1 + r / 100)} × ${fmt(1 - r / 100)} = ${fmt(final)}.`, `The ${r}% drop applies to the new, higher price, so more is removed than was added. ${p} × ${fmt(1 + r / 100)} × ${fmt(1 - r / 100)} = ${fmt(final)}.`, `الانخفاض ${r}٪ يُحسب على الثمن الجديد الأكبر. ${p} × ${fmt(1 + r / 100)} × ${fmt(1 - r / 100)} = ${fmt(final)}.`, `La bajada del ${r} % se aplica al nuevo precio, mayor. ${p} × ${fmt(1 + r / 100)} × ${fmt(1 - r / 100)} = ${fmt(final)}.`),
      });
    } },
  ],

  // ───────────── Droites et angles ─────────────
  lines: [
    { build: rng => justify(rng, {
      claim: t('(d₁) ⊥ (d) et (d₂) ⊥ (d), donc (d₁) // (d₂).', '(d₁) ⊥ (d) and (d₂) ⊥ (d), so (d₁) // (d₂).', '(d₁) ⊥ (d) و (d₂) ⊥ (d)، إذن (d₁) // (d₂).', '(d₁) ⊥ (d) y (d₂) ⊥ (d), así que (d₁) // (d₂).'),
      right: t('Deux droites perpendiculaires à une même droite sont parallèles entre elles.', 'Two lines perpendicular to the same line are parallel to each other.', 'مستقيمان عموديان على نفس المستقيم متوازيان.', 'Dos rectas perpendiculares a una misma recta son paralelas entre sí.'),
      wrong: [t('Sur le dessin, elles ne se coupent pas.', 'On the drawing, they do not cross.', 'في الرسم لا يتقاطعان.', 'En el dibujo no se cortan.'), t('Elles ont la même longueur.', 'They have the same length.', 'لهما نفس الطول.', 'Tienen la misma longitud.'), t('Elles forment un angle droit entre elles.', 'They form a right angle with each other.', 'يكوّنان زاوية قائمة بينهما.', 'Forman un ángulo recto entre ellas.')],
      why: t('On justifie avec une propriété, pas avec le dessin. Une droite n’a pas de longueur : elle est illimitée.', 'Justify with a property, not with the drawing. A line has no length: it goes on forever.', 'نبرّر بخاصية وليس بالرسم. المستقيم لا طول له لأنه غير محدود.', 'Se justifica con una propiedad, no con el dibujo. Una recta no tiene longitud: es ilimitada.'),
    }) },
    { build: rng => whoIsRight(rng, {
      context: t('Sur une figure, deux droites ne se coupent pas dans le cadre du dessin.', 'On a figure, two lines do not cross within the drawing.', 'في شكل، لا يتقاطع مستقيمان داخل إطار الرسم.', 'En una figura, dos rectas no se cortan dentro del dibujo.'),
      a: t('Elles sont donc parallèles.', 'So they are parallel.', 'إذن هما متوازيان.', 'Así que son paralelas.'),
      b: t('On ne peut pas conclure : il faut les prolonger ou le démontrer.', 'You cannot conclude: you must extend them or prove it.', 'لا يمكن الاستنتاج: يجب تمديدهما أو البرهنة.', 'No se puede concluir: hay que prolongarlas o demostrarlo.'), right: 'b',
      why: t('Une droite est illimitée : deux droites qui semblent ne pas se couper peuvent se couper plus loin. Le parallélisme se démontre.', 'A line goes on forever: two lines that seem not to cross may cross further away. Being parallel must be proved.', 'المستقيم غير محدود: قد يتقاطع مستقيمان أبعد من الرسم. التوازي يُبرهَن.', 'Una recta es ilimitada: dos rectas pueden cortarse más lejos. El paralelismo se demuestra.'),
    }) },
    { build: rng => whoIsRight(rng, {
      a: t('Le segment [AB] et la droite (AB) ont la même longueur.', 'The segment [AB] and the line (AB) have the same length.', 'القطعة [AB] والمستقيم (AB) لهما نفس الطول.', 'El segmento [AB] y la recta (AB) tienen la misma longitud.'),
      b: t('Le segment [AB] a une longueur ; la droite (AB) n’en a pas.', 'The segment [AB] has a length; the line (AB) does not.', 'للقطعة [AB] طول؛ أما المستقيم (AB) فلا.', 'El segmento [AB] tiene longitud; la recta (AB) no.'), right: 'b',
      why: t('Un segment est limité par ses deux extrémités, on peut le mesurer. Une droite se prolonge sans fin des deux côtés.', 'A segment is limited by its two endpoints, so it can be measured. A line goes on forever in both directions.', 'القطعة محدودة بطرفيها فيمكن قياسها. المستقيم يمتد بلا نهاية في الاتجاهين.', 'Un segmento está limitado por sus extremos y se puede medir. Una recta se prolonga sin fin.'),
    }) },
  ],

  // ───────────── Symétrie ─────────────
  symmetry: [
    { build: rng => whoIsRight(rng, {
      context: t('Combien d’axes de symétrie a un carré ?', 'How many lines of symmetry does a square have?', 'كم محور تماثل للمربع؟', '¿Cuántos ejes de simetría tiene un cuadrado?'),
      a: t('2 : les deux médiatrices des côtés.', '2: the two perpendicular bisectors of the sides.', '2: واسطا الأضلاع.', '2: las dos mediatrices de los lados.'),
      b: t('4 : les deux médiatrices des côtés et les deux diagonales.', '4: the two side bisectors and the two diagonals.', '4: واسطا الأضلاع والقطران.', '4: las dos mediatrices y las dos diagonales.'), right: 'b',
      why: t('Plie un carré le long d’une diagonale : les deux moitiés se superposent. Le carré a donc 4 axes.', 'Fold a square along a diagonal: both halves match. So a square has 4 lines of symmetry.', 'اطوِ المربع على قطره: ينطبق النصفان. إذن للمربع 4 محاور.', 'Dobla un cuadrado por una diagonal: las mitades coinciden. Tiene 4 ejes.'),
    }) },
    { build: rng => whoIsRight(rng, {
      context: t('Combien d’axes de symétrie a un rectangle qui n’est pas un carré ?', 'How many lines of symmetry does a rectangle that is not a square have?', 'كم محور تماثل لمستطيل ليس مربعًا؟', '¿Cuántos ejes tiene un rectángulo que no es cuadrado?'),
      a: t('4, comme le carré : ses diagonales sont aussi des axes.', '4, like the square: its diagonals are axes too.', '4 مثل المربع: قطراه محوران أيضًا.', '4, como el cuadrado: sus diagonales también son ejes.'),
      b: t('2 seulement : ses diagonales ne sont pas des axes.', 'Only 2: its diagonals are not axes.', '2 فقط: قطراه ليسا محورين.', 'Solo 2: sus diagonales no son ejes.'), right: 'b',
      why: t('Plié le long d’une diagonale, un rectangle (non carré) ne se superpose pas à lui-même : seules les médiatrices des côtés sont des axes.', 'Folded along a diagonal, a (non-square) rectangle does not match itself: only the side bisectors are axes.', 'عند طي المستطيل على قطره لا ينطبق النصفان: المحوران هما واسطا الأضلاع فقط.', 'Doblado por una diagonal, un rectángulo no cuadrado no coincide: solo las mediatrices son ejes.'),
    }) },
    { build: rng => justify(rng, {
      claim: t('Le symétrique d’un segment de 5 cm par une symétrie axiale mesure 5 cm.', 'The reflection of a 5 cm segment in a line measures 5 cm.', 'مماثل قطعة طولها 5 سم بالتماثل المحوري طوله 5 سم.', 'El simétrico de un segmento de 5 cm mide 5 cm.'),
      right: t('La symétrie axiale conserve les longueurs.', 'Reflection preserves lengths.', 'التماثل المحوري يحافظ على الأطوال.', 'La simetría axial conserva las longitudes.'),
      wrong: [t('Les deux segments sont parallèles.', 'The two segments are parallel.', 'القطعتان متوازيتان.', 'Los dos segmentos son paralelos.'), t('La figure est retournée.', 'The figure is flipped.', 'الشكل مقلوب.', 'La figura está volteada.'), t('Les deux segments sont à la même distance de l’axe.', 'Both segments are the same distance from the axis.', 'القطعتان على نفس البعد من المحور.', 'Los dos segmentos están a la misma distancia del eje.')],
      why: t('Une symétrie est un « pliage » : la figure et son image se superposent, donc longueurs, angles et aires sont conservés. Les segments ne sont pas forcément parallèles.', 'A reflection is a “fold”: the figure and its image match, so lengths, angles and areas are preserved. The segments are not necessarily parallel.', 'التماثل «طيّ»: الشكل وصورته ينطبقان، فتُحفظ الأطوال والزوايا والمساحات. القطعتان ليستا بالضرورة متوازيتين.', 'Una simetría es un «pliegue»: longitudes, ángulos y áreas se conservan. Los segmentos no son necesariamente paralelos.'),
    }) },
  ],

  // ───────────── Périmètres, aires, volumes ─────────────
  measures: [
    { build: rng => {
      const n = between(rng, 2, 9);
      return whoIsRight(rng, {
        context: S(`${n} m² = ? cm²`),
        a: S(`${n} m² = ${n * 100} cm²`), b: S(`${n} m² = ${n * 10000} cm²`), right: 'b',
        why: t('1 m = 100 cm, donc 1 m² = 100 cm × 100 cm = 10 000 cm². Pour les aires, on multiplie par 100 à chaque unité, pas par 10.', '1 m = 100 cm, so 1 m² = 100 cm × 100 cm = 10,000 cm². For areas, multiply by 100 for each unit, not by 10.', '1 م = 100 سم، إذن 1 م² = 100 × 100 = 10000 سم². في المساحات نضرب في 100 لكل وحدة.', '1 m = 100 cm, así que 1 m² = 100 × 100 = 10 000 cm². Para áreas se multiplica por 100 en cada unidad.'),
      });
    } },
    { build: rng => {
      const L = between(rng, 4, 9), l = between(rng, 2, L - 1);
      return whoIsRight(rng, {
        context: t(`Périmètre d’un rectangle de ${L} cm sur ${l} cm ?`, `Perimeter of a ${L} cm by ${l} cm rectangle?`, `محيط مستطيل بعداه ${L} سم و ${l} سم؟`, `¿Perímetro de un rectángulo de ${L} cm por ${l} cm?`),
        a: S(`${L} × ${l} = ${L * l} cm`), b: S(`2 × (${L} + ${l}) = ${2 * (L + l)} cm`), right: 'b',
        why: t(`Le périmètre est la longueur du tour : on ajoute les 4 côtés. ${L} × ${l} = ${L * l} est l’aire, en cm².`, `The perimeter is the distance around: add the 4 sides. ${L} × ${l} = ${L * l} is the area, in cm².`, `المحيط طول الدورة: نجمع الأضلاع الأربعة. ${L} × ${l} = ${L * l} هي المساحة بـ سم².`, `El perímetro es la longitud del contorno: se suman los 4 lados. ${L} × ${l} = ${L * l} es el área, en cm².`),
      });
    } },
    { build: rng => {
      const k = between(rng, 2, 9), d = between(rng, 1, 9), x = `${k},${d}`, m = (k * 10 + d) * 100, wrong = between(rng, 0, 1) === 0 ? 2 : -1;
      return findError({
        intro: t(`On convertit ${x} km en mètres.`, `We convert ${x} km into metres.`, `نحوّل ${x} كم إلى أمتار.`, `Convertimos ${x} km en metros.`),
        lines: [S('1 km = 1 000 m'), S(`${x} km = ${x} × 1 000 m`), S(`${x} km = ${wrong === 2 ? m / 10 : m} m`)],
        wrong,
        why: t(`${x} × 1 000 = ${m} : chaque chiffre gagne trois rangs.`, `${x} × 1,000 = ${m}: each digit moves three places.`, `${x} × 1000 = ${m}: كل رقم ينتقل ثلاث رتب.`, `${x} × 1000 = ${m}: cada cifra avanza tres lugares.`),
      });
    } },
  ],

  // ───────────── Tableaux et graphiques ─────────────
  data: [
    { build: rng => whoIsRight(rng, {
      context: t('Dans un diagramme en barres des sports préférés de la classe…', 'In a bar chart of the class’s favourite sports…', 'في مخطط بالأعمدة للرياضات المفضلة في القسم…', 'En un diagrama de barras de los deportes favoritos de la clase…'),
      a: t('La barre la plus haute est le sport au nom le plus long.', 'The tallest bar is the sport with the longest name.', 'العمود الأعلى هو الرياضة ذات الاسم الأطول.', 'La barra más alta es el deporte con el nombre más largo.'),
      b: t('La barre la plus haute est le sport choisi par le plus d’élèves.', 'The tallest bar is the sport chosen by the most pupils.', 'العمود الأعلى هو الرياضة التي اختارها أكبر عدد من التلاميذ.', 'La barra más alta es el deporte elegido por más alumnos.'), right: 'b',
      why: t('La hauteur d’une barre représente l’effectif : le nombre de personnes qui ont donné cette réponse.', 'The height of a bar shows the frequency: how many people gave that answer.', 'ارتفاع العمود يمثل التكرار: عدد من أعطى هذا الجواب.', 'La altura de la barra es la frecuencia: cuántas personas dieron esa respuesta.'),
    }) },
    { build: rng => {
      const total = pickTotal(between(rng, 0, 2)), part = total * between(rng, 1, 4) / 5;
      return whoIsRight(rng, {
        context: t(`${part} élèves sur ${total} viennent à pied.`, `${part} pupils out of ${total} walk to school.`, `${part} تلميذًا من ${total} يأتون مشيًا.`, `${part} alumnos de ${total} vienen a pie.`),
        a: t(`Cela fait ${part} %.`, `That is ${part}%.`, `أي ${part}٪.`, `Es un ${part} %.`),
        b: t(`Cela fait ${part * 100 / total} %.`, `That is ${part * 100 / total}%.`, `أي ${part * 100 / total}٪.`, `Es un ${part * 100 / total} %.`), right: 'b',
        why: t(`Un pourcentage compare à 100 : ${part}/${total} = ${part * 100 / total}/100. Ce n’est le même nombre que si le total vaut 100.`, `A percentage compares to 100: ${part}/${total} = ${part * 100 / total}/100. It is the same number only if the total is 100.`, `النسبة المئوية مقارنة بـ 100: ${part}/${total} = ${part * 100 / total}/100.`, `Un porcentaje compara con 100: ${part}/${total} = ${part * 100 / total}/100.`),
      });
    } },
    { build: rng => whoIsRight(rng, {
      context: t('Sur un graphique, l’axe vertical commence à 90 au lieu de 0.', 'On a graph, the vertical axis starts at 90 instead of 0.', 'في مبيان، يبدأ المحور العمودي من 90 بدل 0.', 'En un gráfico, el eje vertical empieza en 90 y no en 0.'),
      a: t('Une barre deux fois plus haute veut toujours dire une valeur deux fois plus grande.', 'A bar twice as tall always means a value twice as big.', 'العمود الأعلى مرتين يعني دائمًا قيمة مضاعفة.', 'Una barra el doble de alta siempre significa el doble de valor.'),
      b: t('Attention : deux valeurs proches peuvent sembler très différentes.', 'Careful: two close values can look very different.', 'انتبه: قيمتان متقاربتان قد تبدوان مختلفتين جدًا.', 'Cuidado: dos valores cercanos pueden parecer muy distintos.'), right: 'b',
      why: t('Quand l’axe ne part pas de 0, les hauteurs ne sont plus proportionnelles aux valeurs : il faut lire les graduations.', 'When the axis does not start at 0, heights are no longer proportional to values: read the scale.', 'إذا لم يبدأ المحور من 0 فالارتفاعات لا تتناسب مع القيم: يجب قراءة التدريجات.', 'Si el eje no empieza en 0, las alturas ya no son proporcionales: hay que leer la escala.'),
    }) },
  ],

  // ───────────── Opérations et division ─────────────
  arith: [
    { build: rng => {
      const b = between(rng, 6, 9), q = between(rng, 5, 12), r = between(rng, 1, b - 1), a = b * q + r;
      const wrong = between(rng, 0, 1) === 0 ? 2 : -1;
      return findError({
        intro: t(`Division euclidienne de ${a} par ${b}.`, `Euclidean division of ${a} by ${b}.`, `القسمة الإقليدية لـ ${a} على ${b}.`, `División euclídea de ${a} entre ${b}.`),
        lines: wrong === 2
          ? [S(`${b} × ${q - 1} = ${b * (q - 1)}`), S(`${a} − ${b * (q - 1)} = ${r + b}`), t(`donc q = ${q - 1} et r = ${r + b}`, `so q = ${q - 1} and r = ${r + b}`, `إذن q = ${q - 1} و r = ${r + b}`, `así que q = ${q - 1} y r = ${r + b}`)]
          : [S(`${b} × ${q} = ${b * q}`), S(`${a} − ${b * q} = ${r}`), t(`donc q = ${q} et r = ${r}`, `so q = ${q} and r = ${r}`, `إذن q = ${q} و r = ${r}`, `así que q = ${q} y r = ${r}`)],
        wrong,
        why: t(`Le reste doit être plus petit que le diviseur (${b}). Ici ${a} = ${b} × ${q} + ${r}.`, `The remainder must be less than the divisor (${b}). Here ${a} = ${b} × ${q} + ${r}.`, `يجب أن يكون الباقي أصغر من القاسم (${b}). هنا ${a} = ${b} × ${q} + ${r}.`, `El resto debe ser menor que el divisor (${b}). Aquí ${a} = ${b} × ${q} + ${r}.`),
      });
    } },
    { build: rng => {
      let n = between(rng, 10, 99) * 10 + 3;
      while (digitSum(n) % 3 === 0) n += 10;
      return whoIsRight(rng, {
        context: t(`${n} est-il divisible par 3 ?`, `Is ${n} divisible by 3?`, `هل ${n} قابل للقسمة على 3؟`, `¿Es ${n} divisible entre 3?`),
        a: t(`Oui, il se termine par 3.`, 'Yes, it ends in 3.', 'نعم، ينتهي بـ 3.', 'Sí, termina en 3.'),
        b: t(`Non : la somme de ses chiffres, ${digitSum(n)}, n’est pas un multiple de 3.`, `No: the sum of its digits, ${digitSum(n)}, is not a multiple of 3.`, `لا: مجموع أرقامه ${digitSum(n)} ليس مضاعفًا لـ 3.`, `No: la suma de sus cifras, ${digitSum(n)}, no es múltiplo de 3.`), right: 'b',
        why: t('Un nombre est divisible par 3 quand la somme de ses chiffres l’est. Le dernier chiffre ne compte que pour 2, 5 et 10.', 'A number is divisible by 3 when the sum of its digits is. The last digit only matters for 2, 5 and 10.', 'يقبل العدد القسمة على 3 إذا قبلها مجموع أرقامه. الرقم الأخير يهم فقط لـ 2 و5 و10.', 'Un número es divisible entre 3 si la suma de sus cifras lo es. La última cifra solo cuenta para 2, 5 y 10.'),
      });
    } },
    { build: rng => {
      const d = between(rng, 3, 9), m = d * between(rng, 2, 6);
      return whoIsRight(rng, {
        a: t(`${d} est un multiple de ${m}.`, `${d} is a multiple of ${m}.`, `${d} مضاعف لـ ${m}.`, `${d} es múltiplo de ${m}.`),
        b: t(`${d} est un diviseur de ${m}.`, `${d} is a divisor of ${m}.`, `${d} قاسم لـ ${m}.`, `${d} es divisor de ${m}.`), right: 'b',
        why: t(`${m} = ${d} × ${m / d} : ${m} est un multiple de ${d}, et ${d} est un diviseur de ${m}.`, `${m} = ${d} × ${m / d}: ${m} is a multiple of ${d}, and ${d} is a divisor of ${m}.`, `${m} = ${d} × ${m / d}: ${m} مضاعف لـ ${d} و ${d} قاسم لـ ${m}.`, `${m} = ${d} × ${m / d}: ${m} es múltiplo de ${d}, y ${d} es divisor de ${m}.`),
      });
    } },
  ],

  // ───────────── Triangles et quadrilatères ─────────────
  polygons: [
    { build: rng => whoIsRight(rng, {
      a: t('Un carré est un rectangle particulier.', 'A square is a special rectangle.', 'المربع مستطيل خاص.', 'Un cuadrado es un rectángulo particular.'),
      b: t('Un carré n’est pas un rectangle : ses côtés sont tous égaux.', 'A square is not a rectangle: all its sides are equal.', 'المربع ليس مستطيلًا: أضلاعه كلها متساوية.', 'Un cuadrado no es un rectángulo: todos sus lados son iguales.'), right: 'a',
      why: t('Un rectangle est un quadrilatère qui a 4 angles droits. Le carré a 4 angles droits : c’est donc un rectangle (et aussi un losange).', 'A rectangle is a quadrilateral with 4 right angles. A square has 4 right angles, so it is a rectangle (and also a rhombus).', 'المستطيل رباعي له 4 زوايا قائمة. للمربع 4 زوايا قائمة فهو مستطيل (ومعين أيضًا).', 'Un rectángulo tiene 4 ángulos rectos. El cuadrado los tiene: es un rectángulo (y un rombo).'),
    }) },
    { build: rng => justify(rng, {
      claim: t('ABCD a ses 4 côtés de même longueur : c’est un losange.', 'ABCD has 4 sides of the same length: it is a rhombus.', 'ABCD أضلاعه الأربعة متساوية: إنه معين.', 'ABCD tiene sus 4 lados iguales: es un rombo.'),
      right: t('Un quadrilatère qui a 4 côtés de même longueur est un losange.', 'A quadrilateral with 4 equal sides is a rhombus.', 'الرباعي الذي أضلاعه الأربعة متساوية معين.', 'Un cuadrilátero con 4 lados iguales es un rombo.'),
      wrong: [t('Ses diagonales se coupent.', 'Its diagonals cross.', 'قطراه يتقاطعان.', 'Sus diagonales se cortan.'), t('Il a l’air penché.', 'It looks tilted.', 'يبدو مائلًا.', 'Parece inclinado.'), t('Il a 4 angles droits.', 'It has 4 right angles.', 'له 4 زوايا قائمة.', 'Tiene 4 ángulos rectos.')],
      why: t('Les diagonales de tout quadrilatère convexe se coupent, et l’allure ne prouve rien : c’est la définition (4 côtés égaux) qui permet de conclure.', 'The diagonals of any convex quadrilateral cross, and the look proves nothing: the definition (4 equal sides) is what lets you conclude.', 'أقطار أي رباعي محدّب تتقاطع، والمظهر لا يثبت شيئًا: التعريف (4 أضلاع متساوية) هو الذي يسمح بالاستنتاج.', 'Las diagonales de todo cuadrilátero convexo se cortan y el aspecto no prueba nada: concluye la definición.'),
    }) },
    { build: rng => whoIsRight(rng, {
      context: t('À propos des diagonales d’un rectangle…', 'About the diagonals of a rectangle…', 'حول قطري المستطيل…', 'Sobre las diagonales de un rectángulo…'),
      a: t('Elles sont toujours perpendiculaires.', 'They are always perpendicular.', 'هما دائمًا متعامدان.', 'Siempre son perpendiculares.'),
      b: t('Elles ont la même longueur et se coupent en leur milieu.', 'They have the same length and cross at their midpoint.', 'لهما نفس الطول ويتقاطعان في منتصفهما.', 'Tienen la misma longitud y se cortan en su punto medio.'), right: 'b',
      why: t('Les diagonales d’un rectangle sont de même longueur et ont le même milieu. Elles ne sont perpendiculaires que si le rectangle est un carré.', 'A rectangle’s diagonals are equal and share their midpoint. They are perpendicular only if the rectangle is a square.', 'قطرا المستطيل متساويان ولهما نفس المنتصف، ولا يتعامدان إلا في المربع.', 'Las diagonales de un rectángulo son iguales y tienen el mismo punto medio; solo son perpendiculares en el cuadrado.'),
    }) },
  ],

  // ───────────── Statistiques ─────────────
  stats: [
    { build: rng => {
      const vals = Array.from({ length: 4 }, () => between(rng, 8, 18));
      const sum = vals.reduce((a, b) => a + b, 0);
      return whoIsRight(rng, {
        context: t(`Notes : ${vals.join(' ; ')}. Moyenne ?`, `Marks: ${vals.join('; ')}. Mean?`, `النقط: ${vals.join(' ؛ ')}. المعدل؟`, `Notas: ${vals.join('; ')}. ¿Media?`),
        a: S(`${sum} ÷ 4 = ${fmt(sum / 4)}`), b: S(`${sum} ÷ 3 = ${fmt(sum / 3)}`), right: 'a',
        why: t(`La moyenne est la somme des valeurs divisée par le nombre de valeurs (ici 4).`, 'The mean is the sum of the values divided by how many values there are (here 4).', 'المعدل هو مجموع القيم مقسومًا على عددها (هنا 4).', 'La media es la suma de los valores dividida entre el número de valores (aquí 4).'),
      });
    } },
    { build: rng => {
      const vals = Array.from({ length: 5 }, () => between(rng, 2, 20)).sort((x, y) => x - y);
      const shuffled = [vals[3]!, vals[0]!, vals[4]!, vals[1]!, vals[2]!];
      return whoIsRight(rng, {
        context: t(`Série : ${shuffled.join(' ; ')}. Médiane ?`, `Data: ${shuffled.join('; ')}. Median?`, `السلسلة: ${shuffled.join(' ؛ ')}. الوسيط؟`, `Serie: ${shuffled.join('; ')}. ¿Mediana?`),
        a: t(`${shuffled[2]} : c’est la valeur du milieu.`, `${shuffled[2]}: it is the middle value.`, `${shuffled[2]}: هي القيمة في الوسط.`, `${shuffled[2]}: es el valor del medio.`),
        b: t(`${vals[2]} : la valeur du milieu une fois la série rangée.`, `${vals[2]}: the middle value once the data is sorted.`, `${vals[2]}: القيمة في الوسط بعد ترتيب السلسلة.`, `${vals[2]}: el valor del medio una vez ordenada la serie.`),
        right: shuffled[2] === vals[2] ? 'both' : 'b',
        why: t(`On range d’abord les valeurs : ${vals.join(' ; ')}. La médiane est celle du milieu : ${vals[2]}.`, `First sort the values: ${vals.join('; ')}. The median is the middle one: ${vals[2]}.`, `نرتب القيم أولًا: ${vals.join(' ؛ ')}. الوسيط هو القيمة في الوسط: ${vals[2]}.`, `Primero se ordenan: ${vals.join('; ')}. La mediana es la del medio: ${vals[2]}.`),
      });
    } },
    { build: rng => {
      const vals = Array.from({ length: 4 }, () => between(rng, 5, 15)), sum = vals.reduce((a, b) => a + b, 0), wrong = between(rng, 0, 1);
      return findError({
        intro: t(`Moyenne de ${vals.join(' ; ')}.`, `Mean of ${vals.join('; ')}.`, `معدل ${vals.join(' ؛ ')}.`, `Media de ${vals.join('; ')}.`),
        lines: [S(`${vals.join(' + ')} = ${wrong === 0 ? sum + 2 : sum}`), S(`${wrong === 0 ? sum + 2 : sum} ÷ 4 = ${fmt((wrong === 0 ? sum + 2 : sum) / 4)}`)],
        wrong: wrong === 0 ? 0 : -1,
        why: t(`La somme vaut ${sum}, donc la moyenne vaut ${sum} ÷ 4 = ${fmt(sum / 4)}.`, `The sum is ${sum}, so the mean is ${sum} ÷ 4 = ${fmt(sum / 4)}.`, `المجموع ${sum} إذن المعدل ${sum} ÷ 4 = ${fmt(sum / 4)}.`, `La suma es ${sum}, la media ${sum} ÷ 4 = ${fmt(sum / 4)}.`),
      });
    } },
  ],

  // ───────────── Nombres relatifs ─────────────
  relatives: [
    { build: rng => {
      const a = between(rng, 5, 9), b = between(rng, 1, a - 1);
      return whoIsRight(rng, {
        context: t(`Compare −${a} et −${b}.`, `Compare −${a} and −${b}.`, `قارن −${a} و −${b}.`, `Compara −${a} y −${b}.`),
        a: t(`−${a} > −${b}, car ${a} > ${b}.`, `−${a} > −${b}, because ${a} > ${b}.`, `−${a} > −${b} لأن ${a} > ${b}.`, `−${a} > −${b}, porque ${a} > ${b}.`),
        b: t(`−${b} > −${a} : −${b} est plus près de 0, à droite sur la droite graduée.`, `−${b} > −${a}: −${b} is closer to 0, to the right on the number line.`, `−${b} > −${a}: −${b} أقرب إلى 0، على اليمين في المستقيم المدرج.`, `−${b} > −${a}: −${b} está más cerca de 0, a la derecha en la recta.`), right: 'b',
        why: t('Entre deux nombres négatifs, le plus grand est celui qui a la plus petite distance à zéro (il est plus à droite sur la droite graduée). Pense aux températures : −2 °C est plus chaud que −7 °C.', 'Between two negative numbers, the greater one is closer to zero (further right). Think of temperatures: −2 °C is warmer than −7 °C.', 'بين عددين سالبين، الأكبر هو الأقرب إلى الصفر. فكّر في درجات الحرارة: −2 أدفأ من −7.', 'Entre dos negativos, el mayor es el más cercano a cero. Piensa en temperaturas: −2 °C es más cálido que −7 °C.'),
      });
    } },
    { build: rng => {
      const a = between(rng, 3, 9), b = between(rng, 2, 9), wrong = between(rng, 0, 2);
      const r1 = b - a;
      return findError({
        intro: S(`(−${a}) + (+${b}) − (−${a})`),
        lines: [S(`= (−${a}) + (+${b}) ${wrong === 0 ? '−' : '+'} (+${a})`), S(`= ${r1 < 0 ? '−' + -r1 : r1} + ${a}`), S(`= ${wrong === 2 ? r1 - a : r1 + a}`)],
        wrong: wrong === 1 ? -1 : wrong,
        why: t(`Soustraire un nombre, c’est ajouter son opposé : − (−${a}) = + ${a}. Le résultat est ${r1 + a}.`, `Subtracting a number means adding its opposite: − (−${a}) = + ${a}. The result is ${r1 + a}.`, `طرح عدد يعني جمع مقابله: − (−${a}) = + ${a}. النتيجة ${r1 + a}.`, `Restar un número es sumar su opuesto: − (−${a}) = + ${a}. El resultado es ${r1 + a}.`),
      });
    } },
    { build: rng => whoIsRight(rng, {
      context: t('Sur la droite graduée…', 'On the number line…', 'على المستقيم المدرج…', 'En la recta numérica…'),
      a: t('L’opposé de −4 est 4 : ils sont à la même distance de zéro.', 'The opposite of −4 is 4: they are the same distance from zero.', 'مقابل −4 هو 4: لهما نفس البعد عن الصفر.', 'El opuesto de −4 es 4: están a la misma distancia de cero.'),
      b: t('−4 et 4 ont la même distance à zéro.', '−4 and 4 have the same distance to zero.', '−4 و 4 لهما نفس البعد عن الصفر.', '−4 y 4 tienen la misma distancia a cero.'), right: 'both',
      why: t('Deux nombres opposés sont symétriques par rapport à zéro : même distance à zéro, signes contraires.', 'Opposite numbers are symmetric about zero: same distance to zero, opposite signs.', 'العددان المتقابلان متماثلان بالنسبة للصفر: نفس البعد وإشارتان مختلفتان.', 'Dos opuestos son simétricos respecto a cero: misma distancia, signos contrarios.'),
    }) },
  ],

  // ───────────── Expressions littérales ─────────────
  expressions: [
    { build: rng => {
      const a = between(rng, 2, 9), b = between(rng, 2, 9), c = between(rng, 2, 9);
      return whoIsRight(rng, {
        context: S(`${a} + ${b} × ${c} = ?`),
        a: S(`${a} + ${b} × ${c} = ${(a + b) * c}`), b: S(`${a} + ${b} × ${c} = ${a + b * c}`), right: 'b',
        why: t(`La multiplication est prioritaire : on calcule d’abord ${b} × ${c} = ${b * c}, puis on ajoute ${a}.`, `Multiplication comes first: compute ${b} × ${c} = ${b * c}, then add ${a}.`, `الضرب أولًا: ${b} × ${c} = ${b * c} ثم نضيف ${a}.`, `La multiplicación va primero: ${b} × ${c} = ${b * c}, luego se suma ${a}.`),
      });
    } },
    { build: rng => {
      const k = between(rng, 2, 5), x = between(rng, 2, 4), wrong = between(rng, 0, 1);
      return findError({
        intro: t(`On calcule ${k}x² pour x = −${x}.`, `We compute ${k}x² for x = −${x}.`, `نحسب ${k}x² من أجل x = −${x}.`, `Calculamos ${k}x² para x = −${x}.`),
        lines: [S(`${k}x² = ${k} × (−${x})²`), S(`= ${k} × ${wrong === 0 ? '(−' + x * x + ')' : x * x}`), S(`= ${wrong === 0 ? '−' + k * x * x : k * x * x}`)],
        wrong: wrong === 0 ? 1 : -1,
        why: t(`(−${x})² = (−${x}) × (−${x}) = ${x * x}, un carré est positif. Donc ${k}x² = ${k * x * x}.`, `(−${x})² = (−${x}) × (−${x}) = ${x * x}; a square is positive. So ${k}x² = ${k * x * x}.`, `(−${x})² = ${x * x}، المربع موجب. إذن ${k}x² = ${k * x * x}.`, `(−${x})² = ${x * x}, un cuadrado es positivo. Así ${k}x² = ${k * x * x}.`),
      });
    } },
    { build: rng => {
      const a = between(rng, 2, 6), b = between(rng, 2, 6);
      return justify(rng, {
        claim: S(`${a}x + ${b}x = ${a + b}x`),
        right: t(`On factorise par x : ${a}x + ${b}x = (${a} + ${b})x.`, `Factor out x: ${a}x + ${b}x = (${a} + ${b})x.`, `نعمل x: ${a}x + ${b}x = (${a} + ${b})x.`, `Se saca factor común x: ${a}x + ${b}x = (${a} + ${b})x.`),
        wrong: [t('On additionne les x : x + x = x².', 'Add the x’s: x + x = x².', 'نجمع x: x + x = x².', 'Se suman las x: x + x = x².'), t(`On multiplie ${a} par ${b}.`, `Multiply ${a} by ${b}.`, `نضرب ${a} في ${b}.`, `Se multiplica ${a} por ${b}.`), t('On supprime les x.', 'Remove the x’s.', 'نحذف x.', 'Se quitan las x.')],
        why: t(`${a} paquets de x plus ${b} paquets de x font ${a + b} paquets de x. Attention : x + x = 2x, et x × x = x².`, `${a} lots of x plus ${b} lots of x make ${a + b} lots of x. Careful: x + x = 2x, and x × x = x².`, `${a} مرات x زائد ${b} مرات x تساوي ${a + b} مرات x. انتبه: x + x = 2x و x × x = x².`, `${a} veces x más ${b} veces x son ${a + b} veces x. Ojo: x + x = 2x, y x × x = x².`),
      });
    } },
  ],

  // ───────────── Multiples et nombres premiers ─────────────
  primes: [
    { build: rng => whoIsRight(rng, {
      a: t('1 est un nombre premier.', '1 is a prime number.', '1 عدد أولي.', '1 es un número primo.'),
      b: t('1 n’est pas premier : il n’a qu’un seul diviseur.', '1 is not prime: it has only one divisor.', '1 ليس أوليًا: له قاسم واحد فقط.', '1 no es primo: solo tiene un divisor.'), right: 'b',
      why: t('Un nombre premier a exactement deux diviseurs : 1 et lui-même. 1 n’en a qu’un.', 'A prime number has exactly two divisors: 1 and itself. 1 has only one.', 'العدد الأولي له قاسمان بالضبط: 1 ونفسه. 1 له قاسم واحد.', 'Un primo tiene exactamente dos divisores: 1 y él mismo. El 1 solo tiene uno.'),
    }) },
    { build: rng => {
      const ps = [[7, 13], [7, 11], [11, 13], [7, 19], [7, 17], [13, 17]] as const;
      const [p, r] = ps[between(rng, 0, ps.length - 1)]!, n = p * r;
      return whoIsRight(rng, {
        a: t(`${n} est premier : il n’est divisible ni par 2, ni par 3, ni par 5.`, `${n} is prime: it is not divisible by 2, 3 or 5.`, `${n} أولي: لا يقبل القسمة على 2 ولا 3 ولا 5.`, `${n} es primo: no es divisible entre 2, 3 ni 5.`),
        b: t(`${n} n’est pas premier : ${n} = ${p} × ${r}.`, `${n} is not prime: ${n} = ${p} × ${r}.`, `${n} ليس أوليًا: ${n} = ${p} × ${r}.`, `${n} no es primo: ${n} = ${p} × ${r}.`), right: 'b',
        why: t(`Il faut tester tous les nombres premiers jusqu’à la racine du nombre (2, 3, 5, 7, 11…), pas seulement 2, 3 et 5.`, 'You must test all primes up to the square root of the number (2, 3, 5, 7, 11…), not only 2, 3 and 5.', 'يجب اختبار كل الأعداد الأولية حتى جذر العدد (2، 3، 5، 7، 11…) وليس 2 و3 و5 فقط.', 'Hay que probar todos los primos hasta la raíz del número (2, 3, 5, 7, 11…), no solo 2, 3 y 5.'),
      });
    } },
    { build: rng => justify(rng, {
      claim: t('2 est un nombre premier.', '2 is a prime number.', '2 عدد أولي.', '2 es un número primo.'),
      right: t('Il a exactement deux diviseurs : 1 et 2.', 'It has exactly two divisors: 1 and 2.', 'له قاسمان بالضبط: 1 و 2.', 'Tiene exactamente dos divisores: 1 y 2.'),
      wrong: [t('Il est pair.', 'It is even.', 'هو زوجي.', 'Es par.'), t('Il est petit.', 'It is small.', 'هو صغير.', 'Es pequeño.'), t('Il n’est divisible par aucun nombre.', 'It is not divisible by any number.', 'لا يقبل القسمة على أي عدد.', 'No es divisible entre ningún número.')],
      why: t('Être pair n’a rien à voir : 2 est même le seul nombre premier pair. Tout nombre est divisible par 1 et par lui-même.', 'Being even is irrelevant: 2 is in fact the only even prime. Every number is divisible by 1 and itself.', 'الزوجية لا علاقة لها: 2 هو العدد الأولي الزوجي الوحيد. كل عدد يقبل القسمة على 1 وعلى نفسه.', 'Ser par no importa: 2 es el único primo par. Todo número es divisible entre 1 y sí mismo.'),
    }) },
  ],

  // ───────────── Angles et parallélisme ─────────────
  angles: [
    { build: rng => {
      const a = between(rng, 30, 80), b = between(rng, 30, 150 - a);
      return whoIsRight(rng, {
        context: t(`Un triangle a deux angles de ${a}° et ${b}°. Le troisième ?`, `A triangle has angles of ${a}° and ${b}°. The third?`, `مثلث له زاويتان ${a}° و ${b}°. الثالثة؟`, `Un triángulo tiene ángulos de ${a}° y ${b}°. ¿El tercero?`),
        a: S(`180 − ${a} − ${b} = ${180 - a - b}°`), b: S(`360 − ${a} − ${b} = ${360 - a - b}°`), right: 'a',
        why: t('La somme des angles d’un triangle vaut 180° (360° est la somme pour un quadrilatère).', 'The angles of a triangle add up to 180° (360° is for a quadrilateral).', 'مجموع زوايا المثلث 180° (360° للرباعي).', 'Los ángulos de un triángulo suman 180° (360° es para un cuadrilátero).'),
      });
    } },
    { build: rng => whoIsRight(rng, {
      a: t('Un triangle peut avoir deux angles obtus.', 'A triangle can have two obtuse angles.', 'يمكن أن يكون للمثلث زاويتان منفرجتان.', 'Un triángulo puede tener dos ángulos obtusos.'),
      b: t('Impossible : deux angles obtus font déjà plus de 180°.', 'Impossible: two obtuse angles already make more than 180°.', 'مستحيل: زاويتان منفرجتان تتجاوزان 180°.', 'Imposible: dos ángulos obtusos ya suman más de 180°.'), right: 'b',
      why: t('Un angle obtus dépasse 90° ; deux angles obtus dépassent 180°, plus que la somme des trois angles du triangle.', 'An obtuse angle is more than 90°; two of them exceed 180°, more than the sum of all three angles of a triangle.', 'الزاوية المنفرجة أكبر من 90°؛ اثنتان تتجاوزان 180°.', 'Un ángulo obtuso supera 90°; dos superan 180°.'),
    }) },
    { build: rng => justify(rng, {
      claim: t('Les angles alternes-internes formés par (d), (d′) et la sécante sont égaux.', 'The alternate interior angles formed by (d), (d′) and the transversal are equal.', 'الزاويتان المتبادلتان داخليًا المكوّنتان من (d) و(d′) والقاطع متقايستان.', 'Los ángulos alternos internos formados por (d), (d′) y la secante son iguales.'),
      right: t('Les droites (d) et (d′) sont parallèles.', 'The lines (d) and (d′) are parallel.', 'المستقيمان (d) و(d′) متوازيان.', 'Las rectas (d) y (d′) son paralelas.'),
      wrong: [t('Ils sont de part et d’autre de la sécante.', 'They are on either side of the transversal.', 'هما على جانبي القاطع.', 'Están a ambos lados de la secante.'), t('Ils ont l’air égaux sur la figure.', 'They look equal on the figure.', 'تبدوان متساويتين في الشكل.', 'Parecen iguales en la figura.'), t('Ils sont entre les deux droites.', 'They are between the two lines.', 'هما بين المستقيمين.', 'Están entre las dos rectas.')],
      why: t('« De part et d’autre » et « entre les droites » définissent la position des angles, pas leur égalité : ils ne sont égaux que si les droites sont parallèles.', '“On either side” and “between the lines” describe their position, not their equality: they are equal only if the lines are parallel.', 'الموقع لا يكفي: لا تتقايسان إلا إذا كان المستقيمان متوازيين.', 'La posición no basta: solo son iguales si las rectas son paralelas.'),
    }) },
  ],

  // ───────────── Aires et volumes ─────────────
  surfaces: [
    { build: rng => {
      const b = between(rng, 4, 12), h = between(rng, 2, 8) * 2;
      return whoIsRight(rng, {
        context: t(`Aire d’un triangle de base ${b} cm et de hauteur ${h} cm ?`, `Area of a triangle with base ${b} cm and height ${h} cm?`, `مساحة مثلث قاعدته ${b} سم وارتفاعه ${h} سم؟`, `¿Área de un triángulo de base ${b} cm y altura ${h} cm?`),
        a: S(`${b} × ${h} = ${b * h} cm²`), b: S(`${b} × ${h} ÷ 2 = ${b * h / 2} cm²`), right: 'b',
        why: t('Un triangle est la moitié d’un rectangle de mêmes base et hauteur : on divise par 2.', 'A triangle is half of a rectangle with the same base and height: divide by 2.', 'المثلث نصف مستطيل له نفس القاعدة والارتفاع: نقسم على 2.', 'Un triángulo es la mitad de un rectángulo de igual base y altura: se divide entre 2.'),
      });
    } },
    { build: rng => {
      const r = between(rng, 2, 9);
      return whoIsRight(rng, {
        context: t(`Aire d’un disque de rayon ${r} cm ?`, `Area of a disc of radius ${r} cm?`, `مساحة قرص شعاعه ${r} سم؟`, `¿Área de un disco de radio ${r} cm?`),
        a: S(`π × ${r}² = ${r * r}π cm²`), b: S(`2 × π × ${r} = ${2 * r}π cm²`), right: 'a',
        why: t('L’aire d’un disque est π × r². 2 × π × r est son périmètre, une longueur (en cm).', 'The area of a disc is π × r². 2 × π × r is its perimeter, a length (in cm).', 'مساحة القرص π × r². أما 2 × π × r فهو المحيط (طول بالسم).', 'El área de un disco es π × r². 2 × π × r es su perímetro (una longitud).'),
      });
    } },
    { build: rng => whoIsRight(rng, {
      context: t('On double la longueur du côté d’un carré.', 'The side of a square is doubled.', 'نضاعف طول ضلع مربع.', 'Se duplica el lado de un cuadrado.'),
      a: t('Son aire est multipliée par 2.', 'Its area is multiplied by 2.', 'مساحته تُضرب في 2.', 'Su área se multiplica por 2.'),
      b: t('Son aire est multipliée par 4.', 'Its area is multiplied by 4.', 'مساحته تُضرب في 4.', 'Su área se multiplica por 4.'), right: 'b',
      why: t('Avec un côté c, l’aire est c². Avec 2c, elle devient (2c)² = 4c² : 4 fois plus. Dessine-le : 4 petits carrés tiennent dans le grand.', 'With side c the area is c². With 2c it becomes (2c)² = 4c²: 4 times more. Draw it: 4 small squares fit in the big one.', 'بضلع c المساحة c². بضلع 2c تصبح (2c)² = 4c²: أربع مرات.', 'Con lado c el área es c². Con 2c es (2c)² = 4c²: 4 veces más.'),
    }) },
  ],

  // ───────────── Probabilités ─────────────
  chance: [
    { build: rng => whoIsRight(rng, {
      context: t('Une pièce équilibrée vient de tomber 4 fois de suite sur pile.', 'A fair coin has just landed heads 4 times in a row.', 'قطعة نقود متوازنة سقطت 4 مرات متتالية على الوجه.', 'Una moneda equilibrada acaba de salir cara 4 veces seguidas.'),
      a: t('Au prochain lancer, face est plus probable.', 'On the next toss, tails is more likely.', 'في الرمية التالية، الظهر أكثر احتمالًا.', 'En la próxima tirada, cruz es más probable.'),
      b: t('La probabilité d’avoir face reste 1/2.', 'The probability of tails is still 1/2.', 'احتمال الظهر يبقى 1/2.', 'La probabilidad de cruz sigue siendo 1/2.'), right: 'b',
      why: t('La pièce n’a pas de mémoire : chaque lancer est indépendant des précédents.', 'The coin has no memory: each toss is independent of the previous ones.', 'القطعة لا ذاكرة لها: كل رمية مستقلة عن سابقاتها.', 'La moneda no tiene memoria: cada tirada es independiente.'),
    }) },
    { build: rng => whoIsRight(rng, {
      context: t('Probabilité d’obtenir un nombre pair avec un dé à 6 faces ?', 'Probability of an even number with a 6-sided die?', 'احتمال الحصول على عدد زوجي بنرد ذي 6 أوجه؟', '¿Probabilidad de sacar par con un dado de 6 caras?'),
      a: S('1/2'), b: S('3/6'), right: 'both',
      why: t('Il y a 3 issues favorables (2, 4, 6) sur 6 : 3/6, qui est égal à 1/2.', 'There are 3 favourable outcomes (2, 4, 6) out of 6: 3/6, which equals 1/2.', '3 حالات ملائمة (2، 4، 6) من 6: 3/6 = 1/2.', 'Hay 3 casos favorables (2, 4, 6) de 6: 3/6 = 1/2.'),
    }) },
    { build: rng => whoIsRight(rng, {
      a: t('Un événement peut avoir une probabilité de 1,2 s’il est très probable.', 'An event can have probability 1.2 if it is very likely.', 'قد يكون احتمال حدث 1,2 إذا كان محتملًا جدًا.', 'Un suceso puede tener probabilidad 1,2 si es muy probable.'),
      b: t('Une probabilité est toujours comprise entre 0 et 1.', 'A probability is always between 0 and 1.', 'الاحتمال دائمًا بين 0 و 1.', 'Una probabilidad siempre está entre 0 y 1.'), right: 'b',
      why: t('0 : impossible ; 1 : certain. Rien ne peut être plus que certain.', '0: impossible; 1: certain. Nothing can be more than certain.', '0: مستحيل؛ 1: أكيد. لا شيء أكثر من أكيد.', '0: imposible; 1: seguro. Nada es más que seguro.'),
    }) },
  ],

  // ───────────── Théorème de Pythagore ─────────────
  pythagoras: [
    { build: rng => {
      const [a, b, c] = ([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]] as const)[between(rng, 0, 4)]!;
      return whoIsRight(rng, {
        context: t(`Triangle rectangle de côtés de l’angle droit ${a} cm et ${b} cm. Hypoténuse ?`, `Right triangle with legs ${a} cm and ${b} cm. Hypotenuse?`, `مثلث قائم ضلعا الزاوية القائمة ${a} و ${b} سم. الوتر؟`, `Triángulo rectángulo de catetos ${a} cm y ${b} cm. ¿Hipotenusa?`),
        a: S(`${a} + ${b} = ${a + b} cm`), b: S(`√(${a}² + ${b}²) = √${a * a + b * b} = ${c} cm`), right: 'b',
        why: t(`Pythagore porte sur les carrés : BC² = AB² + AC². On n’ajoute pas les longueurs (le chemin direct est plus court que le détour).`, 'Pythagoras is about squares: BC² = AB² + AC². Do not add the lengths (the direct path is shorter than going around).', 'فيثاغورس يخص المربعات: BC² = AB² + AC². لا نجمع الأطوال.', 'Pitágoras trata de cuadrados: BC² = AB² + AC². No se suman las longitudes.'),
      });
    } },
    { build: rng => {
      const k = between(rng, 1, 4);
      return justify(rng, {
        claim: t(`Le triangle de côtés ${3 * k}, ${4 * k} et ${5 * k} cm est rectangle.`, `The triangle with sides ${3 * k}, ${4 * k} and ${5 * k} cm is right-angled.`, `المثلث الذي أضلاعه ${3 * k} و ${4 * k} و ${5 * k} سم قائم.`, `El triángulo de lados ${3 * k}, ${4 * k} y ${5 * k} cm es rectángulo.`),
        right: t(`${5 * k}² = ${(3 * k) ** 2} + ${(4 * k) ** 2} : le carré du plus grand côté est égal à la somme des carrés des deux autres (réciproque de Pythagore).`, `${5 * k}² = ${(3 * k) ** 2} + ${(4 * k) ** 2}: the square of the longest side equals the sum of the squares of the other two (converse of Pythagoras).`, `${5 * k}² = ${(3 * k) ** 2} + ${(4 * k) ** 2}: مربع أكبر ضلع يساوي مجموع مربعي الضلعين الآخرين (عكس فيثاغورس).`, `${5 * k}² = ${(3 * k) ** 2} + ${(4 * k) ** 2}: el cuadrado del lado mayor es la suma de los cuadrados de los otros dos (recíproco).`),
        wrong: [t('Il a l’air d’avoir un angle droit.', 'It looks like it has a right angle.', 'يبدو أن له زاوية قائمة.', 'Parece tener un ángulo recto.'), t('Ses côtés sont des nombres entiers.', 'Its sides are whole numbers.', 'أضلاعه أعداد صحيحة.', 'Sus lados son números enteros.'), t(`${3 * k} + ${4 * k} > ${5 * k}`, `${3 * k} + ${4 * k} > ${5 * k}`, `${3 * k} + ${4 * k} > ${5 * k}`, `${3 * k} + ${4 * k} > ${5 * k}`)],
        why: t('Pour prouver qu’un triangle est rectangle, on compare le carré du plus grand côté à la somme des carrés des deux autres. L’inégalité triangulaire prouve seulement que le triangle existe.', 'To prove a triangle is right-angled, compare the square of the longest side with the sum of the squares of the other two. The triangle inequality only proves the triangle exists.', 'لإثبات أن المثلث قائم نقارن مربع أكبر ضلع بمجموع مربعي الآخرين. المتباينة المثلثية تثبت فقط وجود المثلث.', 'Para probar que es rectángulo se compara el cuadrado del lado mayor con la suma de los otros dos cuadrados.'),
      });
    } },
    { build: rng => {
      const [a, b, c] = ([[5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10]] as const)[between(rng, 0, 3)]!, wrong = between(rng, 0, 1);
      return findError({
        intro: t(`ABC est rectangle en A, BC = ${c} et AB = ${a}. On cherche AC.`, `ABC is right-angled at A, BC = ${c} and AB = ${a}. Find AC.`, `ABC قائم في A، BC = ${c} و AB = ${a}. نبحث عن AC.`, `ABC es rectángulo en A, BC = ${c} y AB = ${a}. Buscamos AC.`),
        lines: wrong === 0
          ? [S('BC² = AB² + AC²'), S(`AC² = ${c}² + ${a}² = ${c * c + a * a}`), S(`AC = √${c * c + a * a}`)]
          : [S('BC² = AB² + AC²'), S(`AC² = ${c}² − ${a}² = ${b * b}`), S(`AC = ${b}`)],
        wrong: wrong === 0 ? 1 : -1,
        why: t(`AC² = BC² − AB² = ${c * c} − ${a * a} = ${b * b}, donc AC = ${b}. On soustrait quand on cherche un côté de l’angle droit.`, `AC² = BC² − AB² = ${c * c} − ${a * a} = ${b * b}, so AC = ${b}. Subtract when looking for a leg.`, `AC² = BC² − AB² = ${b * b} إذن AC = ${b}. نطرح عند البحث عن ضلع الزاوية القائمة.`, `AC² = BC² − AB² = ${b * b}, así AC = ${b}. Se resta para hallar un cateto.`),
      });
    } },
  ],

  // ───────────── Théorème de Thalès ─────────────
  thales: [
    { build: rng => justify(rng, {
      claim: S('AM/AB = AN/AC'),
      right: t('M ∈ [AB], N ∈ [AC] et (MN) // (BC) : c’est le théorème de Thalès.', 'M ∈ [AB], N ∈ [AC] and (MN) // (BC): this is Thales’ theorem.', 'M ∈ [AB] و N ∈ [AC] و (MN) // (BC): هذه مبرهنة طاليس.', 'M ∈ [AB], N ∈ [AC] y (MN) // (BC): es el teorema de Tales.'),
      wrong: [t('Les triangles AMN et ABC ont l’angle A en commun.', 'Triangles AMN and ABC share the angle A.', 'المثلثان AMN و ABC يشتركان في الزاوية A.', 'Los triángulos AMN y ABC comparten el ángulo A.'), t('M et N sont des points des côtés.', 'M and N are points on the sides.', 'M و N نقطتان من الضلعين.', 'M y N son puntos de los lados.'), t('Le triangle AMN est plus petit.', 'Triangle AMN is smaller.', 'المثلث AMN أصغر.', 'El triángulo AMN es más pequeño.')],
      why: t('Sans le parallélisme de (MN) et (BC), les rapports ne sont pas égaux en général : c’est l’hypothèse indispensable du théorème.', 'Without (MN) // (BC), the ratios are not equal in general: it is the essential hypothesis.', 'بدون توازي (MN) و (BC) لا تتساوى النسب عمومًا: إنه الشرط الأساسي.', 'Sin (MN) // (BC) las razones no son iguales en general: es la hipótesis esencial.'),
    }) },
    { build: rng => whoIsRight(rng, {
      context: t('(MN) // (BC), M ∈ [AB], N ∈ [AC].', '(MN) // (BC), M ∈ [AB], N ∈ [AC].', '(MN) // (BC)، M ∈ [AB]، N ∈ [AC].', '(MN) // (BC), M ∈ [AB], N ∈ [AC].'),
      a: S('AM/AB = AN/AC = MN/BC'), b: S('AM/MB = MN/BC'), right: 'a',
      why: t('Les rapports de Thalès comparent les longueurs du petit triangle AMN à celles du grand ABC (côté par côté, depuis le sommet A). MB n’est pas un côté du grand triangle.', 'Thales’ ratios compare the small triangle AMN with the big one ABC, side by side from vertex A. MB is not a side of the big triangle.', 'نسب طاليس تقارن المثلث الصغير AMN بالكبير ABC ضلعًا بضلع انطلاقًا من A. MB ليس ضلعًا للمثلث الكبير.', 'Las razones comparan AMN con ABC lado a lado desde A. MB no es lado del triángulo grande.'),
    }) },
    { build: rng => whoIsRight(rng, {
      context: t('On calcule AM/AB = 0,4 et AN/AC = 0,5.', 'We find AM/AB = 0.4 and AN/AC = 0.5.', 'نجد AM/AB = 0,4 و AN/AC = 0,5.', 'Hallamos AM/AB = 0,4 y AN/AC = 0,5.'),
      a: t('(MN) n’est pas parallèle à (BC).', '(MN) is not parallel to (BC).', '(MN) ليس موازيًا لـ (BC).', '(MN) no es paralela a (BC).'),
      b: t('On ne peut rien conclure.', 'Nothing can be concluded.', 'لا يمكن استنتاج شيء.', 'No se puede concluir nada.'), right: 'a',
      why: t('Si les droites étaient parallèles, les rapports seraient égaux (Thalès). Ils ne le sont pas : les droites ne sont donc pas parallèles (contraposée).', 'If the lines were parallel, the ratios would be equal (Thales). They are not, so the lines are not parallel (contrapositive).', 'لو كان المستقيمان متوازيين لتساوت النسب. بما أنها غير متساوية فهما غير متوازيين.', 'Si fueran paralelas, las razones serían iguales. No lo son: no son paralelas (contrarrecíproco).'),
    }) },
  ],

  // ───────────── Produits et quotients de relatifs ─────────────
  signs: [
    { build: rng => {
      const a = between(rng, 2, 6), b = between(rng, 2, 6), c = between(rng, 2, 6);
      return whoIsRight(rng, {
        context: S(`(−${a}) × (−${b}) × (−${c})`),
        a: t(`Positif : « moins par moins donne plus ».`, 'Positive: “minus times minus is plus”.', 'موجب: «سالب في سالب يعطي موجب».', 'Positivo: «menos por menos es más».'),
        b: t(`Négatif : il y a trois facteurs négatifs (nombre impair). Le résultat est −${a * b * c}.`, `Negative: there are three negative factors (an odd number). The result is −${a * b * c}.`, `سالب: ثلاثة عوامل سالبة (عدد فردي). النتيجة −${a * b * c}.`, `Negativo: hay tres factores negativos (impar). El resultado es −${a * b * c}.`), right: 'b',
        why: t('On compte les facteurs négatifs : nombre pair → positif, nombre impair → négatif.', 'Count the negative factors: even → positive, odd → negative.', 'نعدّ العوامل السالبة: عدد زوجي ← موجب، فردي ← سالب.', 'Se cuentan los factores negativos: par → positivo, impar → negativo.'),
      });
    } },
    { build: rng => whoIsRight(rng, {
      a: S('(−2)⁴ = 16'), b: S('−2⁴ = 16'), right: 'a',
      why: t('(−2)⁴ = (−2)×(−2)×(−2)×(−2) = 16. Sans parenthèses, la puissance ne porte que sur 2 : −2⁴ = −(2⁴) = −16.', '(−2)⁴ = (−2)×(−2)×(−2)×(−2) = 16. Without brackets the power applies only to 2: −2⁴ = −(2⁴) = −16.', '(−2)⁴ = 16. بدون أقواس القوة تخص 2 فقط: −2⁴ = −16.', '(−2)⁴ = 16. Sin paréntesis la potencia solo afecta al 2: −2⁴ = −16.'),
    }) },
    { build: rng => {
      const a = between(rng, 2, 9), b = between(rng, 2, 9);
      return justify(rng, {
        claim: S(`(−${a}) × (−${b}) = ${a * b}`),
        right: t('Le produit de deux nombres négatifs est positif.', 'The product of two negative numbers is positive.', 'جداء عددين سالبين موجب.', 'El producto de dos negativos es positivo.'),
        wrong: [t('On ajoute les deux signes moins.', 'The two minus signs are added.', 'نجمع إشارتي السالب.', 'Se suman los dos signos menos.'), t(`${a * b} est plus grand que ${a} et ${b}.`, `${a * b} is greater than ${a} and ${b}.`, `${a * b} أكبر من ${a} و ${b}.`, `${a * b} es mayor que ${a} y ${b}.`), t('Un produit est toujours positif.', 'A product is always positive.', 'الجداء موجب دائمًا.', 'Un producto siempre es positivo.')],
        why: t(`La règle des signes : (−) × (−) = (+). Attention, (−${a}) × ${b} est négatif : un produit n’est pas toujours positif.`, `Sign rule: (−) × (−) = (+). Careful, (−${a}) × ${b} is negative: a product is not always positive.`, `قاعدة الإشارات: (−) × (−) = (+). انتبه: (−${a}) × ${b} سالب.`, `Regla de los signos: (−) × (−) = (+). Ojo: (−${a}) × ${b} es negativo.`),
      });
    } },
  ],

  // ───────────── Puissances de 10 ─────────────
  sci: [
    { build: rng => {
      const d = between(rng, 2, 9), e = between(rng, 1, 9), n = between(rng, 3, 5);
      const x = `0,${'0'.repeat(n - 1)}${d}${e}`;
      return whoIsRight(rng, {
        context: t(`Qui écrit ${x} en notation scientifique ?`, `Who writes ${x} in scientific notation?`, `من يكتب ${x} بالكتابة العلمية؟`, `¿Quién escribe ${x} en notación científica?`),
        a: S(`${x} = ${d},${e} × 10⁻${sup(n)}`), b: S(`${x} = ${d}${e} × 10⁻${sup(n + 1)}`), right: 'a',
        why: t('En notation scientifique, le nombre devant la puissance de 10 est compris entre 1 et 10 (10 exclu). Les deux égalités sont justes, mais seule la première est une notation scientifique.', 'In scientific notation the number in front of the power of 10 is between 1 and 10 (10 excluded). Both equalities are true, but only the first is scientific notation.', 'في الكتابة العلمية العدد أمام قوة 10 بين 1 و 10. المساواتان صحيحتان لكن الأولى فقط كتابة علمية.', 'En notación científica el número delante está entre 1 y 10. Ambas igualdades son ciertas, pero solo la primera es científica.'),
      });
    } },
    { build: rng => {
      const a = between(rng, 2, 6), b = a === 2 ? between(rng, 3, 6) : between(rng, 2, 6);
      return whoIsRight(rng, {
        context: S(`10${sup(a)} × 10${sup(b)} = ?`),
        a: S(`10${sup(a + b)}`), b: S(`10${sup(a * b)}`), right: 'a',
        why: t(`10${sup(a)} × 10${sup(b)}, c’est ${a} zéros puis ${b} zéros : 10${sup(a + b)}. On ajoute les exposants.`, `10${sup(a)} × 10${sup(b)} is ${a} zeros then ${b} zeros: 10${sup(a + b)}. Add the exponents.`, `نجمع الأسس: 10${sup(a + b)}.`, `Se suman los exponentes: 10${sup(a + b)}.`),
      });
    } },
    { build: rng => {
      const a = between(rng, 2, 4), b = between(rng, 2, 4), p = between(rng, 2, 6), r = p === 2 ? between(rng, 3, 6) : between(rng, 2, 6), wrong = between(rng, 0, 1);
      return findError({
        intro: S(`(${a} × 10${sup(p)}) × (${b} × 10${sup(r)})`),
        lines: [S(`= (${a} × ${b}) × (10${sup(p)} × 10${sup(r)})`), S(`= ${a * b} × 10${sup(wrong === 0 ? p * r : p + r)}`)],
        wrong: wrong === 0 ? 1 : -1,
        why: t(`On regroupe les nombres et les puissances de 10 : ${a * b} × 10${sup(p + r)}.`, `Group numbers and powers of 10: ${a * b} × 10${sup(p + r)}.`, `نجمّع الأعداد وقوى 10: ${a * b} × 10${sup(p + r)}.`, `Se agrupan números y potencias: ${a * b} × 10${sup(p + r)}.`),
      });
    } },
  ],

  // ───────────── Calcul littéral ─────────────
  literal: [
    { build: rng => {
      const k = between(rng, 2, 7), c = between(rng, 2, 9);
      return whoIsRight(rng, {
        context: S(`${k}(x + ${c}) = ?`),
        a: S(`${k}x + ${c}`), b: S(`${k}x + ${k * c}`), right: 'b',
        why: t(`On distribue ${k} à chaque terme de la parenthèse : ${k} × x + ${k} × ${c}.`, `Distribute ${k} to each term in the bracket: ${k} × x + ${k} × ${c}.`, `نوزّع ${k} على كل حد: ${k} × x + ${k} × ${c}.`, `Se distribuye ${k} a cada término: ${k} × x + ${k} × ${c}.`),
      });
    } },
    { build: rng => {
      const a = between(rng, 2, 6), b = a === 2 ? between(rng, 3, 6) : between(rng, 2, 6), wrong = between(rng, 0, 2);
      return findError({
        intro: S(`(x + ${a})(x + ${b})`),
        lines: [S(`= x² + ${b}x + ${a}x + ${a * b}`), S(`= x² + ${wrong === 1 ? a * b : a + b}x + ${a * b}`)],
        wrong: wrong === 1 ? 1 : -1,
        why: t(`Chaque terme de la première parenthèse multiplie chaque terme de la seconde (4 produits), puis on réduit : x² + ${a + b}x + ${a * b}.`, `Each term of the first bracket multiplies each term of the second (4 products), then simplify: x² + ${a + b}x + ${a * b}.`, `كل حد من القوس الأول يضرب كل حد من الثاني ثم نختزل: x² + ${a + b}x + ${a * b}.`, `Cada término multiplica a cada término (4 productos) y se reduce: x² + ${a + b}x + ${a * b}.`),
      });
    } },
    { build: rng => {
      const a = between(rng, 2, 5), b = between(rng, 2, 5);
      return justify(rng, {
        claim: S(`${a}x × ${b}x = ${a * b}x²`),
        right: t(`On multiplie les nombres entre eux (${a} × ${b}) et x par x (x²).`, `Multiply the numbers (${a} × ${b}) and x by x (x²).`, `نضرب الأعداد (${a} × ${b}) و x في x (x²).`, `Se multiplican los números (${a} × ${b}) y x por x (x²).`),
        wrong: [t(`${a} × ${b} = ${a * b} et x + x = x².`, `${a} × ${b} = ${a * b} and x + x = x².`, `${a} × ${b} = ${a * b} و x + x = x².`, `${a} × ${b} = ${a * b} y x + x = x².`), t('On ajoute les deux termes.', 'The two terms are added.', 'نجمع الحدين.', 'Se suman los dos términos.'), t('On multiplie seulement les nombres.', 'Only the numbers are multiplied.', 'نضرب الأعداد فقط.', 'Solo se multiplican los números.')],
        why: t('x × x = x², mais x + x = 2x. Dans un produit, on multiplie les nombres ensemble et les lettres ensemble.', 'x × x = x², but x + x = 2x. In a product, multiply numbers together and letters together.', 'x × x = x² لكن x + x = 2x.', 'x × x = x², pero x + x = 2x.'),
      });
    } },
  ],

  // ───────────── Équations du premier degré ─────────────
  linear: [
    { build: rng => {
      const a = between(rng, 2, 6), x = between(rng, 2, 9), b = between(rng, 1, 9), c = a * x + b, wrong = between(rng, 0, 2);
      return findError({
        intro: t(`On résout ${a}x + ${b} = ${c}.`, `We solve ${a}x + ${b} = ${c}.`, `نحل ${a}x + ${b} = ${c}.`, `Resolvemos ${a}x + ${b} = ${c}.`),
        lines: [S(`${a}x = ${c} − ${b}`), S(`${a}x = ${c - b}`), S(`x = ${wrong === 2 ? (c - b - a === x ? c - b + a : c - b - a) : x}`)],
        wrong: wrong === 2 ? 2 : -1,
        why: t(`${a}x = ${c - b} : on divise les deux membres par ${a}, donc x = ${x}. On ne soustrait pas ${a}, car ${a}x veut dire ${a} × x.`, `${a}x = ${c - b}: divide both sides by ${a}, so x = ${x}. Do not subtract ${a}: ${a}x means ${a} × x.`, `${a}x = ${c - b}: نقسم الطرفين على ${a} إذن x = ${x}.`, `${a}x = ${c - b}: se dividen ambos miembros entre ${a}, x = ${x}.`),
      });
    } },
    { build: rng => whoIsRight(rng, {
      context: t('Pour vérifier qu’un nombre est solution d’une équation…', 'To check that a number solves an equation…', 'للتحقق من أن عددًا حل لمعادلة…', 'Para comprobar que un número es solución…'),
      a: t('On remplace x par ce nombre dans chaque membre et on vérifie que les deux résultats sont égaux.', 'Replace x with the number on each side and check that both results are equal.', 'نعوّض x بهذا العدد في كل طرف ونتحقق من تساوي النتيجتين.', 'Se sustituye x por el número en cada miembro y se comprueba la igualdad.'),
      b: t('On regarde si le nombre est positif.', 'Check whether the number is positive.', 'ننظر هل العدد موجب.', 'Se mira si el número es positivo.'), right: 'a',
      why: t('Une solution rend l’égalité vraie : c’est la seule chose à vérifier. Une solution peut être négative.', 'A solution makes the equality true: that is the only thing to check. A solution can be negative.', 'الحل يجعل المساواة صحيحة. قد يكون الحل سالبًا.', 'Una solución hace cierta la igualdad. Puede ser negativa.'),
    }) },
    { build: rng => {
      const a = between(rng, 2, 9), x = between(rng, 2, 9);
      return justify(rng, {
        claim: t(`${a}x = ${a * x}, donc x = ${x}.`, `${a}x = ${a * x}, so x = ${x}.`, `${a}x = ${a * x} إذن x = ${x}.`, `${a}x = ${a * x}, así que x = ${x}.`),
        right: t(`On divise les deux membres par ${a}.`, `Divide both sides by ${a}.`, `نقسم الطرفين على ${a}.`, `Se dividen ambos miembros entre ${a}.`),
        wrong: [t(`On soustrait ${a} des deux membres.`, `Subtract ${a} from both sides.`, `نطرح ${a} من الطرفين.`, `Se resta ${a} en ambos miembros.`), t('On enlève le x.', 'Remove the x.', 'نحذف x.', 'Se quita la x.'), t(`On multiplie par ${a}.`, `Multiply by ${a}.`, `نضرب في ${a}.`, `Se multiplica por ${a}.`)],
        why: t(`${a}x veut dire ${a} × x : l’opération inverse de « multiplier par ${a} » est « diviser par ${a} », des deux côtés à la fois.`, `${a}x means ${a} × x: the inverse of “multiply by ${a}” is “divide by ${a}”, on both sides.`, `${a}x تعني ${a} × x: عكس الضرب في ${a} هو القسمة على ${a} في الطرفين.`, `${a}x es ${a} × x: lo inverso de multiplicar por ${a} es dividir entre ${a}.`),
      });
    } },
  ],

  // ───────────── Puissances ─────────────
  powers: [
    { build: rng => {
      const m = between(rng, 2, 5), n = m === 2 ? between(rng, 3, 5) : between(rng, 2, 5);
      return whoIsRight(rng, {
        context: S(`a${sup(m)} × a${sup(n)} = ?`),
        a: S(`a${sup(m + n)}`), b: S(`a${sup(m * n)}`), right: 'a',
        why: t(`a${sup(m)} × a${sup(n)} : on a ${m} facteurs a, puis ${n} autres, donc ${m + n} facteurs en tout.`, `a${sup(m)} × a${sup(n)}: ${m} factors of a, then ${n} more, so ${m + n} in all.`, `${m} عوامل ثم ${n} أخرى: ${m + n} عاملًا.`, `${m} factores y ${n} más: ${m + n} en total.`),
      });
    } },
    { build: rng => {
      const b = between(rng, 2, 5), e = between(rng, 3, 4);
      return whoIsRight(rng, {
        context: S(`${b}${sup(e)} = ?`),
        a: S(`${b} × ${e} = ${b * e}`), b: S(`${Array(e).fill(b).join(' × ')} = ${b ** e}`), right: 'b',
        why: t(`${b}${sup(e)} est le produit de ${e} facteurs égaux à ${b}, pas ${b} × ${e}.`, `${b}${sup(e)} is the product of ${e} factors equal to ${b}, not ${b} × ${e}.`, `${b}${sup(e)} جداء ${e} عوامل تساوي ${b} وليس ${b} × ${e}.`, `${b}${sup(e)} es el producto de ${e} factores iguales a ${b}, no ${b} × ${e}.`),
      });
    } },
    { build: rng => {
      const m = between(rng, 2, 4), n = m === 2 ? between(rng, 3, 4) : between(rng, 2, 4);
      return whoIsRight(rng, {
        context: S(`(a${sup(m)})${sup(n)} = ?`),
        a: S(`a${sup(m + n)}`), b: S(`a${sup(m * n)}`), right: 'b',
        why: t(`(a${sup(m)})${sup(n)}, c’est ${n} fois a${sup(m)} multiplié par lui-même : ${n} × ${m} = ${m * n} facteurs a.`, `(a${sup(m)})${sup(n)} is a${sup(m)} multiplied by itself ${n} times: ${n} × ${m} = ${m * n} factors.`, `${n} × ${m} = ${m * n} عاملًا.`, `${n} × ${m} = ${m * n} factores.`),
      });
    } },
  ],

  // ───────────── Équations ─────────────
  equations: [
    { build: rng => {
      const a = between(rng, 2, 9), x = between(rng, 3, 15);
      return whoIsRight(rng, {
        context: t(`On résout x + ${a} = ${x + a}.`, `We solve x + ${a} = ${x + a}.`, `نحل x + ${a} = ${x + a}.`, `Resolvemos x + ${a} = ${x + a}.`),
        a: S(`x = ${x + a} − ${a} = ${x}`), b: S(`x = ${x + a} + ${a} = ${x + 2 * a}`), right: 'a',
        why: t(`Pour « défaire » + ${a}, on soustrait ${a} des deux côtés. Vérifie : ${x} + ${a} = ${x + a}.`, `To undo + ${a}, subtract ${a} from both sides. Check: ${x} + ${a} = ${x + a}.`, `لإلغاء + ${a} نطرح ${a} من الطرفين. تحقق: ${x} + ${a} = ${x + a}.`, `Para deshacer + ${a} se resta ${a}. Comprueba: ${x} + ${a} = ${x + a}.`),
      });
    } },
    { build: rng => {
      const a = between(rng, 2, 9), x = a + between(rng, 1, 12), wrong = between(rng, 0, 1);
      return findError({
        intro: t(`On résout x − ${a} = ${x - a}.`, `We solve x − ${a} = ${x - a}.`, `نحل x − ${a} = ${x - a}.`, `Resolvemos x − ${a} = ${x - a}.`),
        lines: [S(`x = ${x - a} ${wrong === 0 ? '−' : '+'} ${a}`), S(`x = ${wrong === 0 ? x - 2 * a : x}`)],
        wrong: wrong === 0 ? 0 : -1,
        why: t(`Pour « défaire » − ${a}, on ajoute ${a} : x = ${x - a} + ${a} = ${x}.`, `To undo − ${a}, add ${a}: x = ${x - a} + ${a} = ${x}.`, `لإلغاء − ${a} نضيف ${a}: x = ${x}.`, `Para deshacer − ${a} se suma ${a}: x = ${x}.`),
      });
    } },
    { build: rng => {
      const a = between(rng, 2, 6), x = between(rng, 2, 9);
      return whoIsRight(rng, {
        context: t(`On résout x ÷ ${a} = ${x}.`, `We solve x ÷ ${a} = ${x}.`, `نحل x ÷ ${a} = ${x}.`, `Resolvemos x ÷ ${a} = ${x}.`),
        a: S(`x = ${x} × ${a} = ${x * a}`), b: S(`x = ${x} ÷ ${a}`), right: 'a',
        why: t(`Le contraire de « diviser par ${a} » est « multiplier par ${a} ». Vérifie : ${x * a} ÷ ${a} = ${x}.`, `The inverse of “divide by ${a}” is “multiply by ${a}”. Check: ${x * a} ÷ ${a} = ${x}.`, `عكس القسمة على ${a} هو الضرب في ${a}. تحقق: ${x * a} ÷ ${a} = ${x}.`, `Lo inverso de dividir entre ${a} es multiplicar por ${a}. Comprueba: ${x * a} ÷ ${a} = ${x}.`),
      });
    } },
  ],
};

function digitSum(n: number) { return String(n).split('').reduce((s, d) => s + Number(d), 0); }
function pickTotal(i: number) { return [20, 25, 30][i]!; }
const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
/** Exposant en caractères surélevés. */
export function sup(n: number) { return String(n).split('').map(c => SUP[c] ?? c).join(''); }
