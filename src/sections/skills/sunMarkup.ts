/**
 * sunMarkup.ts
 *
 * The sun's two SVG layers as markup strings (static, written here, no user input): `rays` is the
 * corona of fine lines that turns slowly, `disc` is the limb-darkened disc with granulation, spots
 * and the survey ring. The generator is seeded so the rays are identical on every load.
 */
import { seeded } from '../../lib/sky';

function rayPath(): string {
  const r = seeded(5);
  let d = '';
  for (let i = 0; i < 132; i++) {
    const a = (i + r() * .7) / 132 * 6.283, len = i % 6 === 0 ? 84 + r() * 76 : 18 + r() * 46, c = Math.cos(a), n = Math.sin(a);
    d += `M${(c * 113).toFixed(1)} ${(n * 113).toFixed(1)}L${(c * (113 + len)).toFixed(1)} ${(n * (113 + len)).toFixed(1)}`;
  }
  return d;
}

function tickPath(): string {
  let d = '';
  for (let i = 0; i < 72; i++) {
    const a = i / 72 * 6.283, c = Math.cos(a), n = Math.sin(a), to = i % 6 ? 266 : 272;
    d += `M${(c * 260).toFixed(1)} ${(n * 260).toFixed(1)}L${(c * to).toFixed(1)} ${(n * to).toFixed(1)}`;
  }
  return d;
}

export function sunParts(): { rays: string; disc: string } {
  const rays = `<defs><radialGradient id="rayfade" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="280">
        <stop offset=".4" stop-color="#ffe6bd" stop-opacity=".8"/><stop offset=".6" stop-color="#ffd09a" stop-opacity=".3"/><stop offset=".98" stop-color="#f2a35f" stop-opacity="0"/></radialGradient></defs>
        <path d="${rayPath()}" stroke="url(#rayfade)" stroke-width=".8" fill="none"/>`;
  const disc = `<defs>
        <radialGradient id="sunfill" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="106">
          <stop offset="0" stop-color="#fffbef"/><stop offset=".45" stop-color="#ffe9c0"/><stop offset=".78" stop-color="#f9bb78"/><stop offset=".94" stop-color="#e9843f"/><stop offset="1" stop-color="#cf642c"/></radialGradient>
        <filter id="gran" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="3" seed="4"/>
          <feColorMatrix values="0 0 0 0 .62  0 0 0 0 .22  0 0 0 0 .04  0 0 0 1.5 -.64"/></filter>
        <clipPath id="sunclip"><circle r="106"/></clipPath></defs>
        <path d="${tickPath()}" stroke="#f6efe4" stroke-opacity=".24" stroke-width=".8"/>
        <circle r="260" fill="none" stroke="#f6efe4" stroke-opacity=".12" stroke-width=".8"/>
        <circle r="150" fill="none" stroke="#f6efe4" stroke-opacity=".14" stroke-width=".8" stroke-dasharray="2 6"/>
        <circle r="106" fill="url(#sunfill)"/>
        <g clip-path="url(#sunclip)"><rect x="-106" y="-106" width="212" height="212" filter="url(#gran)" opacity=".55"/>
          <ellipse cx="34" cy="-22" rx="11" ry="7.5" fill="#c8662c" opacity=".4"/><ellipse cx="35" cy="-22" rx="5.5" ry="3.6" fill="#7a3212" opacity=".6"/>
          <ellipse cx="52" cy="-6" rx="3.4" ry="2.4" fill="#7a3212" opacity=".5"/>
          <ellipse cx="-12" cy="46" rx="7" ry="4.6" fill="#c8662c" opacity=".35"/><ellipse cx="-12" cy="46" rx="3.2" ry="2" fill="#7a3212" opacity=".55"/></g>
        <path d="M88 -62C112 -84 128 -52 104 -40M100 44C124 40 126 66 106 68" fill="none" stroke="#f39a55" stroke-width="1.3" stroke-linecap="round" opacity=".85"/>
        <circle r="106" fill="none" stroke="#fff3da" stroke-opacity=".5" stroke-width=".8"/>`;
  return { rays, disc };
}
