/**
 * vector.ts
 *
 * Embeddings kept small: packVector() turns a list of numbers into one signed byte each, as base64
 * (256 numbers = 344 characters in knowledge.json); unpackVector() reads them back and similarity()
 * compares two of them (cosine, -1..1).
 */
export function packVector(v: number[]): string {
  const max = Math.max(...v.map(Math.abs)) || 1;
  return Buffer.from(Int8Array.from(v, (x) => Math.round((x / max) * 127)).buffer).toString('base64');
}

export function unpackVector(s: string): Int8Array {
  const bytes = Buffer.from(s, 'base64');
  return new Int8Array(bytes.buffer, bytes.byteOffset, bytes.length);
}

export function similarity(a: ArrayLike<number>, b: ArrayLike<number>): number {
  let dot = 0, aa = 0, bb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; aa += a[i] * a[i]; bb += b[i] * b[i]; }
  return dot / (Math.sqrt(aa * bb) || 1);
}
