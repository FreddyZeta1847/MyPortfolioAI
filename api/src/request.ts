/**
 * request.ts
 *
 * The door of the endpoint: what a request must look like (readTurns) and who is asking, without
 * keeping it (visitorCode: a code from the day, the address and a secret, different every day).
 */
import { createHmac } from 'node:crypto';
import { isIPv4, isIPv6 } from 'node:net';
import type { Message } from './azure';

export const MAX_BODY = 8_000;
export const MAX_QUESTION = 500;
export const MAX_TURNS_BYTES = 4_000;
const MAX_MESSAGES = 7; // three exchanges and the new question

export type Problem = 'bad_request' | 'too_long';

/** The conversation in the body: user and assistant in turn, the last one the question. */
export function readTurns(body: string): Message[] | Problem {
  if (Buffer.byteLength(body) > MAX_BODY) return 'too_long';
  let list: unknown;
  try { list = (JSON.parse(body) as { messages?: unknown } | null)?.messages; } catch { return 'bad_request'; }
  if (!Array.isArray(list) || list.length === 0 || list.length > MAX_MESSAGES || list.length % 2 === 0) return 'bad_request';
  const turns: Message[] = [];
  for (const [i, m] of (list as Partial<Message>[]).entries()) {
    const role = i % 2 === 0 ? 'user' : 'assistant';
    if (m?.role !== role || typeof m.content !== 'string' || !m.content.trim()) return 'bad_request';
    turns.push({ role, content: m.content.trim() });
  }
  const long = turns.some((t) => t.role === 'user' && t.content.length > MAX_QUESTION);
  return long || Buffer.byteLength(turns.map((t) => t.content).join('')) > MAX_TURNS_BYTES ? 'too_long' : turns;
}

/** The address without its port; an IPv6 one only as its network (first 64 bits): one home, one code. */
export function networkOf(address: string): string | null {
  const plain = address.trim().replace(/^\[([^\]]+)\](:\d+)?$/, '$1').replace(/^(\d+\.\d+\.\d+\.\d+):\d+$/, '$1').replace(/^::ffff:(?=\d+\.)/i, '');
  if (isIPv4(plain)) return plain;
  if (!isIPv6(plain)) return null;
  const [head, tail] = plain.split('::');
  const left = head ? head.split(':') : [], right = tail ? tail.split(':') : [];
  const full = tail === undefined ? left : [...left, ...Array<string>(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right];
  return full.slice(0, 4).map((x) => parseInt(x, 16).toString(16)).join(':');
}

export function visitorCode(address: string | null, day: string, secret: string): string | null {
  const network = address && networkOf(address);
  return network ? createHmac('sha256', secret).update(`${day}|${network}`).digest('base64url').slice(0, 12) : null;
}
