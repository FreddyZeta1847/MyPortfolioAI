/**
 * address.ts
 *
 * The visitor's address as Static Web Apps reports it. Never the FIRST value of x-forwarded-for: a
 * visitor can write that one. The last value is the one added by Azure itself.
 */
export function addressOf(header: (name: string) => string | null): string | null {
  return header('x-forwarded-for')?.split(',').pop()?.trim() || null;
}
