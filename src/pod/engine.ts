/**
 * engine.ts
 *
 * What makes Pod move, outside React: startPod() drives one element (its origin is the middle of his
 * feet) around the page. He stands still in one of his few places (spots.ts), waves or hops a little,
 * and only now and then jumps to another; he leaves at once when the page brings something under him,
 * waits while the pointer or the keyboard is on him, and dozes when nobody has touched the page for a
 * while. He never leaves the window: before the scrolling page takes him out he lets go of it, drifts
 * to the side and travels with the visitor (the ride), then lands with one jump once the visitor stops to read.
 * With the chat open he stands on its top edge.
 * He lives in the page's own coordinates, so he scrolls with it; on a ride or a chat, in the window's.
 * Reduced motion: no jumps and no gestures; he fades from one place to another, only when he must.
 */
import { reduceMotion } from '../lib/motion';
import { arcAt, arcFrames, CROUCH, jumpTime, squashFrames, turnFrames, type Point } from './jump';
import { busy, ledges, view } from './page';
import { another, boxAt, covered, freeSpots, isFree, nearest, sideSpots, type Box, type Spot } from './spots';

export interface Parts { pod: HTMLElement; squash: HTMLElement; turn: HTMLElement; layer: HTMLElement }
export interface Pod {
  /** Stands on this panel (the open chat), or goes back to the page with null. */
  perchOn(panel: HTMLElement | null): void;
  /** A small hop on the spot. */
  cheer(): void;
  stop(): void;
}

const TICK_MS = 300;
const LOOK_EVERY = 4; // ticks between two looks at what is under him, when nothing scrolled
const REST_MS = [18_000, 32_000];
const DOZE_MS = 75_000;
const NEAR = 90;
const FLIP_CHANCE = 0.3;
const FADE_MS = 260;
const STILL_MS = 280; // without a scroll for this long, the page has stopped
const SETTLED_MS = 1200; // and for this long, the visitor is reading: he may land
const HURRY_MS = 600; // sooner, when he is over something
const PULL = 0.0045; // of the spring that takes him to the side, per ms: he arrives in about a second
const FASTEST = 1.2; // px per ms he keeps from the scroll when he lets go
const EDGE = 12; // he lets go of the page this far from the window's top or bottom; less than view()'s margin, or he would leave good places

const between = ([a, b]: number[]) => a + Math.random() * (b - a);

export function startPod({ pod, squash, turn, layer }: Parts, opts: { firstJumpMs: number; speechWidth(): number; onLanded(): void }): Pod {
  let at: Point = { x: innerWidth + 120, y: innerHeight * 0.6 + scrollY }; // off stage, to the right
  let panel: HTMLElement | null = null;
  let inWindow = false, riding = 0; // the frame request of the ride, 0 when there is none
  let flights: Animation[] = [];
  let restUntil = performance.now() + opts.firstJumpMs;
  let lastTouch = performance.now();
  let pointer: Point = { x: -999, y: -999 };
  let landedOnce = false, stopped = false, keyboard = false;

  const size = () => ({ w: pod.offsetWidth, h: pod.offsetHeight });
  const offset = (): Point => (inWindow ? { x: 0, y: 0 } : { x: scrollX, y: scrollY });
  const here = (): Point => { const r = squash.parentElement!.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.bottom }; };
  const show = (p: Point) => { at = p; pod.style.transform = `translate(${p.x}px, ${p.y}px)`; };
  let gestured = false;
  const rest = () => { gestured = false; restUntil = performance.now() + between(REST_MS); };
  const flying = () => flights.some((f) => f.playState === 'running');
  const travelling = () => !!document.querySelector('.fly-layer, dialog:modal') || !!document.documentElement.dataset.hop;

  /** From the page's coordinates to the window's or back: he stays where one sees him. */
  function liveIn(next: boolean) {
    const p = here();
    flights.forEach((f) => f.cancel());
    layer.querySelectorAll('.pod-spark').forEach((s) => s.remove()); // their places belong to the old coordinates
    inWindow = next;
    layer.classList.toggle('in-window', next);
    const o = offset();
    show({ x: p.x + o.x, y: p.y + o.y });
  }

  function landed() {
    pod.classList.remove('flying');
    rest();
    landedOnce = true;
    if (!inWindow && !reduceMotion() && leaving()) return ride(0); // the page scrolled during the jump
    opts.onLanded();
  }

  /** Sparks left along the way: they fade where he passed. */
  function trail(a: Point, b: Point, ms: number, ceiling: number) {
    for (let i = 2; i <= 11; i++) {
      const p = arcAt(a, b, i / 13, ceiling), spark = document.createElement('i');
      spark.className = 'pod-spark';
      layer.append(spark);
      const move = (dy: number, scale: number) => `translate(${p.x}px, ${p.y - 8 + dy}px) scale(${scale})`;
      spark.animate([{ opacity: 0.9, transform: move(0, 1) }, { opacity: 0, transform: move(16, 0.2) }],
        { duration: 620, delay: ms * (CROUCH + 0.05 + (i / 13) * 0.6), easing: 'ease-out', fill: 'backwards' }).finished.then(() => spark.remove(), () => spark.remove());
      spark.style.opacity = '0';
    }
  }

  /** From where he is now to `to` (window coordinates), by a jump or, with reduced motion, by a fade. */
  function go(to: Point, flip = false) {
    const from = here(), o = offset();
    flights.forEach((f) => f.cancel());
    const a = { x: from.x + o.x, y: from.y + o.y }, b = { x: to.x + o.x, y: to.y + o.y };
    pod.classList.add('flying');
    if (reduceMotion()) {
      show(b);
      flights = [pod.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE_MS })];
    } else {
      const timing = { duration: jumpTime(a, b) }, ceiling = size().h + 4 + o.y; // his head stays in the window
      show(b);
      trail(a, b, timing.duration, ceiling);
      flights = [pod.animate(arcFrames(a, b, ceiling), timing), squash.animate(squashFrames, timing), turn.animate(turnFrames(a, b, flip), timing)];
    }
    const mine = flights;
    mine[0].finished.then(() => { if (flights === mine && !stopped) landed(); }, () => {}); // cancelled: a newer jump took over
  }

  /** He comes in from the nearest side of the window when the page has scrolled him out of it. */
  function enterFromSide(p: Point) {
    const o = offset(), v = view(), { w, h } = size();
    const gone = p.y < v.top || p.y - h > v.bottom || p.x + w < 0 || p.x - w > innerWidth;
    if (gone) show({ x: (p.x < innerWidth / 2 ? -w : innerWidth + w) + o.x, y: Math.min(Math.max(p.y, v.top + h), v.bottom) + o.y });
  }

  /** While he has something to say he needs room for his line too. */
  const roomToSpeak = (s: Spot, v: Box, things: Box[]) => {
    const side = s.x > innerWidth / 2 ? -1 : 1, { w, h } = size(), reach = w / 2 + 12 + opts.speechWidth();
    const words = { left: side < 0 ? s.x - reach : s.x, right: side < 0 ? s.x : s.x + reach, top: s.y - h, bottom: s.y - h / 3 };
    return words.left > v.left && words.right < v.right && isFree({ x: (words.left + words.right) / 2, y: words.bottom }, { w: words.right - words.left, h: words.bottom - words.top }, v, things);
  };

  /** To the nearest of his places, or (`wander`) to another one. */
  function jump(wander = false) {
    const v = view(), things = busy(), p = here();
    let spots = freeSpots(v, ledges(), things, size());
    if (!landedOnce || pod.querySelector('.pod-speech')) { const roomy = spots.filter((s) => roomToSpeak(s, v, things)); if (roomy.length) spots = roomy; }
    const next = wander ? another(spots, p, Math.random) : nearest(spots, p);
    if (!next) return rest();
    if (Math.hypot(next.x - p.x, next.y - p.y) < 24) return landed(); // he is already there
    enterFromSide(p);
    go(next, wander && Math.random() < FLIP_CHANCE);
  }

  /** The page is about to scroll him out: he lets go of it, slows down and drifts to the nearest side of the window. */
  function ride(scrollSpeed: number) {
    const v = view(), { h } = size(), inView = (y: number) => Math.min(Math.max(y, v.top + h), v.bottom);
    liveIn(true);
    pod.classList.add('riding', 'flying');
    show({ x: at.x, y: inView(at.y) });
    const to = nearest(sideSpots(v, size()), at)!;
    let vx = 0, vy = Math.min(Math.max(-scrollSpeed, -FASTEST), FASTEST), last = performance.now();
    const step = (now: number) => {
      const ms = Math.min(Math.max(now - last, 0), 32);
      last = now;
      vx += ((to.x - at.x) * PULL * PULL - 2 * PULL * vx) * ms;
      vy += ((to.y - at.y) * PULL * PULL - 2 * PULL * vy) * ms;
      show({ x: at.x + vx * ms, y: inView(at.y + vy * ms) });
      turn.style.transform = `rotate(${(vx * 12).toFixed(1)}deg)`; // he leans where he goes
      riding = requestAnimationFrame(step);
    };
    riding = requestAnimationFrame(step);
  }

  function endRide() {
    cancelAnimationFrame(riding);
    riding = 0;
    turn.style.transform = '';
    pod.classList.remove('riding', 'flying');
  }

  const leaving = () => { const { y } = here(); return y - size().h < EDGE || y > innerHeight - EDGE; };

  function onPanel(): Point {
    const { w } = size();
    return { x: panel!.offsetLeft + w / 2 + 22, y: panel!.offsetTop + 3 };
  }

  const focused = () => keyboard && pod.matches(':focus-within');

  /** Must he leave? Out of the window, or over something that was not there before. */
  function unwelcome(): boolean {
    const p = here(), box = boxAt(p, size());
    const out = box.left < -2 || box.right > innerWidth + 2 || box.top < -2 || box.bottom > innerHeight + 2;
    return out || !focused() && covered(p, size(), busy(), -5) > 0;
  }

  const gesture = () => {
    gestured = true;
    if (Math.random() < 0.6) { pod.classList.add('wave'); setTimeout(() => pod.classList.remove('wave'), 1500); } else cheer();
  };

  function cheer() {
    if (reduceMotion() || flying()) return;
    squash.animate([{ transform: 'none' }, { transform: 'scale(1.1, .86)', offset: 0.2 }, { transform: 'translateY(-16px) scale(.95, 1.07)', offset: 0.5 },
      { transform: 'scale(1.1, .86)', offset: 0.82 }, { transform: 'none' }], { duration: 560, easing: 'ease-out' });
  }

  const held = () => pod.matches(':hover') || focused() || Math.hypot(pointer.x - here().x, pointer.y - here().y + size().h / 2) < NEAR;

  let scrolledAt = 0, ticks = 0, moved = true;
  function tick() {
    if (document.hidden || flying() || performance.now() - scrolledAt < STILL_MS) return;
    if (panel) { // the panel moved (resize, keyboard)
      const p = onPanel();
      if (Math.hypot(p.x - at.x, p.y - at.y) > 2) show(p);
      return;
    }
    if (!landedOnce && performance.now() < restUntil) return;
    if (travelling()) return;
    if (riding) {
      const quiet = performance.now() - scrolledAt;
      if (quiet < HURRY_MS || quiet < SETTLED_MS && !unwelcome()) return;
      endRide();
      liveIn(false);
      return jump();
    }
    const dozing = performance.now() - lastTouch > DOZE_MS;
    pod.classList.toggle('dozing', dozing);
    const look = moved || ++ticks % LOOK_EVERY === 0;
    moved = false;
    if (!landedOnce || (look && unwelcome())) return jump();
    if (dozing || held()) return;
    if (reduceMotion()) return;
    if (performance.now() > restUntil) jump(true);
    else if (!gestured && Math.random() < 0.02) gesture();
  }

  const touch = () => { lastTouch = performance.now(); pod.classList.remove('dozing'); };
  const onKey = () => { touch(); keyboard = true; };
  let lastY = scrollY;
  const onScroll = () => {
    touch();
    const now = performance.now(), speed = (scrollY - lastY) / Math.max(now - scrolledAt, 8);
    lastY = scrollY;
    scrolledAt = now;
    moved = true;
    if (landedOnce && !inWindow && !reduceMotion() && leaving() && !travelling()) ride(speed);
  };
  let looking = 0;
  const onPointer = (e: PointerEvent) => {
    touch();
    keyboard = false;
    pointer = { x: e.clientX, y: e.clientY };
    looking ||= requestAnimationFrame(() => { // his eyes follow the pointer
      looking = 0;
      const p = here(), dx = pointer.x - p.x, dy = pointer.y - (p.y - size().h * 0.62), d = Math.hypot(dx, dy) || 1, pull = Math.min(1, d / 160);
      pod.style.setProperty('--look-x', ((dx / d) * 3.6 * pull).toFixed(2) + 'px');
      pod.style.setProperty('--look-y', ((dy / d) * 2.4 * pull).toFixed(2) + 'px');
    });
  };

  /** The panel grows with the conversation: he stays on its edge. */
  const follow = new ResizeObserver(() => { if (panel && !flying()) show(onPanel()); });

  show(at);
  const timer = window.setInterval(tick, TICK_MS);
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('pointermove', onPointer, { passive: true });
  addEventListener('keydown', onKey);

  return {
    cheer,
    perchOn(next) {
      if (next === panel) return;
      endRide();
      follow.disconnect();
      panel = next;
      if (panel) follow.observe(panel);
      liveIn(!!next);
      landedOnce = true;
      if (panel) go(onPanel(), false); else jump();
    },
    stop() {
      stopped = true;
      endRide();
      follow.disconnect();
      window.clearInterval(timer);
      cancelAnimationFrame(looking);
      flights.forEach((f) => f.cancel());
      layer.querySelectorAll('.pod-spark').forEach((s) => s.remove());
      removeEventListener('scroll', onScroll);
      removeEventListener('pointermove', onPointer);
      removeEventListener('keydown', onKey);
    },
  };
}
