/**
 * counter.test.ts
 *
 * The spending cap: month, day and visitor limits, the new day, two requests at once, and the
 * visitor's code.
 */
import { describe, expect, it } from 'vitest';
import { addressOf } from './address';
import { book, dayOf, LIMITS, take, type Row } from './counter';
import { networkOf, visitorCode } from './request';
import { memoryStore } from './store';

const NOW = new Date('2026-12-20T10:00:00Z');
const row = (over: Partial<Row> = {}): Row => ({ count: 0, day: '2026-12-20', dayCount: 0, dayCap: 50, visitors: {}, filtered: 0, errors: 0, unknown: {}, ...over });

describe('book', () => {
  it('sleeps at the month\'s and at the day\'s cap', () => {
    expect(LIMITS.visitorDay).toBeLessThanOrEqual(Math.ceil(LIMITS.month * LIMITS.dayShare) / 3); // one visitor never empties a fresh day
    expect(LIMITS.month).toBe(500); // 500 × 0.01 € worst case = the 5 € cap with gpt-5.4-mini
    expect(book(row({ count: LIMITS.month }), 'v', NOW)).toBe('asleep_month');
    expect(book(row({ count: LIMITS.month - 1 }), 'v', NOW)).not.toBe('asleep_month');
    expect(book(row({ dayCount: 50 }), 'v', NOW)).toBe('asleep_day');
  });
  it('starts a new day with a tenth of what is left and no visitor codes', () => {
    const next = book(row({ day: '2026-12-19', count: 300, dayCount: 99, visitors: { old: { n: 40, minute: 0, inMinute: 1 } } }), 'v', NOW) as Row;
    expect(next).toMatchObject({ day: '2026-12-20', count: 301, dayCount: 1, dayCap: 20 });
    expect(Object.keys(next.visitors)).toEqual(['v']);
  });
  it('lets six a minute through, then asks to slow down until the next minute', () => {
    let r: Row = row();
    for (let i = 0; i < 6; i++) r = book(r, 'v', NOW) as Row;
    expect(book(r, 'v', NOW)).toBe('too_fast');
    expect(book(r, 'v', new Date(NOW.getTime() + 60_000))).toMatchObject({ count: 7 });
  });
  it('without an address only the shared limits count', () => {
    expect((book(row(), null, NOW) as Row).visitors).toEqual({});
  });
});

it('never loses a message when many arrive at once, over a slow table', async () => {
  const store = memoryStore();
  const { read, write } = store;
  const slow = () => new Promise((r) => setTimeout(r, 10));
  store.read = async (m) => { await slow(); return read(m); };
  store.write = async (m, r, e) => { await slow(); return write(m, r, e); };
  const results = await Promise.all(Array.from({ length: 10 }, (_, i) => take(store, `v${i}`, NOW)));
  expect(results).toEqual(Array(10).fill(null));
  expect(store.rows.get('2026-12')?.row.count).toBe(10);
});

it('the first message of a new month empties the codes left in the last one, even after a silent month', async () => {
  const store = memoryStore();
  await take(store, 'old', new Date('2026-12-31T10:00:00Z'));
  expect(Object.keys(store.rows.get('2026-12')!.row.visitors)).toEqual(['old']);
  await take(store, 'new', new Date('2027-02-01T10:00:00Z'));
  expect(store.rows.get('2026-12')?.row).toMatchObject({ count: 1, visitors: {} });
  expect(Object.keys(store.rows.get('2027-02')!.row.visitors)).toEqual(['new']);
  const { etag } = store.rows.get('2026-12')!;
  await take(store, 'new', new Date('2027-02-02T10:00:00Z'));
  expect(store.rows.get('2026-12')!.etag).toBe(etag); // already empty: not written again
});

it('takes the address Azure adds, never the one a visitor can write', () => {
  const header = (value: string | null) => () => value;
  expect(addressOf(header('1.2.3.4, 203.0.113.9:5555'))).toBe('203.0.113.9:5555');
  expect(addressOf(header(null))).toBeNull();
});

it('turns the day at midnight in Italy', () => {
  expect(dayOf(new Date('2026-12-31T22:59:00Z'))).toBe('2026-12-31');
  expect(dayOf(new Date('2026-12-31T23:01:00Z'))).toBe('2027-01-01');
});

describe('visitorCode', () => {
  it('is the same for a day and changes the next one', () => {
    const code = visitorCode('203.0.113.7:5123', '2026-12-20', 's');
    expect(code).toMatch(/^[\w-]{12}$/);
    expect(visitorCode('203.0.113.7', '2026-12-20', 's')).toBe(code);
    expect(visitorCode('203.0.113.7', '2026-12-21', 's')).not.toBe(code);
  });
  it('takes an IPv6 address as its network and refuses what is not an address', () => {
    expect(networkOf('2001:db8:1:2:aaaa::1')).toBe('2001:db8:1:2');
    expect(networkOf('[2001:0db8:1:2::9]:443')).toBe('2001:db8:1:2');
    expect(networkOf('2001:db8::1')).toBe('2001:db8:0:0');
    expect(networkOf('::ffff:203.0.113.7')).toBe('203.0.113.7');
    expect(networkOf('unknown')).toBeNull();
    expect(visitorCode(null, '2026-12-20', 's')).toBeNull();
  });
});
