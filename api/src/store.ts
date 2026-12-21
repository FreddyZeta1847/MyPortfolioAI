/**
 * store.ts
 *
 * Where the counter's rows live. tableStore() is Azure Table Storage over its REST interface, reached
 * with a limited link (POD_TABLE_URL: the table's address with a token that can read, add and update,
 * never delete). memoryStore() keeps them in memory, for the tests.
 * Rows: one per month ("2026-12") and, when Pod must stop, one called "switch" with Off = true.
 */
import type { Row, Store } from './counter';

const TIMEOUT_MS = 2_000;
const HEADERS = { accept: 'application/json;odata=nometadata', 'x-ms-version': '2020-12-06' };

export function tableStore(tableUrl: string): Store {
  const url = new URL(tableUrl);
  const rowUrl = (key: string) => `${url.origin}${url.pathname}(PartitionKey='pod',RowKey='${key}')${url.search}`;
  const call = (target: string, init: RequestInit = {}) =>
    fetch(target, { ...init, headers: { ...HEADERS, ...init.headers }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  const get = async (key: string) => {
    const res = await call(rowUrl(key));
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`table ${res.status}`);
    return { entity: (await res.json()) as { Data?: string; Off?: boolean }, etag: res.headers.get('etag') ?? '' };
  };
  return {
    isOff: async () => (await get('switch'))?.entity.Off === true,
    async read(month) {
      const found = await get(month);
      return found && { row: JSON.parse(found.entity.Data ?? '') as Row, etag: found.etag };
    },
    async write(month, row, etag) {
      const body = JSON.stringify({ PartitionKey: 'pod', RowKey: month, Data: JSON.stringify(row) });
      const res = etag === null
        ? await call(url.href, { method: 'POST', body, headers: { 'content-type': 'application/json', prefer: 'return-no-content' } })
        : await call(rowUrl(month), { method: 'PUT', body, headers: { 'content-type': 'application/json', 'if-match': etag } });
      if (res.status === 409 || res.status === 412) return false; // someone else saved first
      if (!res.ok) throw new Error(`table ${res.status}`);
      return true;
    },
  };
}

export function memoryStore(off = false): Store & { rows: Map<string, { row: Row; etag: string }> } {
  const rows = new Map<string, { row: Row; etag: string }>();
  let version = 0;
  return {
    rows,
    isOff: async () => off,
    read: async (month) => rows.get(month) ?? null,
    write: async (month, row, etag) => {
      if ((rows.get(month)?.etag ?? null) !== etag) return false;
      rows.set(month, { row, etag: String(++version) });
      return true;
    },
  };
}
