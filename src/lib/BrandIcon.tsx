/**
 * BrandIcon.tsx
 *
 * Technology logos, bundled from simple-icons (no request to other sites). iconFor() finds a logo
 * by simple-icons slug or by the exact display name used in the data; BrandIcon draws it in cream,
 * or the name's initials when the logo does not exist (Azure, OpenAI, Twilio… are not in simple-icons).
 */
import {
  siClaude, siCplusplus, siCursor, siDocker, siDotnet, siExpress, siFastapi, siFlask, siGit, siGithub,
  siGithubactions, siGodotengine, siGooglecalendar, siJavascript, siMediapipe, siMongodb, siNodedotjs,
  siOllama, siOpenjdk, siPython, siPytorch, siRaspberrypi, siReact, siSqlite, siSvelte,
  siSvg, siTailwindcss, siTauri, siTypescript,
} from 'simple-icons';
import type { SimpleIcon } from 'simple-icons';

const ICONS: SimpleIcon[] = [
  siClaude, siCplusplus, siCursor, siDocker, siDotnet, siExpress, siFastapi, siFlask, siGit, siGithub,
  siGithubactions, siGodotengine, siGooglecalendar, siJavascript, siMediapipe, siMongodb, siNodedotjs,
  siOllama, siOpenjdk, siPython, siPytorch, siRaspberrypi, siReact, siSqlite, siSvelte,
  siSvg, siTailwindcss, siTauri, siTypescript,
];
const BY_SLUG = new Map(ICONS.map((i) => [i.slug, i]));
// Display names in the data that differ from the slug
const BY_NAME: Record<string, string> = {
  'Claude Code': 'claude', 'Node hooks': 'nodedotjs', 'Node.js': 'nodedotjs', 'Google Calendar': 'googlecalendar',
  'Raspberry Pi': 'raspberrypi', Godot: 'godotengine', 'C++': 'cplusplus', '.NET': 'dotnet', 'GitHub Actions': 'githubactions',
};

export function iconFor(nameOrSlug: string): { path: string; title: string } | null {
  const icon = BY_SLUG.get(BY_NAME[nameOrSlug] ?? nameOrSlug.toLowerCase());
  return icon ? { path: icon.path, title: icon.title } : null;
}

/** One letter per word; a single word gives its first two letters, or itself when it is that short (SQL). */
export function initials(name: string): string {
  const words = name.split(/[\s.]+/).filter(Boolean);
  const short = words.length === 1 ? (words[0].length <= 3 ? words[0] : words[0].slice(0, 2)) : words.map((w) => w[0]).join('').slice(0, 2);
  return short.toUpperCase();
}

export function BrandIcon({ name, size = 16 }: { name: string; size?: number }) {
  const icon = iconFor(name);
  if (!icon) return <em className="brand-initials" aria-hidden="true">{initials(name)}</em>;
  return (
    <svg className="brand-icon" width={size} height={size} viewBox="0 0 24 24" fill="#f6efe4" aria-hidden="true">
      <path d={icon.path} />
    </svg>
  );
}
