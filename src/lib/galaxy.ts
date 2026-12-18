/**
 * galaxy.ts
 *
 * The ten project galaxies (ported from mockups/redesign/galaxy-paint.js): their data, the painter
 * and the stage. Shared by the field of galaxies (sections/work) and the project page backdrop
 * (sections/project), so a galaxy looks the same in both and the fly-in lands without a jump.
 * A galaxy is painted once, never per frame.
 */

export type GalaxyShape = 'grand' | 'barred' | 'three' | 'edge' | 'ring' | 'floc' | 'loose' | 'irregular' | 'lens' | 'smallbar';

export interface Galaxy {
  slug: string; name: string; stack: string; say: string; shape: GalaxyShape;
  size: number; x: number; y: number; pa: number; tilt: number; dir: 1 | -1; seed: number;
}

type RGB = [number, number, number];
interface Shape {
  arms?: number; pitch?: number; scatter?: number; disc?: number; bar?: number;
  ring?: number; lens?: boolean; clumps?: number;
  mix: [number, number, number, number]; bulge: number;
}

// slug, name, stack line, message, shape, size, x, y, position angle, tilt (1 = face-on), spin, seed.
// x, y and size are in the 1180 x 1180 design space of the field.
const ROWS: [string, string, string, string, GalaxyShape, number, number, number, number, number, 1 | -1, number][] = [
  ['blueprint', 'blueprint', 'Node · hooks · 2026', 'A Claude Code plugin that turns a request into a staged plan, checked by hooks at every step.', 'grand', 400, 290, 250, -24, .58, 1, 11],
  ['jarvis', 'Jarvis', 'React · FastAPI · Azure', 'A voice-first assistant: an orchestrator routes each request to specialist agents.', 'barred', 250, 890, 180, 18, .7, -1, 23],
  ['fos', 'fOS', 'Tauri · Svelte · Claude', 'My personal operating system on PC and iPhone, with Claude inside.', 'three', 230, 1020, 450, -40, .5, 1, 37],
  ['sift', 'sift', 'Python · SQLite', 'Feeds in, LinkedIn drafts out, with a human in the loop.', 'edge', 250, 620, 560, 12, .26, 1, 41],
  ['asl-live', 'ASL-live', 'MediaPipe · Raspberry Pi', 'Sign language to speech, fully offline, from 21 hand landmarks.', 'ring', 190, 170, 640, 30, .78, -1, 53],
  ['az-mod', 'az-mod', 'Claude Code mod', 'Azure resources live in a side pane: state, cost and warnings. Read-only.', 'floc', 220, 440, 800, -12, .66, -1, 67],
  ['ai-calendar-assistant', 'AI Calendar', 'Twilio · OpenAI', 'Plan your week by texting it: WhatsApp in, Google Calendar out.', 'loose', 200, 880, 790, 38, .48, 1, 71],
  ['escape-room', 'Escape Room', 'Godot · Ollama', 'An escape room where every puzzle is negotiated with characters run by a local LLM.', 'irregular', 180, 1060, 950, -8, .8, 1, 83],
  ['gameclaude', 'gameclaude', 'Claude Code mod', 'Three quiet mini-games beside your code, one /game away.', 'lens', 170, 640, 1040, -30, .62, -1, 97],
  ['fcc-dashboard', 'FCC Dashboard', 'Local · charts', 'A local dashboard for free-claude-code: live requests, real savings, usage trends.', 'smallbar', 180, 190, 990, 22, .55, 1, 103],
];

export const GALAXIES: Galaxy[] = ROWS.map(([slug, name, stack, say, shape, size, x, y, pa, tilt, dir, seed]) =>
  ({ slug, name, stack, say, shape, size, x, y, pa, tilt, dir, seed }));

// Shape recipes. arms: number of arms; pitch: how open they are (rad); bar: half-length of the bar;
// mix: how much gold, orange, pink and blue this galaxy carries; bulge: size of the bright centre (% of width).
const SHAPES: Record<GalaxyShape, Shape> = {
  grand: { arms: 2, pitch: .30, scatter: .17, disc: .22, mix: [1, 1, 1.15, 1.2], bulge: 30 },
  barred: { arms: 2, pitch: .34, scatter: .16, disc: .2, bar: .24, mix: [1.2, 1.1, .7, 1.1], bulge: 24 },
  three: { arms: 3, pitch: .36, scatter: .19, disc: .25, mix: [.8, .7, 1.5, 1.2], bulge: 24 },
  edge: { arms: 2, pitch: .26, scatter: .2, disc: .4, mix: [1.3, 1.3, .8, .9], bulge: 30 },
  ring: { ring: .62, mix: [1.1, .6, 1.2, 1.6], bulge: 20 },
  floc: { arms: 4, pitch: .22, scatter: .24, disc: .35, mix: [.9, 1.2, 1, 1.3], bulge: 22 },
  loose: { arms: 2, pitch: .46, scatter: .2, disc: .18, mix: [.9, .8, 1.3, 1.5], bulge: 22 },
  irregular: { clumps: 5, mix: [.6, 1, 1.6, 1.4], bulge: 0 },
  lens: { lens: true, mix: [1.6, 1.5, .5, .7], bulge: 40 },
  smallbar: { arms: 2, pitch: .4, scatter: .18, disc: .22, bar: .3, mix: [1.1, 1.4, 1, .8], bulge: 22 },
};
const TINTS: RGB[] = [[255, 224, 160], [244, 150, 88], [240, 138, 188], [150, 186, 255]]; // gold, orange, pink, blue
const WHITE: RGB = [255, 248, 236];

// Small seeded generator: the same galaxies on every load
function prng(seed: number): () => number {
  return () => {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const gauss = (R: () => number) => (R() + R() + R() + R() - 2) * .87; // close enough to a bell, sigma about .5

// Where one star of this shape falls: radius 0..1 from the centre, and an angle
function place(s: Shape, R: () => number, tight: boolean, clumps: number[][]): [number, number] {
  const k = tight ? .45 : 1; // haze follows the arms more closely than the stars do
  if (s.ring) {
    if (R() < .2) return [Math.abs(gauss(R)) * .2, R() * 6.283];
    if (R() < .2) return [.2 + R() * .7, R() * 6.283];
    return [s.ring + gauss(R) * .12 * k, R() * 6.283];
  }
  if (s.lens) return [Math.pow(R(), 1.9) * .95, R() * 6.283];
  if (s.clumps) {
    const c = clumps[Math.floor(R() * clumps.length)];
    const x = c[0] + gauss(R) * c[2] * 1.6, y = c[1] + gauss(R) * c[2];
    return [Math.min(.98, Math.hypot(x, y)), Math.atan2(y, x)];
  }
  const r = Math.min(.98, -Math.log(1 - R() * .97) * .3); // brightness falls off outward
  if (s.bar && r < s.bar && R() < .55) { // the bar: a thick line through the centre
    const along = (R() * 2 - 1) * s.bar, across = gauss(R) * .06;
    return [Math.hypot(along, across), Math.atan2(across, along)];
  }
  if (!tight && R() < (s.disc ?? 0)) return [r, R() * 6.283]; // the smooth disc between the arms
  const r0 = s.bar || .05;
  const arms = s.arms ?? 2, arm = Math.floor(R() * arms) * 6.283 / arms;
  const theta = arm + Math.log(Math.max(r, r0) / r0) / (s.pitch ?? .3) + gauss(R) * (s.scatter ?? .2) * k * (1.25 - r * .5);
  return [r * (1 + gauss(R) * .07 * k), theta];
}

// Colour by distance from the centre: gold in the core, then orange, pink in the arms, blue at the edge
function tint(s: Shape, r: number, R: () => number): RGB {
  if (R() < .22) return WHITE;
  const w = [
    (1 - r) * (1 - r) * 1.7 * s.mix[0],
    Math.max(0, 1 - Math.abs(r - .3) / .32) * s.mix[1],
    Math.max(0, 1 - Math.abs(r - .56) / .3) * .9 * s.mix[2],
    Math.max(0, (r - .26) / .74) * 1.5 * s.mix[3],
  ];
  let pick = R() * (w[0] + w[1] + w[2] + w[3]);
  for (let i = 0; i < 4; i++) { if ((pick -= w[i]) <= 0) return TINTS[i]; }
  return TINTS[3];
}

function blob(ctx: CanvasRenderingContext2D, x: number, y: number, rad: number, c: RGB, a: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
  g.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${a})`);
  g.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
}

/*
 * Paints one galaxy face-on. `layers` are three 2D contexts (inner, middle, outer stars): pass the same
 * one three times for a single picture. The canvases must be square. Options: `stars` multiplies the
 * number of stars and `dot` scales their size (the large picture wants more and finer stars).
 * The haze and the dust are drawn first and never depend on the options, so the arms sit in the same
 * place whatever the size.
 */
export function paintGalaxy(layers: CanvasRenderingContext2D[], g: Galaxy, { stars = 1, dot = 1 }: { stars?: number; dot?: number } = {}): void {
  const R = prng(g.seed), s = SHAPES[g.shape], size = g.size, stretch = Math.min(2.6, 1 / g.tilt); // undoes the squash the tilt gives each dot
  const px = layers[0].canvas.width, half = px / 2, reach = half * .8, unit = px / 400;
  const clumps = s.clumps ? Array.from({ length: s.clumps }, (_, i) => i ? [(R() - .5) * 1.15, (R() - .5) * .8, .1 + R() * .14] : [0, 0, .22]) : [];
  const layerOf = (r: number) => { const v = r + (R() - .5) * .14; return v < .3 ? 0 : v < .6 ? 1 : 2; };
  const at = (r: number, th: number): [number, number] => [half + Math.cos(th) * r * reach, half + Math.sin(th) * r * reach];
  const each = (fn: (c: CanvasRenderingContext2D) => void) => new Set(layers).forEach(fn);
  each(c => { c.globalCompositeOperation = 'lighter'; });

  // 1. haze: the coloured glow of the arms
  const hazeN = Math.round(170 + size * .5);
  for (let i = 0; i < hazeN; i++) {
    const [r, th] = place(s, R, true, clumps), [x, y] = at(r, th);
    blob(layers[layerOf(r)], x, y, unit * (16 + R() * 30) * (.55 + r), tint(s, r, R), (.035 + R() * .04) * (.45 + r * .8));
  }
  // 2. dust: darker lanes on the inner side of the arms (spirals only)
  if (s.arms) {
    each(c => { c.globalCompositeOperation = 'destination-out'; });
    for (let i = 0; i < hazeN * .5; i++) {
      const [r, th] = place(s, R, true, clumps);
      if (r < .14) continue;
      const [x, y] = at(r * .93, th - .2);
      blob(layers[layerOf(r)], x, y, unit * (7 + R() * 9), [0, 0, 0], .22 + R() * .2);
    }
    each(c => { c.globalCompositeOperation = 'lighter'; });
  }
  // 3. stars
  const starN = Math.round((360 + size * size * .028) * stars), u = unit * dot;
  for (let i = 0; i < starN; i++) {
    const [r, th] = place(s, R, false, clumps), [x, y] = at(r, th), c = tint(s, r, R), ctx = layers[layerOf(r)];
    const big = R() < .05, rad = u * (big ? 1.5 + R() * 1.2 : .55 + R() * .75);
    if (big) blob(ctx, x, y, rad * 4.5, c, .32);
    ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${(.4 + R() * .6).toFixed(2)})`;
    ctx.beginPath(); ctx.ellipse(x, y, rad, rad * stretch, 0, 0, 6.283); ctx.fill();
  }
  // 4. pink star-forming knots along the arms
  for (let i = 0; i < (10 + size * .05) * Math.sqrt(stars); i++) {
    const [r, th] = place(s, R, true, clumps);
    if (r < .22 || r > .9) continue;
    const [x, y] = at(r, th), ctx = layers[layerOf(r)];
    blob(ctx, x, y, u * (5 + R() * 6), [255, 126, 178], .5);
    ctx.fillStyle = 'rgba(255,226,236,.9)'; ctx.beginPath(); ctx.ellipse(x, y, u, u * stretch, 0, 0, 6.283); ctx.fill();
  }
  // 5. fade to nothing before the edge of the canvas, so no layer ever shows a border
  each(c => {
    const f = c.createRadialGradient(half, half, half * .7, half, half, half * .98);
    f.addColorStop(0, '#000'); f.addColorStop(1, 'transparent');
    c.globalCompositeOperation = 'destination-in'; c.fillStyle = f; c.fillRect(0, 0, px, px);
  });
}


/** The project page's stacked layout (phone, portrait tablet): the same query as project.css. */
export const STACKED_QUERY = '(max-width: 900px), (orientation: portrait)';

/**
 * Where a galaxy sits on a project page: its centre and the side of its box. Right of the card on
 * wide screens; above it when stacked. Without `stacked`, the rule of STACKED_QUERY on these sizes
 * (in a browser pass matchMedia's answer: the query sees the scrollbar, vw does not).
 */
export function galaxyStage(vw: number, vh: number, stacked = vw <= 900 || vh >= vw): { x: number; y: number; size: number } {
  if (stacked) {
    const size = Math.min(vw * 1.18, vh * .62);
    return { x: vw * .5, y: vh * .3, size };
  }
  const size = Math.min(vh * .96, vw * .62);
  return { x: vw * .99 - size / 2, y: vh * .5, size };
}

/** The stage in this window, as both the flight and the page draw it: no scrollbar gutter, the styles' stacked rule. */
export const stageNow = () =>
  galaxyStage(document.documentElement.clientWidth, innerHeight, matchMedia(STACKED_QUERY).matches);

/** Size of the bright centre, in % of the galaxy box. */
export const bulgeSize = (shape: GalaxyShape): number => SHAPES[shape].bulge;
