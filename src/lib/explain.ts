// Registre du niveau « Expliquer » : les questions par chapitre (src/lib/explain-*.ts), et le tirage d'une série.
import type { FigureKind } from './figures';
import type { Rng, Step } from './skill-kit';
import type { ExplainTemplate } from './explain-kit';
import { EXPLAIN_COLLEGE } from './explain-college';
import { EXPLAIN_LYCEE } from './explain-lycee';
import { EXPLAIN_TERMINALE } from './explain-terminale';
import { EXPLAIN_EXTRA } from './explain-extra';

const BASE: Partial<Record<FigureKind, ExplainTemplate[]>> = { ...EXPLAIN_COLLEGE, ...EXPLAIN_LYCEE, ...EXPLAIN_TERMINALE };
/** Les questions supplémentaires s'ajoutent en fin de liste : les indices existants (signalements) restent stables. */
export const EXPLAIN: Partial<Record<FigureKind, ExplainTemplate[]>> = Object.fromEntries(
  (Object.keys(BASE) as FigureKind[]).map(k => [k, [...BASE[k]!, ...(EXPLAIN_EXTRA[k] ? [EXPLAIN_EXTRA[k]] : [])]]),
);
export const hasExplain = (kind: FigureKind) => (EXPLAIN[kind]?.length ?? 0) > 0;
/** Identifiant d'une question : « chapitre.n ». */
export const explainId = (kind: FigureKind, n: number) => `${kind}.${n}`;
export function explainStep(id: string, seed: number, seeded: (s: number) => Rng): Step | null {
  const [kind, n] = id.split('.');
  const template = EXPLAIN[kind as FigureKind]?.[Number(n)];
  return template ? template.build(seeded(seed)) : null;
}
/** Les questions d'une série « Expliquer » pour une compétence : celles de la compétence d'abord, puis le reste du chapitre. */
export function explainSeries(kind: FigureKind, skillId: string, length: number, rng: Rng): string[] {
  const list = EXPLAIN[kind] ?? [];
  if (!list.length) return [];
  const ids = list.map((tpl, i) => ({ id: explainId(kind, i), mine: tpl.skill === skillId, r: rng() }));
  ids.sort((x, y) => Number(y.mine) - Number(x.mine) || x.r - y.r);
  const out: string[] = [];
  for (let i = 0; out.length < length; i++) out.push(ids[i % ids.length]!.id);
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [out[i], out[j]] = [out[j]!, out[i]!]; }
  return out;
}
