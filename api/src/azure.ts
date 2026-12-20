/**
 * azure.ts
 *
 * The two calls to Azure OpenAI: embed() for the search and chat() for the answer. Plain fetch, no
 * retries (each one would be paid and counted once). Settings, read when called: AZURE_OPENAI_ENDPOINT,
 * AZURE_OPENAI_KEY, POD_CHAT_DEPLOYMENT, POD_EMBED_DEPLOYMENT. Errors carry only the status: never the
 * question, the answer or the key.
 */
export interface Message { role: 'system' | 'user' | 'assistant'; content: string }
export interface ChatInput { system: string; context: string; turns: Message[]; visitor: string | null }
export interface ChatResult { text: string; filtered: boolean; tokensIn: number; tokensOut: number }

export const MAX_TOKENS_OUT = 400;
export const EMBED_SIZE = 256;

export class AzureError extends Error {
  readonly filtered: boolean;
  constructor(status: number, filtered = false) { super(`azure ${status}`); this.filtered = filtered; }
}

export const configured = (): boolean =>
  ['AZURE_OPENAI_ENDPOINT', 'AZURE_OPENAI_KEY', 'POD_CHAT_DEPLOYMENT', 'POD_EMBED_DEPLOYMENT'].every((k) => !!process.env[k]);

async function post(path: string, body: object, timeoutMs: number): Promise<unknown> {
  const res = await fetch(`${process.env.AZURE_OPENAI_ENDPOINT?.replace(/\/$/, '')}/openai/v1/${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'api-key': process.env.AZURE_OPENAI_KEY ?? '' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (res.ok) return res.json();
  const error = (await res.json().catch(() => null)) as { error?: { code?: string } } | null;
  throw new AzureError(res.status, error?.error?.code === 'content_filter');
}

export async function embed(input: string[], timeoutMs = 60_000): Promise<number[][]> {
  const res = await post('embeddings', { model: process.env.POD_EMBED_DEPLOYMENT, input, dimensions: EMBED_SIZE }, timeoutMs);
  return (res as { data: { embedding: number[] }[] }).data.map((d) => d.embedding);
}

/** The request body: the cache ends with the fixed instructions, so nothing a visitor writes is cached. */
export function chatBody({ system, context, turns, visitor }: ChatInput): object {
  return {
    model: process.env.POD_CHAT_DEPLOYMENT,
    messages: [
      { role: 'system', content: [{ type: 'text', text: system, prompt_cache_breakpoint: { mode: 'explicit' } }] },
      { role: 'system', content: context },
      ...turns,
    ],
    reasoning_effort: 'none',
    max_completion_tokens: MAX_TOKENS_OUT,
    store: false,
    prompt_cache_options: { mode: 'explicit' },
    ...(visitor ? { safety_identifier: visitor } : {}),
  };
}

export async function chat(input: ChatInput): Promise<ChatResult> {
  const res = (await post('chat/completions', chatBody(input), 25_000)) as {
    choices: { message: { content: string | null }; finish_reason: string }[];
    usage?: { prompt_tokens: number; completion_tokens: number };
  };
  const choice = res.choices[0];
  return {
    text: choice?.message.content ?? '', filtered: choice?.finish_reason === 'content_filter',
    tokensIn: res.usage?.prompt_tokens ?? 0, tokensOut: res.usage?.completion_tokens ?? 0,
  };
}
