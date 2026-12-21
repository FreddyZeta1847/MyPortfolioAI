/**
 * prompt.test.ts
 *
 * What the visitor reads of a raw answer: one known link at most, no markers, whole sentences.
 */
import { expect, it } from 'vitest';
import { readAnswer, systemPrompt } from './prompt';

it.each([
  ['It runs on Azure. [[jarvis]]', 'It runs on Azure. [[jarvis]]', null],
  ['**Yes**, twice. [[jarvis]] [[contact]]', 'Yes, twice. [[jarvis]]', null],
  ['Reach him through [[contact]].', 'Reach him through Contact. [[contact]]', null],
  ['Ask him directly: [[contact]]', 'Ask him directly. [[contact]]', null],
  ['No idea. [[nowhere]] [[unknown:salary]]', 'No idea.', 'salary'],
  ['No idea. [[Unknown: Salary ]]', 'No idea.', 'salary'],
  ['No idea. [[unknown]]', 'No idea.', 'other'],
  ['First line.\n\nSecond line. [[contact]]', 'First line.\n\nSecond line. [[contact]]', null],
  ['[[contact]]', '', null],
])('%s', (raw, text, unknown) => {
  expect(readAnswer(raw, ['jarvis'])).toEqual({ text, unknown });
});

it('tells Pod to answer a bare greeting as himself, and a greeting with a question by answering it', () => {
  const rule = systemPrompt('', []).split('\n').find((line) => line.includes('only a greeting')) ?? '';
  expect(rule).toMatch(/answer as yourself, in the first person/);
  expect(rule).toContain('Never call yourself "he".'); // gpt-5.4-mini answered "hi" with "He can help…"
  expect(rule).toMatch(/also asks something, skip the introduction/); // "ciao, che studi ha fatto?" is a question, not a greeting
  expect(systemPrompt('', [])).toMatch(/Visitor: hi, does he know Python\?\nPod: Hi! Yes, among other projects/);
  expect(systemPrompt('', [])).toMatch(/Visitor: hi\nPod: Hi! I'm Pod/);
});
