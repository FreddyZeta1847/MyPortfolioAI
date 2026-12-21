/**
 * flight.ts
 *
 * The flight between the field and a project page, outside React. React unmounts the home page on
 * navigate(), so the galaxy cannot fly inside it: a clone of the button travels in a fixed layer on
 * <body>, survives the page change and is removed once the page's own galaxy is painted
 * (window event "galaxy:ready") or after READY_TIMEOUT_MS. flyInto() leaves, turning the disc once
 * on the way (spin), flyBack() returns from the angle and lean the page left the disc at, turning it
 * the other way round (unspin).
 */
import { STACKED_QUERY, galaxyStage, stageNow } from '../../lib/galaxy';
import { navigate } from '../../lib/router';
import { reduceMotion } from '../../lib/motion';

export const FLY_IN_MS = 1350;
export const FLY_EASE = 'cubic-bezier(.65, 0, .25, 1)';
export const FLY_BACK_MS = 1150;
export const FLY_BACK_EASE = 'cubic-bezier(.3, 0, .2, 1)';
export const READY_TIMEOUT_MS = 2500;

type Box = { left: number; top: number; width: number; height: number };

const root = () => document.documentElement;

/** The move that takes a galaxy from its place in the field to where the project page draws it. */
export function stageTransform(rect: Box, vw: number, vh: number, stacked?: boolean): string {
  const st = galaxyStage(vw, vh, stacked);
  return `translate(${st.x - (rect.left + rect.width / 2)}px, ${st.y - (rect.top + rect.height / 2)}px) scale(${st.size / rect.width})`;
}

// the page's frame is as wide as the window without its scrollbar
const toStage = (rect: Box) => stageTransform(rect, root().clientWidth, innerHeight, matchMedia(STACKED_QUERY).matches);

/** Ends the flight that is waiting for "galaxy:ready", if any. */
let endFlight: (() => void) | null = null;

/** Removes a layer left by an earlier flight (the home page mounts again after Back). */
export function clearStaleFlight(): void {
  endFlight?.();
  document.querySelectorAll('.fly-layer').forEach((el) => el.remove());
  root().classList.remove('viewing');
}

function copyCanvases(from: HTMLElement, to: HTMLElement): void {
  const source = from.querySelectorAll('canvas'), target = to.querySelectorAll('canvas');
  source.forEach((c, i) => target[i].getContext('2d')?.drawImage(c, 0, 0));
}

/** A fixed layer at the button's current place holding a clone of it (canvas pixels copied). */
function makeOverlay(button: HTMLElement, rect: DOMRect): HTMLElement {
  const layer = document.createElement('div');
  layer.className = 'fly-layer';
  Object.assign(layer.style, { left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px', height: rect.height + 'px' });
  const clone = button.cloneNode(true) as HTMLElement;
  clone.classList.remove('on');
  clone.classList.add('target');
  clone.removeAttribute('data-slug');
  clone.tabIndex = -1;
  clone.setAttribute('aria-hidden', 'true');
  copyCanvases(button, clone);
  layer.appendChild(clone);
  document.body.appendChild(layer);
  return layer;
}

const sections = () => ({
  work: document.getElementById('work') as HTMLElement,
  field: document.getElementById('field') as HTMLElement,
});

function liftPage(button: HTMLElement): void {
  const { work, field } = sections();
  root().classList.add('viewing');
  work.classList.add('lifted');
  field.classList.add('diving');
  button.style.visibility = 'hidden';
}

/** Puts the overlay at the page's stage directly (no transform), so it follows a resized window. */
function placeAtStage(overlay: HTMLElement): void {
  const st = stageNow();
  overlay.getAnimations().forEach((a) => a.cancel());
  Object.assign(overlay.style, {
    transform: 'none', left: st.x - st.size / 2 + 'px', top: st.y - st.size / 2 + 'px', width: st.size + 'px', height: st.size + 'px',
  });
}

/** Keeps the overlay until the page's galaxy is painted (or the timeout), following resizes meanwhile. */
function keepUntilReady(overlay: HTMLElement): void {
  const onResize = () => requestAnimationFrame(() => placeAtStage(overlay)); // after the new layout is in
  const finish = () => {
    window.clearTimeout(timer);
    window.removeEventListener('galaxy:ready', finish);
    window.removeEventListener('resize', onResize);
    overlay.remove();
    root().classList.remove('viewing');
    endFlight = null;
  };
  const timer = window.setTimeout(finish, READY_TIMEOUT_MS);
  window.addEventListener('galaxy:ready', finish);
  window.addEventListener('resize', onResize);
  endFlight = finish;
}

// how far each star layer had drifted while pointed at (Work.css), so the spin starts where it is
const DRIFT: Record<string, [deg: number, scale: number]> = { l0: [5, 1.04], l1: [11, 1.09], l2: [20, 1.17] };

const SPIN_EASE = 'cubic-bezier(.4, 0, .2, 1)';
/** Which way this galaxy turns (Work.css --dir): 1 or -1. */
const dirOf = (button: HTMLElement): number => Number(getComputedStyle(button).getPropertyValue('--dir')) || 1;
const layerOf = (layer: HTMLElement): string => [...layer.classList].find((c) => c in DRIFT) ?? 'l0';

/** While it flies, the disc turns once in its own plane, outer stars a little later than inner ones,
 *  and lands at rest, as the page draws it. */
function spin(button: HTMLElement, overlay: HTMLElement): void {
  const dir = dirOf(button);
  const pointed = button.matches(':hover, :focus-visible, .on');
  overlay.querySelectorAll<HTMLElement>('.lw').forEach((layer) => {
    const key = layerOf(layer);
    const [deg, scale] = pointed ? DRIFT[key] : [0, 1];
    layer.animate(
      [{ transform: `rotate(${dir * deg}deg) scale(${scale})` }, { transform: `rotate(${dir * 360}deg) scale(1)` }],
      { duration: FLY_IN_MS, easing: SPIN_EASE, delay: Number(key[1]) * 40, fill: 'both' },
    );
  });
}

const toProject = (slug: string) => navigate('/projects/' + slug, null, { fly: true });

/** Click on a galaxy: remember it on the home entry, fly to the stage, then open the page. */
export function flyInto(button: HTMLElement, slug: string): void {
  if (document.querySelector('.fly-layer')) return;
  history.replaceState({ ...history.state, galaxy: slug }, '');
  if (reduceMotion()) return toProject(slug);
  const rect = button.getBoundingClientRect();
  const overlay = makeOverlay(button, rect);
  spin(button, overlay);
  liftPage(button);
  const flight = overlay.animate([{ transform: 'none' }, { transform: toStage(rect) }], { duration: FLY_IN_MS, easing: FLY_EASE, fill: 'forwards' });
  const land = () => {
    toProject(slug);
    keepUntilReady(overlay);
  };
  void flight.finished.then(land, land); // a cancelled flight still lands

}

/** How the project page left its disc: turned (deg, -180..180) and leaning (px). The way home starts there. */
let leftAt = { spin: 0, x: 0, y: 0 };
export const rememberPage = (deg: number, x: number, y: number): void => {
  leftAt = { spin: ((((deg + 180) % 360) + 360) % 360) - 180, x, y };
};

/** spin() played backwards: from the page's angle the disc turns once the other way, outer stars first. */
function unspin(button: HTMLElement, overlay: HTMLElement, from: number): void {
  const dir = dirOf(button);
  overlay.querySelectorAll<HTMLElement>('.lw').forEach((layer) => {
    const early = (2 - Number(layerOf(layer)[1])) * 40;
    layer.animate(
      [{ transform: `rotate(${from}deg)` }, { transform: `rotate(${dir * -360}deg)` }],
      { duration: FLY_BACK_MS - 80, easing: SPIN_EASE, delay: early, fill: 'both' },
    );
  });
}

/** Coming back: the galaxy flies from the stage to its place in the field. */
export function flyBack(slug: string): void {
  const button = document.querySelector<HTMLElement>(`.galaxy[data-slug="${slug}"]`);
  if (!button) return;
  const focus = () => { if (!document.activeElement?.closest('.pod-chat')) button.focus({ preventScroll: true }); }; // not while one is writing to Pod
  if (reduceMotion()) return focus();
  const rect = button.getBoundingClientRect();
  const overlay = makeOverlay(button, rect);
  const { spin: from, x, y } = leftAt;
  leftAt = { spin: 0, x: 0, y: 0 };
  unspin(button, overlay, from);
  liftPage(button);
  const { work, field } = sections();
  const start = `translate(${x}px, ${y}px) ${toStage(rect)}`; // the page's lean towards the mouse, then the stage
  const flight = overlay.animate([{ transform: start }, { transform: 'none' }], { duration: FLY_BACK_MS, easing: FLY_BACK_EASE });
  window.setTimeout(() => field.classList.remove('diving'), 380); // the others come back as we pull away
  const land = () => {
    button.style.visibility = '';
    overlay.remove();
    root().classList.remove('viewing');
    work.classList.remove('lifted');
    focus();
  };
  void flight.finished.then(land, land); // a cancelled flight still lands
}
