/**
 * warp.ts
 *
 * The tunnel's drawing (ported from the mockup): streaks of light on the #warp canvas, flying out
 * of the centre when the visitor goes into space (warpOut) or converging when they come back
 * (warpBack). The #veil (black layer) hides the switch between hero and space. With reduced
 * motion both functions call `done` at once and draw nothing.
 */
import { reduceMotion } from '../../lib/motion';

const TINTS = ['242,163,95', '159,179,230', '246,239,228', '236,156,98'];
const CREAM = [246, 239, 228];
/** Thin streaks gain nothing from more pixels. */
const dpr = (): number => Math.min(window.devicePixelRatio, 1.25);

interface Point { a: number; d: number; s: number; c: string }
export interface TunnelOpts {
  dur: number;
  inward?: boolean;
  speedAt: (t: number) => number;
  fadeAt: (t: number) => number;
  onEnd?: () => void;
  marks?: { at: number; run: () => void; done?: boolean }[];
}

// both layers live in the Hero: a route change mid-tunnel unmounts them, so they may be gone
const veil = (): HTMLElement | null => document.getElementById('veil');

export function fadeVeil(to: number, ms: number): void {
  const v = veil();
  if (!v) return;
  v.style.transition = `opacity ${ms}ms ease`;
  v.style.opacity = String(to);
}

function makePoints(inward: boolean): Point[] {
  return Array.from({ length: 700 }, () => ({
    a: Math.random() * Math.PI * 2,
    d: inward ? Math.random() * 1.15 + 0.005 : Math.random() * 0.5 + 0.01,
    s: Math.random() * 0.6 + 0.4,
    c: TINTS[(Math.random() * 4) | 0],
  }));
}

/** Moves one point; false when it left the screen and restarted at the other end (not drawn). */
function advance(p: Point, speed: number, inward: boolean): boolean {
  p.d += inward ? -(speed * p.s * p.d + 0.0008) : speed * p.s * p.d + 0.0008;
  // a star that left the screen restarts at the far end; drawing that jump would cross the whole screen
  if (inward ? p.d < 0.004 : p.d > 1.2) {
    p.d = inward ? 1.1 + Math.random() * 0.1 : Math.random() * 0.08 + 0.01;
    return false;
  }
  return true;
}

/** Streaks are grouped by tint and by one of four alpha steps: ~16 strokes a frame instead of 800. */
export function drawStreaks(
  ctx: CanvasRenderingContext2D, pts: Point[], W: number, H: number,
  t: number, speed: number, fade: number, inward: boolean,
): void {
  const DPR = dpr();
  const R = Math.hypot(W, H) * 0.6, k = Math.min(1, t * 1.3);
  const groups = new Map<string, number[]>();
  for (const p of pts) {
    const r0 = p.d * R;
    if (!advance(p, speed, inward)) continue;
    const r1 = p.d * R;
    // shortcut: length capped per streak so the tunnel never turns into long lines at full speed
    const maxLen = (14 + 46 * Math.min(1, p.d)) * DPR;
    const rA = inward ? Math.min(r0, r1 + maxLen) : Math.max(r0, r1 - maxLen);
    // inward: stars melt into the centre instead of vanishing at a hard edge (that edge read as a black hole)
    const alpha = Math.min(1, (inward ? 1.2 - p.d : p.d) * 1.5) * fade * (inward ? Math.min(1, p.d / 0.06) : 1);
    const key = p.c + '|' + Math.min(3, (alpha * 4) | 0);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(Math.cos(p.a), Math.sin(p.a), rA, r1);
  }
  ctx.lineWidth = DPR * 1.1;
  groups.forEach((segs, key) => {
    const [c, step] = key.split('|');
    const rgb = c.split(',').map((v, i) => Math.round(Number(v) * (1 - k) + CREAM[i] * k));
    ctx.strokeStyle = `rgba(${rgb},${((+step + 1) / 4).toFixed(2)})`;
    ctx.beginPath();
    for (let i = 0; i < segs.length; i += 4) {
      ctx.moveTo(W / 2 + segs[i] * segs[i + 2], H / 2 + segs[i + 1] * segs[i + 2]);
      ctx.lineTo(W / 2 + segs[i] * segs[i + 3], H / 2 + segs[i + 1] * segs[i + 3]);
    }
    ctx.stroke();
  });
}

/** Draws one tunnel on the canvas; the canvas is resized to the window at the start of each run. */
export function runTunnel(canvas: HTMLCanvasElement, opts: TunnelOpts): void {
  const ctx = canvas.getContext('2d')!;
  const DPR = dpr();
  canvas.width = innerWidth * DPR;
  canvas.height = innerHeight * DPR;
  const W = canvas.width, H = canvas.height, t0 = performance.now(), inward = !!opts.inward;
  const pts = makePoints(inward);
  canvas.style.transition = '';
  canvas.style.opacity = '1';
  const frame = (now: number): void => {
    const t = Math.min((now - t0) / opts.dur, 1);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = `rgba(0,0,0,${Math.min(0.85, 0.3 + opts.speedAt(t) * 8).toFixed(2)})`;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
    drawStreaks(ctx, pts, W, H, inward ? 1 : t, opts.speedAt(t), opts.fadeAt(t), inward);
    opts.marks?.forEach((m) => { if (!m.done && t >= m.at) { m.done = true; m.run(); } });
    if (t < 1) { requestAnimationFrame(frame); return; }
    ctx.clearRect(0, 0, W, H);
    canvas.style.opacity = '0';
    opts.onEnd?.();
  };
  frame(t0);
}

const warpCanvas = (): HTMLCanvasElement | null => document.getElementById('warp') as HTMLCanvasElement | null;

/** Into space: streaks accelerate out of the dawn, die out, black, then the page fades in. */
export function warpOut(done: () => void): void {
  const canvas = warpCanvas();
  if (reduceMotion() || !canvas) { done(); return; }
  runTunnel(canvas, {
    dur: 2800,
    speedAt: (t) => t * t * t * 0.075,
    fadeAt: (t) => Math.min(1, t * 4, (1 - t) / 0.14),
    onEnd: () => {
      fadeVeil(1, 0);
      done();
      requestAnimationFrame(() => requestAnimationFrame(() => fadeVeil(0, 1100)));
    },
  });
}

/** Back to the hero: space goes black while stars converge, then the dawn zooms back out. */
export function warpBack(done: () => void): void {
  const canvas = warpCanvas();
  if (reduceMotion() || !canvas) { done(); return; }
  fadeVeil(1, 650);
  runTunnel(canvas, {
    dur: 2200,
    inward: true,
    speedAt: (t) => 0.006 + (1 - t) * (1 - t) * 0.03,
    fadeAt: (t) => Math.min(1, t * 5, (1 - t) / 0.35),
    marks: [{ at: 0.32, run: done }],
  });
}
