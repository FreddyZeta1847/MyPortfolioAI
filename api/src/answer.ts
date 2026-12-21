/**
 * answer.ts
 *
 * One question from start to end: checks the request, books a message on the counter, searches the
 * archive, asks the model and cleans what comes back. It knows nothing of Azure Functions or Vite:
 * functions/ask.ts and build/devApi.ts call it with a plain request, the tests with made-up parts.
 * Replies are plain text; refusals are an HTTP status with one of the codes below as the body.
 * Nothing here may log or keep a question, an answer or an address.
 */
import { AzureError, type ChatInput, type ChatResult } from './azure';
import { dayOf, note, take, type Outcome, type Refusal, type Store } from './counter';
import { contextPrompt, readAnswer, systemPrompt } from './prompt';
import { readTurns, visitorCode, type Problem } from './request';
import { search, type Piece } from './search';

export interface Ask { method: string; contentType: string; site: string | null; address: string | null; body: string }
export interface Reply { status: number; text: string }
export interface Parts {
  store: Store; secret: string; now: () => Date;
  knowledge: { facts: string; pieces: Piece[] }; slugs: string[];
  embed(texts: string[], timeoutMs: number): Promise<number[][]>;
  chat(input: ChatInput): Promise<ChatResult>;
}

export type Code = Problem | Refusal | 'busy';
const STATUS: Record<Code, number> = {
  bad_request: 400, too_long: 413, visitor_limit: 429, too_fast: 429,
  asleep_day: 503, asleep_month: 503, counter_down: 503, off: 503, busy: 503,
};
export const refuse = (code: Code): Reply => ({ status: STATUS[code], text: code });

const FILTERED = "I can't answer that one. Ask me about Federico's projects, skills or experience.";
const EMBED_TIMEOUT_MS = 3_000;

/** What to search for: a short follow-up ("and where does it run?") needs the question before it. */
export function searchText(turns: { role: string; content: string }[]): string {
  const asked = turns.filter((t) => t.role === 'user').map((t) => t.content);
  const last = asked[asked.length - 1];
  return last.length < 90 && asked.length > 1 ? `${asked[asked.length - 2]}\n${last}` : last;
}

export async function answer(ask: Ask, parts: Parts): Promise<Reply> {
  if (ask.method !== 'POST' || !ask.contentType.startsWith('application/json')) return refuse('bad_request');
  if (ask.site && ask.site !== 'same-origin') return refuse('bad_request'); // another website's page
  const turns = readTurns(ask.body);
  if (typeof turns === 'string') return refuse(turns);

  const now = parts.now();
  const visitor = visitorCode(ask.address, dayOf(now), parts.secret);
  const refusal = await take(parts.store, visitor, now);
  if (refusal) return refuse(refusal);

  const done = async (reply: Reply, outcome: Outcome) => { await note(parts.store, outcome, now); return reply; };
  try {
    const text = searchText(turns);
    const vector = await parts.embed([text], EMBED_TIMEOUT_MS).then((v) => v[0], () => null); // then words alone
    const pieces = search(text, vector, parts.knowledge.pieces);
    const result = await parts.chat({
      system: systemPrompt(parts.knowledge.facts, parts.slugs), context: contextPrompt(pieces, dayOf(now)), turns, visitor,
    });
    const { text: reply, unknown } = readAnswer(result.text, parts.slugs);
    if (result.filtered) return done({ status: 200, text: FILTERED }, { filtered: true });
    if (!reply) return done(refuse('busy'), { error: true });
    return done({ status: 200, text: reply }, { unknown });
  } catch (e) {
    if (e instanceof AzureError && e.filtered) return done({ status: 200, text: FILTERED }, { filtered: true });
    return done(refuse('busy'), { error: true });
  }
}
