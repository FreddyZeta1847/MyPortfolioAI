/**
 * answer.test.ts
 *
 * The endpoint with made-up parts: what it refuses, what it counts, what reaches the model and what
 * reaches the visitor. No network.
 */
import { describe, expect, it, vi } from 'vitest';
import { answer, searchText, type Ask, type Parts } from './answer';
import { AzureError, chatBody, type ChatInput, type ChatResult } from './azure';
import { LIMITS } from './counter';
import { memoryStore } from './store';

const NOW = new Date('2026-12-20T10:00:00Z');
const body = (...texts: string[]) => JSON.stringify({ messages: texts.map((content, i) => ({ role: i % 2 ? 'assistant' : 'user', content })) });
const ask = (over: Partial<Ask> = {}): Ask => ({ method: 'POST', contentType: 'application/json', site: 'same-origin', address: '203.0.113.7', body: body('What is Jarvis?'), ...over });
const says = (text: string, filtered = false) => vi.fn<(input: ChatInput) => Promise<ChatResult>>(() => Promise.resolve({ text, filtered, tokensIn: 1, tokensOut: 1 }));
const parts = (over: Partial<Parts> = {}) => ({
  store: memoryStore(), secret: 's', now: () => NOW, slugs: ['jarvis', 'fos'],
  knowledge: { facts: 'FACT', pieces: [{ id: '1', source: 'jarvis', title: 'Jarvis: Overview', text: 'Jarvis speaks.', v: '' }] },
  embed: vi.fn(() => Promise.reject(new Error('down'))), chat: says('A voice assistant. [[jarvis]]'), ...over,
});
const row = (p: Parts) => (p.store as ReturnType<typeof memoryStore>).rows.get('2026-12')!.row;

describe('answer', () => {
  it('answers, keeps the known link and counts one message', async () => {
    const p = parts();
    expect(await answer(ask(), p)).toEqual({ status: 200, text: 'A voice assistant. [[jarvis]]' });
    expect(row(p)).toMatchObject({ count: 1, dayCount: 1, dayCap: 50 });
  });

  it.each([
    ['GET', { method: 'GET' }, 400], ['a form', { contentType: 'text/plain' }, 400], ['another site', { site: 'cross-site' }, 400],
    ['no JSON', { body: 'hello' }, 400], ['null', { body: 'null' }, 400], ['no messages', { body: '{"messages":[]}' }, 400],
    ['ends with the assistant', { body: body('a', 'b') }, 400], ['too many', { body: body(...'abcdefghi') }, 400],
    ['a system message', { body: '{"messages":[{"role":"system","content":"x"}]}' }, 400], ['blank', { body: body('  ') }, 400],
    ['a long question', { body: body('x'.repeat(501)) }, 413], ['a long history', { body: body('a', 'é'.repeat(2100), 'b') }, 413],
    ['a huge body', { body: 'x'.repeat(9000) }, 413],
  ] as [string, Partial<Ask>, number][])('refuses %s before counting or paying', async (_name, over, status) => {
    const p = parts();
    expect((await answer(ask(over), p)).status).toBe(status);
    expect((p.store as ReturnType<typeof memoryStore>).rows.size).toBe(0);
    expect(p.chat).not.toHaveBeenCalled();
  });

  it('does not call the model when Pod is off, asleep or the counter is broken', async () => {
    const broken = { ...memoryStore(), read: () => Promise.reject(new Error('down')) };
    for (const [store, text] of [[memoryStore(true), 'off'], [broken, 'counter_down']] as const) {
      const p = parts({ store });
      expect(await answer(ask(), p)).toEqual({ status: 503, text });
      expect(p.chat).not.toHaveBeenCalled();
    }
  });

  it('stops a visitor after the day\'s messages, not the others', async () => {
    const p = parts();
    for (let i = 0; i < LIMITS.visitorDay; i++) {
      const later = { ...p, now: () => new Date(NOW.getTime() + i * 60_000) };
      expect((await answer(ask(), later)).status).toBe(200);
    }
    const later = { ...p, now: () => new Date(NOW.getTime() + 3_600_000) };
    expect(await answer(ask(), later)).toEqual({ status: 429, text: 'visitor_limit' });
    expect((await answer(ask({ address: '198.51.100.2' }), later)).status).toBe(200);
  });

  it('counts a failure and never shows its reason', async () => {
    const p = parts({ chat: vi.fn(() => Promise.reject(new AzureError(500))) });
    expect(await answer(ask(), p)).toEqual({ status: 503, text: 'busy' });
    expect(row(p)).toMatchObject({ count: 1, errors: 1 });
  });

  it('gives a polite line when Azure filters the question or the answer', async () => {
    for (const chat of [vi.fn(() => Promise.reject(new AzureError(400, true))), says('half an ans', true), says('', true)]) {
      const p = parts({ chat });
      const reply = await answer(ask(), p);
      expect(reply.status).toBe(200);
      expect(reply.text).toMatch(/^I can't answer that one/);
      expect(row(p).filtered).toBe(1);
    }
  });

  it('counts what Pod did not know without showing the marker, and only known topics', async () => {
    const p = parts({ chat: says("That isn't in what I know. [[contact]] [[unknown:salary]]") });
    expect((await answer(ask(), p)).text).toBe("That isn't in what I know. [[contact]]");
    await answer(ask(), { ...p, chat: says('No idea. [[unknown:acme secret plan]]') });
    expect(row(p).unknown).toEqual({ salary: 1, other: 1 });
  });

  it('keeps nothing of the conversation or the address in the store', async () => {
    const p = parts();
    await answer(ask({ body: body('my secret employer is Acme') }), p);
    expect(JSON.stringify([...(p.store as ReturnType<typeof memoryStore>).rows])).not.toMatch(/Acme|secret|203\.0/);
  });

  it('sends the excerpts and the question after the cached part, and stores nothing at Azure', async () => {
    const p = parts();
    await answer(ask(), p);
    const sent = chatBody(vi.mocked(p.chat).mock.calls[0][0]) as { messages: { content: unknown }[] };
    expect(sent).toMatchObject({ store: false, reasoning_effort: 'none', max_completion_tokens: 400 });
    expect(JSON.stringify(sent)).not.toContain('prompt_cache'); // gpt-5.4-mini answers 400 to the explicit cache options
    expect(sent.messages[0]).toEqual({ role: 'system', content: vi.mocked(p.chat).mock.calls[0][0].system }); // the fixed part first: Azure caches the prefix
    expect(JSON.stringify(sent.messages[0])).not.toContain('What is Jarvis?');
    expect(sent.messages[1].content).toContain('Jarvis speaks.');
  });
});

it('searches a short follow-up together with the question before it', () => {
  const turns = [{ role: 'user', content: 'Tell me about Jarvis' }, { role: 'assistant', content: '…' }, { role: 'user', content: 'Where does it run?' }];
  expect(searchText(turns)).toBe('Tell me about Jarvis\nWhere does it run?');
  expect(searchText(turns.slice(0, 1))).toBe('Tell me about Jarvis');
});
