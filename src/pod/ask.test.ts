/**
 * ask.test.ts
 *
 * The conversation sent to the server fits its limits, links come from the closed list, and the ready
 * answers point somewhere real.
 */
import { expect, it } from 'vitest';
import { READY, recentLines, splitAnswer, type Line } from './ask';

const talk = (n: number, size = 5): Line[] => Array.from({ length: n }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: 'x'.repeat(size) }));

it('sends three exchanges and the question, starting with a question', () => {
  expect(recentLines(talk(1))).toHaveLength(1);
  expect(recentLines(talk(21))).toHaveLength(7);
  expect(recentLines(talk(21))[0].role).toBe('user');
});
it('drops old exchanges when they are too long, never the question', () => {
  const kept = recentLines(talk(7, 900));
  expect(kept).toHaveLength(3);
  expect(kept[0].role).toBe('user');
  expect(recentLines(talk(1, 5000))).toHaveLength(1);
});
it('turns a known marker into a link and drops the others', () => {
  expect(splitAnswer('A voice app. [[jarvis]]')).toEqual({ text: 'A voice app.', link: { to: '/projects/jarvis', section: null, label: 'See Jarvis' } });
  expect(splitAnswer('Write. [[contact]]').link).toMatchObject({ to: '/', section: 'contact' });
  expect(splitAnswer('Odd. [[https://evil.example]]')).toEqual({ text: 'Odd.', link: null });
});
it('has a working link in every ready answer', () => {
  for (const r of READY) expect(splitAnswer(r.answer).link).not.toBeNull();
});
