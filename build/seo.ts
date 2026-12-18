/**
 * build/seo.ts
 *
 * Search engines at build time. The site is one HTML page that React fills in, so after `vite build`
 * this plugin writes what crawlers (Google, Bing) read before any script runs:
 * - dist/projects/<slug>/index.html: the same page with that project's own title, description,
 *   canonical URL, link-preview tags and structured data (Static Web Apps serves it for /projects/<slug>);
 * - dist/sitemap.xml with the home page and every project page, and dist/robots.txt pointing to it.
 * The string functions are pure, so seo.test.ts checks them without a build.
 */
import type { Plugin } from 'vite';
import type { Project } from '../src/types';

export const SITE = 'https://federicosantini.dev';

export interface Head { title: string; description: string; url: string; jsonLd: object }

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The head of a project page, from its data. */
export function projectHead(p: Project): Head {
  const url = `${SITE}/projects/${p.slug}`;
  return {
    title: `${p.title}: ${p.hook.replace(/\.$/, '')} — Federico Santini`,
    description: `${p.kind}. ${p.problem} ${p.how}`.slice(0, 300),
    url,
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'SoftwareSourceCode', name: p.title, description: p.hook, url,
      codeRepository: p.githubUrl, keywords: p.technologies.join(', '),
      author: { '@type': 'Person', name: 'Federico Santini', url: SITE },
    },
  };
}

/** Replaces one tag's attribute value, failing loudly if the tag is gone from index.html. */
function swap(html: string, pattern: RegExp, value: string): string {
  if (!pattern.test(html)) throw new Error(`seo: ${pattern} not found in index.html`);
  return html.replace(pattern, (_m, before: string, after: string) => before + value + after);
}

/** index.html with the head of another page. */
export function withHead(html: string, h: Head): string {
  let out = swap(html, /(<title>)[^<]*(<\/title>)/, escape(h.title));
  out = swap(out, /(<meta name="description" content=")[^"]*(")/, escape(h.description));
  out = swap(out, /(<meta property="og:title" content=")[^"]*(")/, escape(h.title));
  out = swap(out, /(<meta property="og:description" content=")[^"]*(")/, escape(h.description));
  out = swap(out, /(<meta property="og:url" content=")[^"]*(")/, h.url);
  out = swap(out, /(<link rel="canonical" href=")[^"]*(")/, h.url);
  return swap(out, /(<script type="application\/ld\+json">)[\s\S]*?(<\/script>)/, JSON.stringify(h.jsonLd));
}

export function sitemap(slugs: string[], date: string): string {
  const urls = [`${SITE}/`, ...slugs.map((s) => `${SITE}/projects/${s}`)];
  const body = urls.map((u) => `  <url><loc>${u}</loc><lastmod>${date}</lastmod></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export const robots = () => `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`;

/** The Vite plugin: adds the files to the build output, next to the built index.html. */
export function seo(projects: Project[]): Plugin {
  return {
    name: 'seo',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const page = bundle['index.html'];
      if (page?.type !== 'asset') throw new Error('seo: the built index.html is missing');
      const index = String(page.source);
      const emit = (fileName: string, source: string) => this.emitFile({ type: 'asset', fileName, source });
      for (const p of projects) emit(`projects/${p.slug}/index.html`, withHead(index, projectHead(p)));
      emit('sitemap.xml', sitemap(projects.map((p) => p.slug), new Date().toISOString().slice(0, 10)));
      emit('robots.txt', robots());
    },
  };
}
