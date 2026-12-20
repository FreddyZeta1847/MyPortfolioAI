/**
 * page.ts
 *
 * Reads the page for Pod, in window coordinates: view() is the part of the window he may use, busy()
 * every line of text, control and picture on screen now (Pod never covers them), ledges() the few things
 * he stands on. Galaxies and planets are big round buttons, mostly empty at the edges, so only
 * their middle counts as busy.
 */
import type { Box } from './spots';

const ROUND: [string, number][] = [['.galaxy', 0.28], ['.planet', 0.1], ['.sun', 0.2]]; // share trimmed from each side
const SOLID = 'a[href], button, input, textarea, summary, dialog[open], img';
const TITLES = 'h1, h2, .card .meta'; // .meta is the small line right above a project's title
/** His places: the titles, four galaxies spread down the field, two planets. */
const LEDGES = [TITLES, ...['blueprint', 'sift', 'az-mod', 'gameclaude'].map((slug) => `.galaxy[data-slug="${slug}"]`),
  '.planet:nth-of-type(1) .globe', '.planet:nth-of-type(4) .globe'].join();
const OURS = '.pod-layer';

const onScreen = (r: Box) => r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight && r.right - r.left > 1 && r.bottom - r.top > 1;
const visible = (el: Element) => el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true;

function trimmed(el: Element, r: DOMRect): Box {
  const share = ROUND.find(([selector]) => el.matches(selector))?.[1] ?? 0;
  return { left: r.left + r.width * share, right: r.right - r.width * share, top: r.top + r.height * share, bottom: r.bottom - r.height * share };
}

/** The lines of a text node as boxes: a title's block is as wide as the page, its words are not. */
function lines(node: Node): DOMRect[] {
  const range = document.createRange();
  range.selectNodeContents(node);
  return [...range.getClientRects()];
}

const regions = (): Element[] =>
  [...document.querySelectorAll('main > section, .topbar, .project-page, .privacy')].filter((el) => onScreen(el.getBoundingClientRect()));

export function view(): Box {
  return { left: 10, right: document.documentElement.clientWidth - 10, top: 24, bottom: innerHeight - 24 };
}

export function busy(): Box[] {
  const boxes: Box[] = [];
  for (const region of regions()) {
    const walker = document.createTreeWalker(region, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const parent = walker.currentNode.parentElement;
      if (!parent || !walker.currentNode.textContent?.trim() || !onScreen(parent.getBoundingClientRect()) || !visible(parent)) continue;
      boxes.push(...lines(walker.currentNode).filter(onScreen));
    }
    for (const el of region.querySelectorAll(SOLID)) {
      const r = el.getBoundingClientRect();
      if (onScreen(r) && !el.closest(OURS) && visible(el)) boxes.push(trimmed(el, r));
    }
  }
  return boxes;
}

export function ledges(): Box[] {
  const found = regions().flatMap((region) => [...region.querySelectorAll(LEDGES)]);
  return found.filter((el) => onScreen(el.getBoundingClientRect()) && visible(el)).map((el) => {
    const box = el.getBoundingClientRect();
    if (!el.matches(TITLES)) return trimmed(el, box);
    const words = document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode(), line = words ? lines(words)[0] : box;
    return { ...trimmed(el, line), left: line.right }; // over the end of the title's first words: further left is the site's name
  });
}
