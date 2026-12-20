/**
 * engine.ts
 *
 * What makes Pod move, outside React: startPod() drives one element (its origin is the middle of his
 * feet) around the page. He stands still for some seconds, jumps to another free spot (spots.ts) and
 * in between waves or hops; he leaves at once when the page brings something under him, waits while the
 * pointer or the keyboard is on him, and dozes when nobody has touched the page for a while. When the
 * page scrolls him away he flies along in the window, from side to side (the ride), and lands where the
 * visitor stops. With the chat open he stands on its top edge.
 * He lives in the page's own coordinates, so he scrolls with it; on a ride or a chat, in the window's.
 * Reduced motion: no jumps and no gestures; he fades from one place to another, only when he must.
 */
import { reduceMotion } from '../lib/motion';
import { arcAt, arcFrames, CROUCH, jumpTime, squashFrames, turnFrames, type Point } from './jump';
import { busy, ledges, view } from './page';
import { boxAt, covered, freeSpots, isFree, pickSpot, type Box, type Spot } from './spots';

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
const REST_MS = [2600, 5600];
const AGAIN_MS = 180; // now and then he goes straight on, two jumps in a row
const AGAIN_CHANCE = 0.3;
const DOZE_MS = 75_000;
const NEAR = 90;
const FLIP_CHANCE = 0.3;
const FADE_MS = 260;
const STILL_MS = 160; // without a scroll for this long, the page has stopped
const HOVER_MS = 500; // on a ride, between one side of the window and the other

const between = ([a, b]: number[]) => a + Math.random() * (b - a);

export function startPod({ pod, squash, turn, layer }: Parts, opts: { firstJumpMs: number; speechWidth: number; onLanded(): void }): Pod {
  let at: Point = { x: innerWidth + 120, y: innerHeight * 0.6 + scrollY }; // off stage, to the right
  let panel: HTMLElement | null = null;
  let inWindow = false, riding = false;
  let recent: Point[] = [];
  let flights: Animation[] = [];
  let restUntil = performance.now() + opts.firstJumpMs;
  let lastTouch = performance.now();
  let pointer: Point = { x: -999, y: -999 };
  let landedOnce = false, stopped = false, keyboard = false;

  const size = () => ({ w: pod.offsetWidth, h: pod.offsetHeight });
  const offset = (): Point => (inWindow ? { x: 0, y: 0 } : { x: scrollX, y: scrollY });
  const here = (): Point => { const r = squash.parentElement!.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.bottom }; };
  const show = (p: Point) => { at = p; pod.style.transform = `translate(${p.x}px, ${p.y}px)`; };
  let inARow = 0, gestured = false;
  const rest = () => {
    const again = landedOnce && inARow < 2 && Math.random() < AGAIN_CHANCE;
    inARow = again ? inARow + 1 : 0;
    gestured = false;
    restUntil = performance.now() + (again ? AGAIN_MS : between(REST_MS));
  };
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
    recent = [];
  }

  function landed() {
    pod.classList.toggle('flying', riding);
    if (riding) { restUntil = performance.now() + HOVER_MS; return; }
    rest();
    landedOnce = true;
    opts.onLanded();
  }

  /** Sparks left along the way: they fade where he passed. */
  function trail(a: Point, b: Point, ms: number) {
    for (let i = 2; i <= 11; i++) {
      const p = arcAt(a, b, i / 13), spark = document.createElement('i');
      spark.className = 'pod-spark';
      layer.append(spark);
      const move = (dy: number, scale: number) => `translate(${p.x}px, ${p.y - 8 + dy}px) scale(${scale})`;
      spark.animate([{ opacity: 0.9, transform: move(0, 1) }, { opacity: 0, transform: move(16, 0.2) }],
        { duration: 620, delay: ms * (CROUCH + 0.05 + (i / 13) * 0.6), easing: 'ease-out', fill: 'backwards' }).finished.then(() => spark.remove(), () => spark.remove());
      spark.style.opacity = '0';
    }
  }

  /** From where he is now to `to` (window coordinates), by a jump or, with reduced motion, by a fade. */
  function go(to: Point, flip = Math.random() < FLIP_CHANCE) {
    const from = here(), o = offset();
    flights.forEach((f) => f.cancel());
    const a = { x: from.x + o.x, y: from.y + o.y }, b = { x: to.x + o.x, y: to.y + o.y };
    recent = [b, ...recent].slice(0, 3);
    pod.classList.add('flying');
    if (reduceMotion()) {
      show(b);
      flights = [pod.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE_MS })];
    } else {
      const timing = { duration: jumpTime(a, b) };
      show(b);
      trail(a, b, timing.duration);
      flights = [pod.animate(arcFrames(a, b), timing), squash.animate(squashFrames, timing), turn.animate(turnFrames(a, b, flip), timing)];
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
    const side = s.x > innerWidth / 2 ? -1 : 1, { w, h } = size(), reach = w / 2 + 12 + opts.speechWidth;
    const words = { left: side < 0 ? s.x - reach : s.x, right: side < 0 ? s.x : s.x + reach, top: s.y - h, bottom: s.y - h / 3 };
    return words.left > v.left && words.right < v.right && isFree({ x: (words.left + words.right) / 2, y: words.bottom }, { w: words.right - words.left, h: words.bottom - words.top }, v, things);
  };

  function jump() {
    const v = view(), things = busy(), p = here(), o = offset();
    let spots = freeSpots(v, ledges(), things, size());
    if (!landedOnce || pod.querySelector('.pod-speech')) { const roomy = spots.filter((s) => roomToSpeak(s, v, things)); if (roomy.length) spots = roomy; }
    const next = pickSpot(spots, p, recent.map((r) => ({ x: r.x - o.x, y: r.y - o.y })), Math.random);
    if (!next) return rest();
    if (Math.hypot(next.x - p.x, next.y - p.y) < 24) return rest(); // the only place is this one
    enterFromSide(p);
    go(next);
  }

  /** The page is scrolling him away: he flies along, now at one side of the window, now at the other. */
  function ride() {
    const v = view(), { w, h } = size(), reach = w / 2 + 6;
    let left = here().x < innerWidth / 2;
    if (riding) left = !left;
    else {
      liveIn(true);
      riding = true;
      pod.classList.add('riding');
      show({ x: at.x, y: Math.min(Math.max(at.y, v.top + h / 2), innerHeight + h / 2) }); // a long leap left him far behind
    }
    go({ x: left ? v.left + reach : v.right - reach, y: v.top + h + (v.bottom - v.top - h) * between([0.2, 0.75]) });
  }

  function endRide() {
    riding = false;
    pod.classList.remove('riding', 'flying');
  }

  const leaving = () => { const { y } = here(), half = size().h / 2; return y - half < view().top || y - half > innerHeight; };

  function onPanel(): Point {
    const { w } = size();
    return { x: panel!.offsetLeft + w / 2 + 22, y: panel!.offsetTop + 3 };
  }

  const focused = () => keyboard && pod.matches(':focus-within');

  /** Must he leave? Out of the window, or over something that was not there before. */
  function unwelcome(): boolean {
    const p = here(), box = boxAt(p, size()), v = view();
    const out = box.left < -2 || box.right > innerWidth + 2 || box.top < v.top - 30 || box.bottom > innerHeight + 2;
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
    if (document.hidden || flying()) return;
    const still = performance.now() - scrolledAt > STILL_MS;
    if (riding && !still && performance.now() > restUntil) return ride();
    if (!still) return;
    if (panel) { // the panel moved (resize, keyboard)
      const p = onPanel();
      if (Math.hypot(p.x - at.x, p.y - at.y) > 2) show(p);
      return;
    }
    if (!landedOnce && performance.now() < restUntil) return;
    if (travelling()) return;
    if (riding) { endRide(); liveIn(false); return jump(); }
    const dozing = performance.now() - lastTouch > DOZE_MS;
    pod.classList.toggle('dozing', dozing);
    const look = moved || ++ticks % LOOK_EVERY === 0;
    moved = false;
    if (!landedOnce || (look && unwelcome())) return jump();
    if (dozing || held()) return;
    if (reduceMotion()) return;
    if (performance.now() > restUntil) jump();
    else if (!gestured && restUntil - performance.now() > 1600 && Math.random() < 0.2) gesture();
  }

  const touch = () => { lastTouch = performance.now(); pod.classList.remove('dozing'); };
  const onKey = () => { touch(); keyboard = true; };
  const onScroll = () => {
    touch();
    scrolledAt = performance.now();
    moved = true;
    if (landedOnce && !inWindow && !reduceMotion() && leaving() && !travelling()) ride();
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
