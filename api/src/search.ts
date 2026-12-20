/**
 * search.ts
 *
 * The search over Pod's archive (knowledge.json): every piece is ranked twice, by meaning (embeddings,
 * so an Italian question finds an English README) and by shared words (names such as "Litestream"), and
 * the two rankings are merged. Without a question vector (Azure slow or down) only the words count.
 */
import { similarity, unpackVector } from './vector';

export interface Piece { id: string; source: string; title: string; text: string; v: string }

const words = (s: string): string[] => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').match(/[\p{L}\d]{3,}/gu) ?? [];

/** How much each piece shares with the question; rare words weigh more, words in the title twice. */
function byWords(question: string, pieces: Piece[]): number[] {
  const asked = [...new Set(words(question))];
  const bags = pieces.map((p) => ({ title: new Set(words(p.title)), text: new Set(words(p.text)) }));
  const weight = asked.map((w) => {
    const hits = bags.filter((b) => b.title.has(w) || b.text.has(w)).length;
    return Math.log((pieces.length + 1) / (hits + 0.5));
  });
  return bags.map((b) => asked.reduce((sum, w, i) => sum + (b.title.has(w) ? 2 : b.text.has(w) ? 1 : 0) * weight[i], 0));
}

/** Position of each piece in a ranking, best first; a piece that scores nothing has no place in it. */
function places(scores: number[]): Map<number, number> {
  const order = scores.map((s, i) => [s, i]).filter(([s]) => s > 0).sort((a, b) => b[0] - a[0]);
  return new Map(order.map(([, i], place) => [i, place]));
}

export function search(question: string, vector: number[] | null, pieces: Piece[], k = 5): Piece[] {
  const rankings: [Map<number, number>, number][] = [[places(byWords(question, pieces)), 1]];
  if (vector) rankings.push([places(pieces.map((p) => similarity(vector, unpackVector(p.v)))), 2]);
  const score = (i: number) => rankings.reduce((sum, [r, weight]) => sum + (r.has(i) ? weight / (20 + r.get(i)!) : 0), 0);
  return pieces.map((p, i) => ({ p, s: score(i) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, k).map((x) => x.p);
}
