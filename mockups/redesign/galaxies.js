/*
 * galaxies.js — the "Selected work" section of the redesign mockup (tone-sample.html).
 *
 * Every project is a galaxy. Each one is painted once, at load, on three canvases (inner, middle and
 * outer stars): nothing is redrawn per frame, so pointing at a galaxy only moves three bitmaps apart.
 * Pointing also brings a short message out of the galaxy; a click flies into its centre and opens the
 * project page (project.html?id=…) in a full-screen view.
 *
 * Loaded after the inline script of tone-sample.html: it uses `reduce` and `root` from there.
 */
(() => {
  const FIELD = 1180; // the design space is 1180 x 1180: positions below are in those units

  // id, name, stack line, message, shape, size, x, y, position angle, tilt (1 = face-on), spin, seed
  const GALAXIES = [
    ['blueprint', 'blueprint', 'Node · hooks · 2026', 'A Claude Code plugin that turns a request into a staged plan, checked by hooks at every step.', 'grand', 400, 290, 250, -24, .58, 1, 11],
    ['jarvis', 'Jarvis', 'React · FastAPI · Azure', 'A voice-first assistant: an orchestrator routes each request to specialist agents.', 'barred', 250, 890, 180, 18, .7, -1, 23],
    ['fos', 'fOS', 'Tauri · Svelte · Claude', 'My personal operating system on PC and iPhone, with Claude inside.', 'three', 230, 1020, 450, -40, .5, 1, 37],
    ['sift', 'sift', 'Python · SQLite', 'Feeds in, LinkedIn drafts out, with a human in the loop.', 'edge', 250, 620, 560, 12, .26, 1, 41],
    ['asl', 'ASL-live', 'MediaPipe · Raspberry Pi', 'Sign language to speech, fully offline, from 21 hand landmarks.', 'ring', 190, 170, 640, 30, .78, -1, 53],
    ['azmod', 'az-mod', 'Claude Code mod', 'Azure resources live in a side pane: state, cost and warnings. Read-only.', 'floc', 220, 440, 800, -12, .66, -1, 67],
    ['calendar', 'AI Calendar', 'Twilio · OpenAI', 'Plan your week by texting it: WhatsApp in, Google Calendar out.', 'loose', 200, 880, 790, 38, .48, 1, 71],
    ['escape', 'Escape Room', 'Godot · Ollama', 'An escape room where every puzzle is negotiated with characters run by a local LLM.', 'irregular', 180, 1060, 950, -8, .8, 1, 83],
    ['gameclaude', 'gameclaude', 'Claude Code mod', 'Three quiet mini-games beside your code, one /game away.', 'lens', 170, 640, 1040, -30, .62, -1, 97],
    ['fcc', 'FCC Dashboard', 'Local · charts', 'A local dashboard for free-claude-code: live requests, real savings, usage trends.', 'smallbar', 180, 190, 990, 22, .55, 1, 103],
  ];

  // Shape recipes. arms: number of arms; pitch: how open they are (rad); bar: half-length of the bar;
  // mix: how much gold, orange, pink and blue this galaxy carries; bulge: size of the bright centre (% of width).
  const SHAPES = {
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
  const TINTS = [[255, 224, 160], [244, 150, 88], [240, 138, 188], [150, 186, 255]]; // gold, orange, pink, blue
  const WHITE = [255, 248, 236];

  // Small seeded generator: the same galaxies on every load
  function prng(seed) {
    return () => {
      seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const gauss = R => (R() + R() + R() + R() - 2) * .87; // close enough to a bell, sigma about .5

  // Where one star of this shape falls: radius 0..1 from the centre, and an angle
  function place(s, R, tight) {
    const k = tight ? .45 : 1; // haze follows the arms more closely than the stars do
    if (s.ring) {
      if (R() < .2) return [Math.abs(gauss(R)) * .2, R() * 6.283];
      if (R() < .2) return [.2 + R() * .7, R() * 6.283];
      return [s.ring + gauss(R) * .12 * k, R() * 6.283];
    }
    if (s.lens) return [Math.pow(R(), 1.9) * .95, R() * 6.283];
    if (s.clumps) {
      const c = s._clumps[Math.floor(R() * s._clumps.length)];
      const x = c[0] + gauss(R) * c[2] * 1.6, y = c[1] + gauss(R) * c[2];
      return [Math.min(.98, Math.hypot(x, y)), Math.atan2(y, x)];
    }
    const r = Math.min(.98, -Math.log(1 - R() * .97) * .3); // brightness falls off outward
    if (s.bar && r < s.bar && R() < .55) { // the bar: a thick line through the centre
      const along = (R() * 2 - 1) * s.bar, across = gauss(R) * .06;
      return [Math.hypot(along, across), Math.atan2(across, along)];
    }
    if (!tight && R() < s.disc) return [r, R() * 6.283]; // the smooth disc between the arms
    const r0 = s.bar || .05;
    const arm = Math.floor(R() * s.arms) * 6.283 / s.arms;
    const theta = arm + Math.log(Math.max(r, r0) / r0) / s.pitch + gauss(R) * s.scatter * k * (1.25 - r * .5);
    return [r * (1 + gauss(R) * .07 * k), theta];
  }

  // Colour by distance from the centre: gold in the core, then orange, pink in the arms, blue at the edge
  function tint(s, r, R) {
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

  function blob(ctx, x, y, rad, c, a) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${a})`);
    g.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  // Paints one galaxy face-on on its three layers. `stretch` undoes the squash the tilt gives to each dot.
  function paint(layers, shape, size, seed, stretch) {
    const R = prng(seed), s = SHAPES[shape], px = layers[0].canvas.width, half = px / 2, reach = half * .8, unit = px / 400;
    if (s.clumps) s._clumps = Array.from({ length: s.clumps }, (_, i) => i ? [(R() - .5) * 1.15, (R() - .5) * .8, .1 + R() * .14] : [0, 0, .22]);
    const layerOf = r => { const v = r + (R() - .5) * .14; return v < .3 ? 0 : v < .6 ? 1 : 2; };
    const at = (r, th) => [half + Math.cos(th) * r * reach, half + Math.sin(th) * r * reach];
    layers.forEach(c => { c.globalCompositeOperation = 'lighter'; });

    // 1. haze: the coloured glow of the arms
    const hazeN = Math.round(170 + size * .5);
    for (let i = 0; i < hazeN; i++) {
      const [r, th] = place(s, R, true), [x, y] = at(r, th);
      blob(layers[layerOf(r)], x, y, unit * (16 + R() * 30) * (.55 + r), tint(s, r, R), (.035 + R() * .04) * (.45 + r * .8));
    }
    // 2. dust: darker lanes on the inner side of the arms (spirals only)
    if (s.arms) {
      layers.forEach(c => { c.globalCompositeOperation = 'destination-out'; });
      for (let i = 0; i < hazeN * .5; i++) {
        const [r, th] = place(s, R, true);
        if (r < .14) continue;
        const [x, y] = at(r * .93, th - .2);
        blob(layers[layerOf(r)], x, y, unit * (7 + R() * 9), [0, 0, 0], .22 + R() * .2);
      }
      layers.forEach(c => { c.globalCompositeOperation = 'lighter'; });
    }
    // 3. stars
    const starN = Math.round(360 + size * size * .028);
    for (let i = 0; i < starN; i++) {
      const [r, th] = place(s, R, false), [x, y] = at(r, th), c = tint(s, r, R), ctx = layers[layerOf(r)];
      const big = R() < .05, rad = unit * (big ? 1.5 + R() * 1.2 : .55 + R() * .75);
      if (big) blob(ctx, x, y, rad * 4.5, c, .32);
      ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${(.4 + R() * .6).toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(x, y, rad, rad * stretch, 0, 0, 6.283); ctx.fill();
    }
    // 4. pink star-forming knots along the arms
    for (let i = 0; i < 10 + size * .05; i++) {
      const [r, th] = place(s, R, true);
      if (r < .22 || r > .9) continue;
      const [x, y] = at(r, th), ctx = layers[layerOf(r)];
      blob(ctx, x, y, unit * (5 + R() * 6), [255, 126, 178], .5);
      ctx.fillStyle = 'rgba(255,226,236,.9)'; ctx.beginPath(); ctx.ellipse(x, y, unit, unit * stretch, 0, 0, 6.283); ctx.fill();
    }
    // 5. fade to nothing before the edge of the canvas, so no layer ever shows a border
    layers.forEach(c => {
      const g = c.createRadialGradient(half, half, half * .7, half, half, half * .98);
      g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent');
      c.globalCompositeOperation = 'destination-in'; c.fillStyle = g; c.fillRect(0, 0, px, px);
    });
  }

  const field = document.getElementById('field');
  const rad = d => d * Math.PI / 180;
  const pct = v => (v * 100).toFixed(2) + '%';

  function build([id, name, stack, say, shape, size, x, y, pa, tilt, dir, seed], i) {
    const g = document.createElement('button');
    g.type = 'button';
    g.className = `galaxy ${x < FIELD / 2 ? 'right' : 'left'}${i ? '' : ' flagship'}`;
    // how far the tilted disc reaches down (for the name) and sideways (for the message), as a share of its width
    const a = .4, b = a * tilt, sin = Math.sin(rad(pa)), cos = Math.cos(rad(pa));
    const label = Math.hypot(a * sin, b * cos), reach = Math.hypot(a * cos, b * sin);
    g.style.cssText = `left:${pct((x - size / 2) / FIELD)};top:${pct((y - size / 2) / FIELD)};width:${pct(size / FIELD)};--mw:${Math.round(size * .85)}px;` +
      `--pa:${pa}deg;--tilt:${tilt};--squash:${(1 + tilt) / 2};--dir:${dir};--label:${pct(label)};--reach:${pct(reach)};--bw:${SHAPES[shape].bulge}%`;
    g.innerHTML = `<span class="disc" aria-hidden="true"><span class="lw l2"><canvas></canvas></span><span class="lw l1"><canvas></canvas></span><span class="lw l0"><canvas></canvas></span></span>
      <span class="bulge" aria-hidden="true"></span>
      <span class="name"><b>${name}</b><small>${stack}</small></span>
      <span class="note"><span class="say">${say}</span><span class="go">Fly in &rarr;</span></span>`;
    g.data = { id, name };
    field.appendChild(g);
    const px = Math.round(size * 1.5);
    const layers = ['.l0', '.l1', '.l2'].map(sel => { const c = g.querySelector(sel + ' canvas'); c.width = c.height = px; return c.getContext('2d'); });
    return () => paint(layers, shape, size, seed, Math.min(2.6, 1 / tilt));
  }
  // Paint one galaxy per idle slot, so the hero is never held up
  const jobs = GALAXIES.map(build);
  (function next() { const job = jobs.shift(); if (job) { job(); setTimeout(next, 0); } })();

  // ---- Flying into a galaxy ----
  const dive = document.createElement('div'); dive.className = 'dive'; document.body.appendChild(dive);
  const touch = matchMedia('(hover: none)').matches;
  let viewing = null;
  if (touch) document.querySelector('#work .lede').textContent = 'Ten projects, ten galaxies. Tap one to hear what it is, tap again to fly in.';

  function openProject(g) {
    if (viewing) return;
    const r = g.getBoundingClientRect(), { id, name } = g.data;
    const v = document.createElement('section');
    v.className = 'project-view'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', name);
    v.innerHTML = `<button class="pill ghost back-btn" type="button">&larr; Back to the galaxies</button><iframe src="project.html?id=${id}" title="${name}"></iframe>`;
    v.querySelector('.back-btn').addEventListener('click', closeProject);
    document.body.appendChild(v); // the page loads while we fly
    viewing = { v, g };
    root.classList.add('viewing'); field.classList.add('diving'); g.classList.add('target');
    const show = () => { v.classList.add('shown'); v.querySelector('.back-btn').focus(); };
    if (reduce) return show();
    const dx = innerWidth / 2 - (r.left + r.width / 2), dy = innerHeight / 2 - (r.top + r.height / 2);
    const k = Math.max(innerWidth, innerHeight) / r.width * 2.6;
    // first the galaxy drifts to the middle of the screen, then we accelerate into its core
    viewing.fly = g.animate([
      { transform: 'none', easing: 'cubic-bezier(.4, 0, .6, 1)' },
      { offset: .5, transform: `translate(${dx * .88}px, ${dy * .88}px) scale(1.9)`, easing: 'cubic-bezier(.6, 0, .9, .4)' },
      { transform: `translate(${dx}px, ${dy}px) scale(${k})` },
    ], { duration: 1400, fill: 'forwards' });
    setTimeout(() => dive.classList.add('on'), 640); // the core floods the screen
    setTimeout(show, 1380);
    setTimeout(() => dive.classList.remove('on'), 2050);
  }

  function closeProject() {
    if (!viewing) return;
    const { v, g, fly } = viewing;
    viewing = null;
    v.classList.remove('shown'); dive.classList.remove('on');
    field.classList.remove('diving'); g.classList.remove('target', 'on');
    fly && fly.cancel();
    if (!reduce) g.animate([{ transform: 'scale(1.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1000, easing: 'cubic-bezier(.16, 1, .3, 1)' });
    setTimeout(() => { v.remove(); root.classList.remove('viewing'); g.focus({ preventScroll: true }); }, 620);
  }

  field.addEventListener('click', e => {
    const g = e.target.closest('.galaxy');
    if (!g) return;
    // no hover on touch screens: the first tap brings out the message, the second flies in
    if (touch && !g.classList.contains('on')) {
      field.querySelectorAll('.galaxy.on').forEach(o => o.classList.remove('on'));
      return g.classList.add('on');
    }
    openProject(g);
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeProject(); });
})();
