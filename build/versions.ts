/**
 * build/versions.ts
 *
 * The current version of the released projects, read from their repositories while the site is being
 * built (vite.config.ts puts the result in __VERSIONS__), so a visitor's browser never contacts GitHub.
 * A project that cannot be read is left out: the page then shows the version written in the data.
 */
import type { Project } from '../src/types';

export async function readVersions(projects: Project[], get: typeof fetch = fetch): Promise<Record<string, string>> {
  const read = async (p: Project): Promise<[string, string] | null> => {
    if (!p.version) return null;
    try {
      const repo = p.githubUrl.replace('https://github.com/', '');
      const res = await get(`https://raw.githubusercontent.com/${repo}/HEAD/${p.version.file}`, { signal: AbortSignal.timeout(5000) });
      const version = res.ok ? ((await res.json()) as { version?: unknown })?.version : null;
      return typeof version === 'string' && /^\d+\.\d+\.\d+$/.test(version) ? [p.slug, version] : null;
    } catch { return null; }
  };
  return Object.fromEntries((await Promise.all(projects.map(read))).filter((v) => v !== null));
}
