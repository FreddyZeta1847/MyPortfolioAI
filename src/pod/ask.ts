/**
 * ask.ts
 *
 * The conversation's plain part: askPod() sends the last exchanges to /api/ask and always comes back
 * with a line to show, splitAnswer() separates an answer from its [[link]], and the three questions
 * ready to click have their answers written here, so they work even when Pod is asleep or offline.
 * The conversation lives in memory only: nothing is stored in the browser.
 */
import { projects } from '../data/projects';

export interface Line { role: 'user' | 'assistant'; content: string }
export interface Answer { text: string; ok: boolean; asleep?: boolean }
export interface Link { to: string; section: string | null; label: string }

export const MAX_QUESTION = 500;
const MAX_BYTES = 3_800; // the server takes 4,000
const TIMEOUT_MS = 32_000;

export const READY: { question: string; answer: string }[] = [
  { question: 'What has Federico built with AI agents?',
    answer: 'Two good examples. Jarvis is a voice assistant where an orchestrator hands each request to one of four specialist agents: expenses, calendar, email and weather. blueprint is a Claude Code plugin that turns a vague idea into staged, reviewed work. [[jarvis]]' },
  { question: 'Which project should I look at first?',
    answer: 'Start with blueprint, the main one: it shows how Federico plans, checks and delivers work done with coding agents. [[blueprint]]' },
  { question: 'Is Federico open to internships?',
    answer: 'Yes: internships, junior roles and freelance web work. For dates and details, ask Federico directly. [[contact]]' },
];

const ASLEEP = 'You can still use the three questions below, or write to Federico. [[contact]]';
const REFUSALS: Record<string, string> = {
  visitor_limit: `That's all my answers for you today: there is a daily limit. ${ASLEEP}`,
  too_fast: 'One moment: too many questions in a minute. Try again shortly.',
  asleep_day: `I've used up today's energy, so I'm asleep until tomorrow. ${ASLEEP}`,
  asleep_month: `I've used up this month's energy, so I'm asleep until next month. ${ASLEEP}`,
  off: `I'm switched off right now. ${ASLEEP}`,
  counter_down: `I can't answer right now. ${ASLEEP}`,
  too_long: 'That is a bit long for me. Can you ask it in fewer words?',
};
const FAILED = "I couldn't reach my brain just now. Try again in a moment.";

/** The newest lines that fit: three exchanges and the question, starting with a question. */
export function recentLines(lines: Line[]): Line[] {
  let kept = lines.slice(-7);
  const bytes = () => new TextEncoder().encode(kept.map((l) => l.content).join('')).length;
  while (kept.length > 1 && (kept[0].role !== 'user' || bytes() > MAX_BYTES)) kept = kept.slice(1);
  return kept;
}

export async function askPod(lines: Line[]): Promise<Answer> {
  try {
    const res = await fetch('/api/ask', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ messages: recentLines(lines) }), signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const text = (await res.text()).trim();
    if (res.ok && text && res.headers.get('content-type')?.startsWith('text/plain')) return { text, ok: true };
    return { text: REFUSALS[text] ?? FAILED, ok: false, asleep: text.startsWith('asleep') };
  } catch {
    return { text: FAILED, ok: false };
  }
}

const SECTIONS: Record<string, string> = { work: 'See the projects', skills: 'See the skills', experience: 'See the experience', education: 'See the studies', contact: 'Contact Federico' };

/** "Text. [[jarvis]]" → the text and where the link goes. An unknown name is dropped. */
export function splitAnswer(answer: string): { text: string; link: Link | null } {
  const name = answer.match(/\[\[([\w-]+)\]\]/)?.[1] ?? '';
  const project = projects.find((p) => p.slug === name);
  const text = answer.replace(/\s*\[\[[^\]]*\]\]/g, '').trim();
  if (project) return { text, link: { to: `/projects/${project.slug}`, section: null, label: `See ${project.title}` } };
  return { text, link: SECTIONS[name] ? { to: '/', section: name, label: SECTIONS[name] } : null };
}
