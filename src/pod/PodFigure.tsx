/**
 * PodFigure.tsx
 *
 * The drawing of Pod, the white, light blue and orange robot, lit from the top left like the planets.
 * Only the picture: his moods are classes on a parent (thinking, asleep, dozing, wave, flying, see pod.css).
 * Both pairs of eyes are always drawn; the CSS shows the open or the closed ones.
 */
import { memo } from 'react';

const stops = (list: [number, string, number?][]) => list.map(([at, color, alpha]) => <stop key={at} offset={at} stopColor={color} stopOpacity={alpha} />);

function Paints() {
  return (
    <defs>
      <radialGradient id="pod-shell" cx=".34" cy=".22" r=".95">{stops([[0, '#fff'], [0.45, '#eef3fb'], [0.78, '#b4c5e6'], [1, '#6f85b8']])}</radialGradient>
      <radialGradient id="pod-blue" cx=".32" cy=".22" r=".95">{stops([[0, '#c4e4ff'], [0.5, '#6db1f5'], [1, '#2a5cab']])}</radialGradient>
      <radialGradient id="pod-orange" cx=".32" cy=".22" r=".95">{stops([[0, '#ffd0a0'], [0.5, '#f58a42'], [1, '#b34c17']])}</radialGradient>
      <linearGradient id="pod-visor" x1="0" y1="0" x2=".5" y2="1">{stops([[0, '#25386f'], [0.55, '#0b1434'], [1, '#050a1c']])}</linearGradient>
      <radialGradient id="pod-jet">{stops([[0, '#ffdcae'], [0.35, '#f58a42', 0.75], [1, '#f58a42', 0]])}</radialGradient>
    </defs>
  );
}

export default memo(function PodFigure() {
  return (
    <svg className="pod-figure" viewBox="0 0 72 92" aria-hidden="true">
      <Paints />
      <ellipse className="jet" cx="36" cy="83" rx="11" ry="8" fill="url(#pod-jet)" />
      <path d="M36 15V7" stroke="#b4c5e6" strokeWidth="2" />
      <circle className="lamp" cx="36" cy="5.5" r="3.6" fill="url(#pod-orange)" />
      <g className="arm-l"><rect x="10" y="56" width="8.5" height="17" rx="4.2" fill="url(#pod-shell)" transform="rotate(16 14 64)" /></g>
      <g className="arm-r"><rect x="53.5" y="56" width="8.5" height="17" rx="4.2" fill="url(#pod-shell)" transform="rotate(-16 58 64)" /></g>
      <path d="M22 57C22 51 50 51 50 57 50 71 44 80 36 80S22 71 22 57Z" fill="url(#pod-shell)" />
      <path d="M23.4 66.5Q36 71.5 48.6 66.5 47.7 70 46 73 36 76.5 26 73 24.3 70 23.4 66.5Z" fill="url(#pod-blue)" />
      <circle className="lamp" cx="36" cy="61" r="2.6" fill="url(#pod-orange)" />
      <rect x="5" y="26" width="9" height="16" rx="4.5" fill="url(#pod-orange)" />
      <rect x="58" y="26" width="9" height="16" rx="4.5" fill="url(#pod-orange)" />
      <rect x="9" y="13" width="54" height="41" rx="19.5" fill="url(#pod-shell)" />
      <rect x="15.5" y="20.5" width="41" height="26" rx="13" fill="url(#pod-visor)" />
      <path d="M21 29Q23.5 24 30 23.4" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="1.8" strokeLinecap="round" />
      <path className="eyes-shut" d="M24.5 34q4 3 8 0M39.5 34q4 3 8 0" fill="none" stroke="#7fb4ea" strokeWidth="1.8" strokeLinecap="round" />
      <g className="look"><g className="eyes" fill="#a8dcff"><ellipse cx="28.5" cy="34" rx="3.3" ry="4.8" /><ellipse cx="43.5" cy="34" rx="3.3" ry="4.8" /></g></g>
    </svg>
  );
});
