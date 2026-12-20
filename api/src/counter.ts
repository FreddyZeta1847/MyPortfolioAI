/**
 * counter.ts
 *
 * The spending cap: one row per month says how many messages were used, and take() books one before
 * the model is called. Limits: a message cap per month, a tenth of what is left per day, 40 a day and 6 a
 * minute per visitor. Two requests at once are told apart by the row's version (etag): the second one
 * reads again. When the row cannot be read or written nobody gets an answer, so a fault never costs money.
 * Only numbers are kept, plus today's visitor codes, emptied by the first message of a following day, also
 * when that day opens a new month and so a new row.
 */
export interface Row {
  count: number; day: string; dayCount: number; dayCap: number;
  visitors: Record<string, { n: number; minute: number; inMinute: number }>;
  filtered: number; errors: number; unknown: Record<string, number>;
}
export interface Store {
  isOff(): Promise<boolean>;
  read(month: string): Promise<{ row: Row; etag: string } | null>;
  /** Saves the row if nobody changed it since `etag` (null: if it does not exist yet). False = changed meanwhile. */
  write(month: string, row: Row, etag: string | null): Promise<boolean>;
}
export type Refusal = 'off' | 'asleep_month' | 'asleep_day' | 'visitor_limit' | 'too_fast' | 'counter_down';

export const LIMITS = { month: 2_500, dayShare: 0.1, visitorDay: 40, visitorMinute: 6 };
const TRIES = 12;

/** The day in Italy, "2026-12-20": months and days turn at Federico's midnight. */
export const dayOf = (now: Date): string => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(now);

const emptyRow = (): Row => ({ count: 0, day: '', dayCount: 0, dayCap: 0, visitors: {}, filtered: 0, errors: 0, unknown: {} });

/** The row on a given day: the first message of a new day empties the codes and sets the day's share. */
function onDay(row: Row, day: string): Row {
  if (row.day === day) return row;
  return { ...row, day, dayCount: 0, dayCap: Math.ceil((LIMITS.month - row.count) * LIMITS.dayShare), visitors: {} };
}

/** One message booked on the row, or the reason it cannot be. */
export function book(before: Row, visitor: string | null, now: Date): Row | Refusal {
  const row = onDay(before, dayOf(now));
  if (row.count >= LIMITS.month) return 'asleep_month';
  const minute = Math.floor(now.getTime() / 60_000);
  const seen = (visitor && row.visitors[visitor]) || { n: 0, minute, inMinute: 0 };
  const inMinute = seen.minute === minute ? seen.inMinute : 0;
  if (visitor && seen.n >= LIMITS.visitorDay) return 'visitor_limit';
  if (visitor && inMinute >= LIMITS.visitorMinute) return 'too_fast';
  if (row.dayCount >= row.dayCap) return 'asleep_day';
  const visitors = visitor ? { ...row.visitors, [visitor]: { n: seen.n + 1, minute, inMinute: inMinute + 1 } } : row.visitors;
  return { ...row, count: row.count + 1, dayCount: row.dayCount + 1, visitors };
}

/** Reads, changes and saves the month's row, starting again when someone else saved in between. */
async function change(store: Store, now: Date, edit: (row: Row) => Row | Refusal): Promise<Refusal | null> {
  const month = dayOf(now).slice(0, 7);
  for (let i = 0; i < TRIES; i++) {
    const found = await store.read(month);
    const next = edit(found?.row ?? emptyRow());
    if (typeof next === 'string') return next;
    if (await store.write(month, next, found?.etag ?? null)) return null;
    await new Promise((r) => setTimeout(r, Math.random() * 60 * (i + 1)));
  }
  return 'counter_down';
}

/** Empties the codes left in the last month that had messages: its own row is not written again. */
async function forgetLastMonth(store: Store, month: string): Promise<void> {
  const [year, number] = month.split('-').map(Number);
  const keys = Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(year, number - 2 - i, 1)).toISOString().slice(0, 7));
  const rows = await Promise.all(keys.map((key) => store.read(key)));
  const last = rows.findIndex(Boolean);
  const found = rows[last];
  if (found && Object.keys(found.row.visitors).length) await store.write(keys[last], { ...found.row, visitors: {} }, found.etag);
}

/** Books a message. null = go ahead. */
export async function take(store: Store, visitor: string | null, now: Date): Promise<Refusal | null> {
  try {
    if (await store.isOff()) return 'off';
    let newDay = false;
    const refusal = await change(store, now, (row) => { newDay = row.day !== dayOf(now); return book(row, visitor, now); });
    // on every new day, so a failed try is made good the day after
    if (!refusal && newDay) await forgetLastMonth(store, dayOf(now).slice(0, 7)).catch(() => null);
    return refusal;
  } catch {
    return 'counter_down';
  }
}

export interface Outcome { filtered?: boolean; error?: boolean; unknown?: string | null }

/** Adds what happened to the month's totals. Losing one is fine: never an error for the visitor. */
export async function note(store: Store, outcome: Outcome, now: Date): Promise<void> {
  if (!outcome.filtered && !outcome.error && !outcome.unknown) return;
  const { filtered, error, unknown } = outcome;
  await change(store, now, (row) => ({
    ...row, filtered: row.filtered + (filtered ? 1 : 0), errors: row.errors + (error ? 1 : 0),
    unknown: unknown ? { ...row.unknown, [unknown]: (row.unknown[unknown] ?? 0) + 1 } : row.unknown,
  })).catch(() => null);
}
