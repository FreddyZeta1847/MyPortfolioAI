/*
 * solar-system.js — the "Skills" section of the redesign mockup (tone-sample.html).
 *
 * A sun on the left edge and five planets on its orbits, one per family of tools. Each planet is a small
 * SVG drawn to match its name (lines of code, a wire globe, cloud bands, a lit network with a ring, a
 * cratered rock) and lit from the sun's side. Clicking a planet brings it to the centre and its tools
 * come out as moons on a ring; on phones the planets are a list and the moons open under the planet.
 * Clicking the sun makes it flare: a flash, a longer corona, and a wave that runs out across the orbits.
 *
 * Loaded after the inline script of tone-sample.html: it uses `reduce` from there.
 */
(() => {
  const W = 1180, H = 640, SUN = [40, 320], CENTRE = [650, 290];

  // name, size, orbit radius, angle on the orbit (deg), tools: [name, Simple Icons slug, where I used it]
  const GROUPS = [
    ['Languages', 104, 250, -30, [['Python', 'python', 'Jarvis · sift · ASL-live'], ['TypeScript', 'typescript', 'fOS'], ['JavaScript', 'javascript', 'blueprint · mods'], ['C++', 'cplusplus', 'Coursework'], ['Java', 'openjdk', 'Coursework'], ['C#', 'dotnet', 'Coursework'], ['SQL', 'postgresql', 'PORINI']]],
    ['Web', 112, 420, 24, [['React', 'react', 'Jarvis · this site'], ['Node.js', 'nodedotjs', 'blueprint'], ['Express', 'express', 'PORINI'], ['FastAPI', 'fastapi', 'Jarvis'], ['Flask', 'flask', 'Early projects'], ['Tailwind', 'tailwindcss', 'This site']]],
    ['Cloud & data', 150, 610, -15, [['Azure', '', 'Jarvis · az-mod'], ['Cosmos DB', '', 'Jarvis'], ['SQLite', 'sqlite', 'sift · fOS'], ['MongoDB', 'mongodb', 'Scraping app'], ['Docker', 'docker', 'Local deploys'], ['GitHub Actions', 'githubactions', 'CI/CD']]],
    ['AI', 124, 800, 12, [['Claude Code', 'claude', 'blueprint · mods'], ['Azure OpenAI', '', 'Jarvis'], ['OpenAI API', '', 'AI Calendar'], ['Ollama', 'ollama', 'Escape Room'], ['MediaPipe', 'mediapipe', 'ASL-live'], ['Agents', '', 'Jarvis · blueprint']]],
    ['Tools', 96, 985, -9, [['Git', 'git', 'Every project'], ['GitHub', 'github', 'Every project'], ['VS Code', '', 'Daily'], ['Cursor', 'cursor', 'Daily'], ['Raspberry Pi', 'raspberrypi', 'ASL-live'], ['Godot', 'godotengine', 'Escape Room']]],
  ];

  // ---- The sun: a limb-darkened disc with granulation and spots, a corona of fine rays, a survey ring ----
  function sunMarkup() {
    let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    let rays = '', ticks = '';
    for (let i = 0; i < 132; i++) {
      const a = (i + r() * .7) / 132 * 6.283, len = i % 6 === 0 ? 84 + r() * 76 : 18 + r() * 46, c = Math.cos(a), n = Math.sin(a);
      rays += `M${(c * 113).toFixed(1)} ${(n * 113).toFixed(1)}L${(c * (113 + len)).toFixed(1)} ${(n * (113 + len)).toFixed(1)}`;
    }
    for (let i = 0; i < 72; i++) {
      const a = i / 72 * 6.283, c = Math.cos(a), n = Math.sin(a), to = i % 6 ? 266 : 272;
      ticks += `M${(c * 260).toFixed(1)} ${(n * 260).toFixed(1)}L${(c * to).toFixed(1)} ${(n * to).toFixed(1)}`;
    }
    return `<i class="sol-glow"></i>
      <svg class="sol-rays" viewBox="-280 -280 560 560" aria-hidden="true"><defs><radialGradient id="rayfade" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="280">
        <stop offset=".4" stop-color="#ffe6bd" stop-opacity=".8"/><stop offset=".6" stop-color="#ffd09a" stop-opacity=".3"/><stop offset=".98" stop-color="#f2a35f" stop-opacity="0"/></radialGradient></defs>
        <path d="${rays}" stroke="url(#rayfade)" stroke-width=".8" fill="none"/></svg>
      <svg class="sol-disc" viewBox="-280 -280 560 560" aria-hidden="true"><defs>
        <radialGradient id="sunfill" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="106">
          <stop offset="0" stop-color="#fffbef"/><stop offset=".45" stop-color="#ffe9c0"/><stop offset=".78" stop-color="#f9bb78"/><stop offset=".94" stop-color="#e9843f"/><stop offset="1" stop-color="#cf642c"/></radialGradient>
        <filter id="gran" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="3" seed="4"/>
          <feColorMatrix values="0 0 0 0 .62  0 0 0 0 .22  0 0 0 0 .04  0 0 0 1.5 -.64"/></filter>
        <clipPath id="sunclip"><circle r="106"/></clipPath></defs>
        <path d="${ticks}" stroke="#f6efe4" stroke-opacity=".24" stroke-width=".8"/>
        <circle r="260" fill="none" stroke="#f6efe4" stroke-opacity=".12" stroke-width=".8"/>
        <circle r="150" fill="none" stroke="#f6efe4" stroke-opacity=".14" stroke-width=".8" stroke-dasharray="2 6"/>
        <circle r="106" fill="url(#sunfill)"/>
        <g clip-path="url(#sunclip)"><rect x="-106" y="-106" width="212" height="212" filter="url(#gran)" opacity=".55"/>
          <ellipse cx="34" cy="-22" rx="11" ry="7.5" fill="#c8662c" opacity=".4"/><ellipse cx="35" cy="-22" rx="5.5" ry="3.6" fill="#7a3212" opacity=".6"/>
          <ellipse cx="52" cy="-6" rx="3.4" ry="2.4" fill="#7a3212" opacity=".5"/>
          <ellipse cx="-12" cy="46" rx="7" ry="4.6" fill="#c8662c" opacity=".35"/><ellipse cx="-12" cy="46" rx="3.2" ry="2" fill="#7a3212" opacity=".55"/></g>
        <path d="M88 -62C112 -84 128 -52 104 -40M100 44C124 40 126 66 106 68" fill="none" stroke="#f39a55" stroke-width="1.3" stroke-linecap="round" opacity=".85"/>
        <circle r="106" fill="none" stroke="#fff3da" stroke-opacity=".5" stroke-width=".8"/></svg>
      <i class="sol-flash"></i>`;
  }

  // ---- Planets: viewBox 100, sphere radius 40, light from the left (where the sun is) ----
  const defs = (p, extra) => `<defs><clipPath id="${p}c"><circle cx="50" cy="50" r="40"/></clipPath>
    <radialGradient id="${p}s" cx=".18" cy=".4" r=".92"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".32" stop-color="#fff" stop-opacity="0"/>
      <stop offset=".66" stop-color="#040818" stop-opacity=".6"/><stop offset="1" stop-color="#02050f" stop-opacity=".95"/></radialGradient>
    <linearGradient id="${p}r" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>${extra}</defs>`;
  const lit = p => `<circle cx="50" cy="50" r="40" fill="url(#${p}s)"/><circle cx="50" cy="50" r="39.6" fill="none" stroke="url(#${p}r)" stroke-width=".8"/>`;
  const grad = (id, stops, dir = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}" ${dir}>${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;

  // Languages: lines of code wrapping the globe, slowly scrolling
  function languages(p) {
    const rows = [['#f6efe4', '8 4 14 4 6 14'], ['#9fb3e6', '5 3 9 3 16 14'], ['#f2a35f', '12 4 4 4 8 18'], ['#f6efe4', '3 3 10 4 12 18']];
    let lines = '';
    for (let i = 0; i < 9; i++) lines += `<path d="M-10 ${(17 + i * 8.2).toFixed(1)}H210" stroke="${rows[i % 4][0]}" stroke-dasharray="${rows[i % 4][1]}" stroke-dashoffset="${i * 17}" opacity="${i % 3 ? .78 : .5}"/>`;
    return `${defs(p, grad(p + 'b', [[0, '#32509c'], [1, '#15255c']]))}<circle cx="50" cy="50" r="40" fill="url(#${p}b)"/>
      <g clip-path="url(#${p}c)"><g class="drift" style="--dur:80s" fill="none" stroke-width="2.1" stroke-linecap="round">${lines}</g></g>${lit(p)}`;
  }

  // Web: a wire globe of meridians and parallels, with lit nodes and a few links between them
  function web(p) {
    const nodes = [[32.7, 30], [50, 50], [70, 50], [20, 70], [67.3, 70], [50, 15.4], [80, 30], [30, 50]];
    return `${defs(p, grad(p + 'b', [[0, '#2f6a9c'], [1, '#0f2a58']]))}<circle cx="50" cy="50" r="40" fill="url(#${p}b)"/>
      <g clip-path="url(#${p}c)" transform="rotate(-16 50 50)"><g fill="none" stroke="#dbe7ff" stroke-opacity=".5" stroke-width=".6">
        <ellipse cx="50" cy="50" rx="34.6" ry="40"/><ellipse cx="50" cy="50" rx="20" ry="40"/><path d="M50 10V90M8 50H92M8 30H92M8 70H92M8 15.4H92M8 84.6H92"/></g>
        <path d="M32.7 30Q52 24 70 50M30 50Q44 66 67.3 70M50 15.4Q70 16 80 30" fill="none" stroke="#f2a35f" stroke-opacity=".85" stroke-width=".7"/>
        ${nodes.map(([x, y], i) => `<circle class="pulse" style="--pd:${(-i * .55).toFixed(2)}s" cx="${x}" cy="${y}" r="1.7" fill="${i % 3 ? '#f6efe4' : '#f2a35f'}"/>`).join('')}</g>${lit(p)}`;
  }

  // Cloud & data: a gas giant, bands of cloud drifting at two speeds and a pale storm
  function cloud(p) {
    const band = (y, h, a, fill, o) => `<path d="M-10 ${y}${`q12.5 ${-a} 25 0t25 0`.repeat(5)}v${h}${`q-12.5 ${a} -25 0t-25 0`.repeat(5)}z" fill="${fill}" opacity="${o}"/>`;
    return `${defs(p, grad(p + 'b', [[0, '#e9eefb'], [.3, '#c2cdee'], [.55, '#8ea0d4'], [.76, '#b7a9c8'], [1, '#6f7fb8']]))}<circle cx="50" cy="50" r="40" fill="url(#${p}b)"/>
      <g clip-path="url(#${p}c)"><g transform="rotate(-10 50 50)">
        <g class="drift" style="--dur:64s">${band(19, 7, 1.6, '#fff', .4)}${band(40, 9, 2.2, '#f4d9c4', .42)}${band(65, 9, 2, '#fff', .28)}
          <ellipse cx="38" cy="59" rx="7.5" ry="3.6" fill="#fbe9da" opacity=".85"/><ellipse cx="38" cy="59" rx="4.4" ry="1.9" fill="none" stroke="#c9a48e" stroke-width=".6"/>
          <ellipse cx="138" cy="59" rx="7.5" ry="3.6" fill="#fbe9da" opacity=".85"/><ellipse cx="138" cy="59" rx="4.4" ry="1.9" fill="none" stroke="#c9a48e" stroke-width=".6"/></g>
        <g class="drift" style="--dur:110s">${band(31, 5, 1.2, '#5a6fb0', .5)}${band(53, 6, 1.8, '#4f63a6', .55)}${band(78, 6, 1.4, '#5a6fb0', .45)}</g></g></g>${lit(p)}`;
  }

  // AI: a dark world with a lit network on it, and a ring
  function ai(p) {
    const n = [[30, 34], [44, 26], [58, 34], [70, 28], [24, 50], [38, 48], [52, 46], [66, 50], [76, 44], [32, 64], [46, 62], [60, 66], [72, 62], [50, 76]];
    const e = [[0, 1], [1, 2], [2, 3], [0, 5], [1, 5], [1, 6], [2, 6], [2, 7], [3, 7], [3, 8], [4, 5], [5, 6], [6, 7], [7, 8], [4, 9], [5, 9], [5, 10], [6, 10], [6, 11], [7, 11], [7, 12], [8, 12], [9, 10], [10, 11], [11, 12], [10, 13], [11, 13]];
    const tone = ['#ffd9a8', '#f08abc', '#ffd9a8', '#9fc0ff'];
    const ring = sweep => `<g transform="rotate(-18 50 50)" fill="none" stroke="#f6efe4"><path d="M-10 50A60 13 0 0 ${sweep} 110 50" stroke-opacity=".6" stroke-width="1"/><path d="M-2 50A52 10.5 0 0 ${sweep} 102 50" stroke-opacity=".25" stroke-width="2.6"/></g>`;
    return `${defs(p, `<radialGradient id="${p}b" cx=".35" cy=".4" r=".8"><stop offset="0" stop-color="#2c2f6e"/><stop offset="1" stop-color="#0b0c22"/></radialGradient>`)}${ring(1)}
      <circle cx="50" cy="50" r="40" fill="url(#${p}b)"/>
      <g clip-path="url(#${p}c)"><path d="${e.map(([a, b]) => `M${n[a][0]} ${n[a][1]}L${n[b][0]} ${n[b][1]}`).join('')}" stroke="#f2a35f" stroke-opacity=".5" stroke-width=".5" fill="none"/>
        ${n.map(([x, y], i) => `<circle class="pulse" style="--pd:${(-i * .41).toFixed(2)}s" cx="${x}" cy="${y}" r="1.5" fill="${tone[i % 4]}"/>`).join('')}</g>${lit(p)}${ring(0)}`;
  }

  // Tools: a worked, cratered rock with a rust patch
  function tools(p) {
    const craters = [[36, 38, 9], [60, 30, 5], [58, 58, 11], [30, 62, 5], [72, 48, 4], [44, 76, 4], [48, 20, 3]];
    return `${defs(p, grad(p + 'b', [[0, '#b9a091'], [1, '#5a4239']], 'x1="0" y1="0" x2="1" y2="1"'))}<circle cx="50" cy="50" r="40" fill="url(#${p}b)"/>
      <g clip-path="url(#${p}c)"><ellipse cx="64" cy="74" rx="13" ry="6" fill="#e2763a" opacity=".25"/>
        <path d="M12 46Q30 40 46 52M52 84Q66 78 84 62M22 26Q34 22 44 12" fill="none" stroke="#3d2c27" stroke-opacity=".4" stroke-width=".7"/>
        ${craters.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3d2c27" opacity=".5"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#f0dfd0" stroke-opacity=".6" stroke-width=".8"
          stroke-dasharray="${(Math.PI * r).toFixed(1)} ${(Math.PI * r).toFixed(1)}" transform="rotate(-90 ${x} ${y})"/>`).join('')}</g>${lit(p)}`;
  }
  const DRAW = [languages, web, cloud, ai, tools];

  // ---- Build ----
  const solar = document.getElementById('solar');
  const pct = (v, of) => (v / of * 100).toFixed(2) + '%';
  const at = (r, deg) => [SUN[0] + Math.cos(deg * Math.PI / 180) * r, SUN[1] + Math.sin(deg * Math.PI / 180) * r];
  const initials = name => name.split(/[\s.]+/).map(w => w[0]).join('').slice(0, 2);

  solar.innerHTML = `<svg class="orbits" viewBox="0 0 ${W} ${H}" aria-hidden="true">${GROUPS.map(g =>
    `<circle cx="${SUN[0]}" cy="${SUN[1]}" r="${g[2]}" fill="none" stroke="#f6efe4" stroke-opacity=".13" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join('')}
    <circle class="wave" cx="${SUN[0]}" cy="${SUN[1]}" r="0" fill="none" stroke="#ffe2b0" stroke-width="1.4" opacity="0" vector-effect="non-scaling-stroke"/></svg>
    <div class="sol">${sunMarkup()}</div>`;

  // Moons sit on two arcs, right and left of the planet, so every label has room and none lands on the title
  function moonSpot(i, n) {
    const right = Math.ceil(n / 2), onRight = i < right, k = onRight ? i : i - right, m = onRight ? right : n - right;
    const spread = m > 3 ? 62 : 54, deg = (onRight ? 0 : 180) + (m === 1 ? 0 : -spread + k * 2 * spread / (m - 1)) * (onRight ? 1 : -1);
    return { x: Math.cos(deg * Math.PI / 180) * 300, y: Math.sin(deg * Math.PI / 180) * 185, side: onRight ? 'r' : 'l' };
  }

  const pairs = GROUPS.map(([name, size, orbit, deg, list], i) => {
    const [x, y] = at(orbit, deg);
    const planet = document.createElement('button');
    planet.type = 'button'; planet.className = 'planet'; planet.setAttribute('aria-expanded', 'false');
    planet.style.cssText = `left:${pct(x, W)};top:${pct(y, H)};width:${pct(size, W)};--tx:${(CENTRE[0] - x).toFixed(0)}px;--ty:${(CENTRE[1] - y).toFixed(0)}px;--fd:${-i * 2.3}s`;
    planet.innerHTML = `<span class="globe"><svg viewBox="0 0 100 100" aria-hidden="true">${DRAW[i]('pl' + i)}</svg></span>
      <span class="plabel"><b>${name}</b><small>${list.length} tools</small></span>`;
    const lunar = document.createElement('div');
    lunar.className = 'lunar';
    lunar.style.cssText = `left:${pct(CENTRE[0], W)};top:${pct(CENTRE[1], H)};--rx:300;--ry:185`;
    lunar.innerHTML = `<i class="lring"></i>${list.map(([tool, slug, where], k) => {
      const m = moonSpot(k, list.length);
      const face = slug ? `<img src="https://cdn.simpleicons.org/${slug}/f6efe4" alt="" loading="lazy">` : `<em>${initials(tool)}</em>`;
      return `<div class="moon ${m.side}" style="--x:${m.x.toFixed(0)};--y:${m.y.toFixed(0)};--i:${k}" data-name="${tool}"><span class="mdisc">${face}</span><span class="ml"><b>${tool}</b><small>${where}</small></span></div>`;
    }).join('')}<div class="ltitle"><b>${name}</b><small>${list.length} tools · click anywhere to close</small></div>`;
    solar.append(planet, lunar);
    return { planet, lunar };
  });
  // a logo that fails to load becomes the tool's initials
  solar.querySelectorAll('.mdisc img').forEach(img => img.addEventListener('error', () => {
    const em = document.createElement('em'); em.textContent = initials(img.closest('.moon').dataset.name); img.replaceWith(em);
  }));

  if (matchMedia('(hover: none)').matches) document.querySelector('#skills .lede').textContent = 'Five planets, one for each family of tools. Tap a planet to bring out its moons.';

  // ---- Clicking the sun: a flare ----
  // The disc flashes, the corona stretches, and a wave runs out across the orbits at a steady speed, so each
  // planet swells just as the wave reaches it. With reduced motion the sun is not a button at all.
  const sol = solar.querySelector('.sol'), wave = solar.querySelector('.wave');
  let flaring = false;
  function flare() {
    if (flaring) return;
    flaring = true;
    const snap = 'cubic-bezier(.16, 1, .3, 1)', T = 1700, DISC = 106, FAR = 1080; // sizes in the 1180-wide drawing
    // one keyframe each: they start from, and come back to, whatever the element shows at rest
    sol.querySelector('.sol-flash').animate([{ offset: .12, opacity: .9 }], { duration: 1000, easing: 'ease-out' });
    sol.querySelector('.sol-rays').animate([{ offset: .16, scale: 1.3 }], { duration: 1600, easing: snap }); // `scale`, not transform: the rays keep turning
    sol.querySelector('.sol-disc').animate([{ offset: .16, scale: 1.045 }], { duration: 1100, easing: snap });
    wave.animate([{ r: DISC + 'px', opacity: 0 }, { opacity: .8, offset: .1 }, { r: FAR + 'px', opacity: 0 }], { duration: T });
    pairs.forEach(({ planet }, i) => planet.querySelector('.globe').animate([{ offset: .3, scale: 1.16 }],
      { duration: 800, delay: Math.max(0, T * (GROUPS[i][2] - DISC) / (FAR - DISC) - 140), easing: snap }));
    setTimeout(() => { flaring = false; }, T);
  }
  if (!reduce) {
    const hit = document.createElement('button');
    hit.type = 'button'; hit.className = 'sol-hit'; hit.setAttribute('aria-label', 'Make the sun flare');
    hit.addEventListener('click', flare);
    sol.appendChild(hit);
  }

  // ---- Open and close ----
  let open = null;
  function close() {
    if (!open) return;
    open.planet.classList.remove('open'); open.lunar.classList.remove('open'); open.planet.setAttribute('aria-expanded', 'false');
    solar.classList.remove('has-open'); open = null;
  }
  // Bring the opened planet and its moons to the middle of the screen, so nobody has to scroll back to see them.
  // On phones the planets are a list: the opened one goes near the top, its moons below it.
  function centre(pair, closing) {
    let by;
    if (matchMedia('(max-width: 760px)').matches) {
      by = pair.planet.getBoundingClientRect().top - 96;
      // moons closing above this planet are about to pull the list up by their height
      if (closing && closing.lunar.compareDocumentPosition(pair.planet) & Node.DOCUMENT_POSITION_FOLLOWING) by -= closing.height;
    } else {
      const box = solar.getBoundingClientRect();
      by = box.top + box.height * CENTRE[1] / H - innerHeight / 2;
    }
    if (Math.abs(by) > 24) scrollBy({ top: by, behavior: reduce ? 'auto' : 'smooth' });
  }
  pairs.forEach(pair => pair.planet.addEventListener('click', e => {
    e.stopPropagation();
    const same = open === pair, closing = open && { lunar: open.lunar, height: open.lunar.offsetHeight };
    close();
    if (same) return;
    open = pair; pair.planet.classList.add('open'); pair.lunar.classList.add('open'); pair.planet.setAttribute('aria-expanded', 'true');
    solar.classList.add('has-open');
    centre(pair, closing);
  }));
  document.addEventListener('click', close);
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  // Sizes follow the width of the section; motion runs only while it is on screen
  const fit = () => solar.style.setProperty('--k', (solar.clientWidth / W).toFixed(3));
  fit(); addEventListener('resize', fit);
  new IntersectionObserver(([en]) => solar.classList.toggle('live', en.isIntersecting && !reduce)).observe(solar);
})();
