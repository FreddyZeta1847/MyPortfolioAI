/**
 * prompt.test.ts
 *
 * What the visitor reads of a raw answer: one known link at most, no markers, whole sentences.
 */
import { expect, it } from 'vitest';
import { readAnswer } from './prompt';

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
