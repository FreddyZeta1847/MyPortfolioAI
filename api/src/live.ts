/**
 * live.ts
 *
 * The real parts of answer(): Azure OpenAI, the table and the archive, from the app's settings.
 * Returns null when a setting is missing: Pod is then "off", never half working. Settings: the four in
 * azure.ts, POD_TABLE_URL (store.ts) and POD_SECRET (the key of the visitors' daily codes).
 */
import { configured, chat, embed } from './azure';
import type { Parts } from './answer';
import knowledge from './knowledge.json';
import { tableStore } from './store';

export function liveParts(): Parts | null {
  const { POD_TABLE_URL: table, POD_SECRET: secret } = process.env;
  if (!configured() || !table || !secret) return null;
  const slugs = [...new Set([...knowledge.facts.matchAll(/^### .*\[\[([\w-]+)\]\]/gm)].map((m) => m[1]))];
  return { store: tableStore(table), secret, now: () => new Date(), knowledge, slugs, embed, chat };
}
