/**
 * build/seo.test.ts
 *
 * The search-engine files written after the build: each project page's head (on the real
 * index.html), the sitemap and robots.txt.
 */
/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import { projects } from '../src/data/projects';
import { projectHead, robots, SITE, sitemap, withHead } from './seo';
import index from '../index.html?raw';

describe('project page head', () => {
  const p = projects.find((x) => x.slug === 'sift')!;
  const html = withHead(index, projectHead(p));

  it('gives the page its own title, description, URL and canonical', () => {
    expect(html).toContain(`<title>sift: ${p.hook.replace(/\.$/, '')} — Federico Santini</title>`);
    expect(html).toContain(`<link rel="canonical" href="${SITE}/projects/sift" />`);
    expect(html).toContain(`<meta property="og:url" content="${SITE}/projects/sift" />`);
    expect(html).toMatch(/<meta name="description" content="[^"]+"/);
    expect(html).not.toContain(`href="${SITE}/" />`); // the home canonical is gone
  });

  it('describes the project as source code by Federico, linked to its repository', () => {
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1]);
    expect(ld).toMatchObject({ '@type': 'SoftwareSourceCode', name: 'sift', codeRepository: p.githubUrl, author: { name: 'Federico Santini' } });
  });

  it('keeps every other part of the page as it is', () => {
    expect(html.length - index.length).toBeLessThan(1500);
    expect(html).toContain('<div id="root">');
    expect(html).toContain('id="dawn-intro"');
  });

  it('escapes quotes and angle brackets in the copy', () => {
    const out = withHead(index, { ...projectHead(p), title: 'a "b" <c>' });
    expect(out).toContain('<title>a &quot;b&quot; &lt;c&gt;</title>');
  });

  it('fails the build if index.html loses a tag it rewrites', () => {
    expect(() => withHead(index.replace(/<link rel="canonical"[^>]*>/, ''), projectHead(p))).toThrow(/canonical/);
  });
});

describe('sitemap and robots', () => {
  it('lists the home page and every project page', () => {
    const xml = sitemap(projects.map((x) => x.slug), '2026-12-16');
    expect(xml.match(/<url>/g)).toHaveLength(projects.length + 1);
    expect(xml).toContain(`<loc>${SITE}/</loc>`);
    expect(xml).toContain(`<loc>${SITE}/projects/blueprint</loc><lastmod>2026-12-16</lastmod>`);
  });

  it('robots.txt allows everything and points to the sitemap', () => {
    expect(robots()).toContain('Allow: /');
    expect(robots()).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  });
});
