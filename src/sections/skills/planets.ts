/**
 * planets.ts
 *
 * The five planet drawings as SVG markup strings (static, written here), ported from the mockup:
 * viewBox 100, sphere radius 40, lit from the left where the sun is. Each drawer takes an id prefix
 * so two planets never share a gradient or clip id; DRAW[i] draws the group at index i.
 */
type Draw = (prefix: string) => string;

// ---- Planets: viewBox 100, sphere radius 40, light from the left (where the sun is) ----
const defs = (p: string, extra: string) => `<defs><clipPath id="${p}c"><circle cx="50" cy="50" r="40"/></clipPath>
  <radialGradient id="${p}s" cx=".18" cy=".4" r=".92"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".32" stop-color="#fff" stop-opacity="0"/>
    <stop offset=".66" stop-color="#040818" stop-opacity=".6"/><stop offset="1" stop-color="#02050f" stop-opacity=".95"/></radialGradient>
  <linearGradient id="${p}r" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>${extra}</defs>`;
const lit = (p: string) => `<circle cx="50" cy="50" r="40" fill="url(#${p}s)"/><circle cx="50" cy="50" r="39.6" fill="none" stroke="url(#${p}r)" stroke-width=".8"/>`;
const grad = (id: string, stops: [number, string][], dir = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}" ${dir}>${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;

// Languages: lines of code wrapping the globe, slowly scrolling
function languages(p: string): string {
  const rows = [['#f6efe4', '8 4 14 4 6 14'], ['#9fb3e6', '5 3 9 3 16 14'], ['#f2a35f', '12 4 4 4 8 18'], ['#f6efe4', '3 3 10 4 12 18']];
  let lines = '';
  for (let i = 0; i < 9; i++) lines += `<path d="M-10 ${(17 + i * 8.2).toFixed(1)}H210" stroke="${rows[i % 4][0]}" stroke-dasharray="${rows[i % 4][1]}" stroke-dashoffset="${i * 17}" opacity="${i % 3 ? .78 : .5}"/>`;
  return `${defs(p, grad(p + 'b', [[0, '#32509c'], [1, '#15255c']]))}<circle cx="50" cy="50" r="40" fill="url(#${p}b)"/>
    <g clip-path="url(#${p}c)"><g class="drift" style="--dur:80s" fill="none" stroke-width="2.1" stroke-linecap="round">${lines}</g></g>${lit(p)}`;
}

// Web: a wire globe of meridians and parallels, with lit nodes and a few links between them
function web(p: string): string {
  const nodes = [[32.7, 30], [50, 50], [70, 50], [20, 70], [67.3, 70], [50, 15.4], [80, 30], [30, 50]];
  return `${defs(p, grad(p + 'b', [[0, '#2f6a9c'], [1, '#0f2a58']]))}<circle cx="50" cy="50" r="40" fill="url(#${p}b)"/>
    <g clip-path="url(#${p}c)" transform="rotate(-16 50 50)"><g fill="none" stroke="#dbe7ff" stroke-opacity=".5" stroke-width=".6">
      <ellipse cx="50" cy="50" rx="34.6" ry="40"/><ellipse cx="50" cy="50" rx="20" ry="40"/><path d="M50 10V90M8 50H92M8 30H92M8 70H92M8 15.4H92M8 84.6H92"/></g>
      <path d="M32.7 30Q52 24 70 50M30 50Q44 66 67.3 70M50 15.4Q70 16 80 30" fill="none" stroke="#f2a35f" stroke-opacity=".85" stroke-width=".7"/>
      ${nodes.map(([x, y], i) => `<circle class="pulse" style="--pd:${(-i * .55).toFixed(2)}s" cx="${x}" cy="${y}" r="1.7" fill="${i % 3 ? '#f6efe4' : '#f2a35f'}"/>`).join('')}</g>${lit(p)}`;
}

// Cloud & data: a gas giant, bands of cloud drifting at two speeds and a pale storm
function cloud(p: string): string {
  const band = (y: number, h: number, a: number, fill: string, o: number) => `<path d="M-10 ${y}${`q12.5 ${-a} 25 0t25 0`.repeat(5)}v${h}${`q-12.5 ${a} -25 0t-25 0`.repeat(5)}z" fill="${fill}" opacity="${o}"/>`;
  return `${defs(p, grad(p + 'b', [[0, '#e9eefb'], [.3, '#c2cdee'], [.55, '#8ea0d4'], [.76, '#b7a9c8'], [1, '#6f7fb8']]))}<circle cx="50" cy="50" r="40" fill="url(#${p}b)"/>
    <g clip-path="url(#${p}c)"><g transform="rotate(-10 50 50)">
      <g class="drift" style="--dur:64s">${band(19, 7, 1.6, '#fff', .4)}${band(40, 9, 2.2, '#f4d9c4', .42)}${band(65, 9, 2, '#fff', .28)}
        <ellipse cx="38" cy="59" rx="7.5" ry="3.6" fill="#fbe9da" opacity=".85"/><ellipse cx="38" cy="59" rx="4.4" ry="1.9" fill="none" stroke="#c9a48e" stroke-width=".6"/>
        <ellipse cx="138" cy="59" rx="7.5" ry="3.6" fill="#fbe9da" opacity=".85"/><ellipse cx="138" cy="59" rx="4.4" ry="1.9" fill="none" stroke="#c9a48e" stroke-width=".6"/></g>
      <g class="drift" style="--dur:110s">${band(31, 5, 1.2, '#5a6fb0', .5)}${band(53, 6, 1.8, '#4f63a6', .55)}${band(78, 6, 1.4, '#5a6fb0', .45)}</g></g></g>${lit(p)}`;
}

// AI: a dark world with a lit network on it, and a ring
function ai(p: string): string {
  const n = [[30, 34], [44, 26], [58, 34], [70, 28], [24, 50], [38, 48], [52, 46], [66, 50], [76, 44], [32, 64], [46, 62], [60, 66], [72, 62], [50, 76]];
  const e = [[0, 1], [1, 2], [2, 3], [0, 5], [1, 5], [1, 6], [2, 6], [2, 7], [3, 7], [3, 8], [4, 5], [5, 6], [6, 7], [7, 8], [4, 9], [5, 9], [5, 10], [6, 10], [6, 11], [7, 11], [7, 12], [8, 12], [9, 10], [10, 11], [11, 12], [10, 13], [11, 13]];
  const tone = ['#ffd9a8', '#f08abc', '#ffd9a8', '#9fc0ff'];
  const ring = (sweep: number) => `<g transform="rotate(-18 50 50)" fill="none" stroke="#f6efe4"><path d="M-10 50A60 13 0 0 ${sweep} 110 50" stroke-opacity=".6" stroke-width="1"/><path d="M-2 50A52 10.5 0 0 ${sweep} 102 50" stroke-opacity=".25" stroke-width="2.6"/></g>`;
  return `${defs(p, `<radialGradient id="${p}b" cx=".35" cy=".4" r=".8"><stop offset="0" stop-color="#2c2f6e"/><stop offset="1" stop-color="#0b0c22"/></radialGradient>`)}${ring(1)}
    <circle cx="50" cy="50" r="40" fill="url(#${p}b)"/>
    <g clip-path="url(#${p}c)"><path d="${e.map(([a, b]) => `M${n[a][0]} ${n[a][1]}L${n[b][0]} ${n[b][1]}`).join('')}" stroke="#f2a35f" stroke-opacity=".5" stroke-width=".5" fill="none"/>
      ${n.map(([x, y], i) => `<circle class="pulse" style="--pd:${(-i * .41).toFixed(2)}s" cx="${x}" cy="${y}" r="1.5" fill="${tone[i % 4]}"/>`).join('')}</g>${lit(p)}${ring(0)}`;
}

// Tools: a worked, cratered rock with a rust patch
function tools(p: string): string {
  const craters = [[36, 38, 9], [60, 30, 5], [58, 58, 11], [30, 62, 5], [72, 48, 4], [44, 76, 4], [48, 20, 3]];
  return `${defs(p, grad(p + 'b', [[0, '#b9a091'], [1, '#5a4239']], 'x1="0" y1="0" x2="1" y2="1"'))}<circle cx="50" cy="50" r="40" fill="url(#${p}b)"/>
    <g clip-path="url(#${p}c)"><ellipse cx="64" cy="74" rx="13" ry="6" fill="#e2763a" opacity=".25"/>
      <path d="M12 46Q30 40 46 52M52 84Q66 78 84 62M22 26Q34 22 44 12" fill="none" stroke="#3d2c27" stroke-opacity=".4" stroke-width=".7"/>
      ${craters.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3d2c27" opacity=".5"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#f0dfd0" stroke-opacity=".6" stroke-width=".8"
        stroke-dasharray="${(Math.PI * r).toFixed(1)} ${(Math.PI * r).toFixed(1)}" transform="rotate(-90 ${x} ${y})"/>`).join('')}</g>${lit(p)}`;
}

export const DRAW: Draw[] = [languages, web, cloud, ai, tools];
