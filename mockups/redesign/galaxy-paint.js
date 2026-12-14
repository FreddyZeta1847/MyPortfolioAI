/*
 * galaxy-paint.js — the ten project galaxies of the redesign mockup: their data and the painter.
 *
 * Shared by two pages, so a galaxy looks the same in both:
 *   - tone-sample.html (galaxies.js) paints each one small, on three layers, for the field of galaxies;
 *   - project.html paints the same galaxy large, as the background of the project's page.
 * A galaxy is always painted once, never per frame. It exposes `window.Galaxy`.
 */
window.Galaxy = (() => {
  // id, name, stack line, message, shape, size, x, y, position angle, tilt (1 = face-on), spin, seed.
  // x, y and size are in the 1180 x 1180 design space of the field.
  const LIST = [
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
  ].map(([id, name, stack, say, shape, size, x, y, pa, tilt, dir, seed]) => ({ id, name, stack, say, shape, size, x, y, pa, tilt, dir, seed }));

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

  /*
   * Paints one galaxy face-on. `layers` are three 2D contexts (inner, middle, outer stars): pass the same
   * one three times for a single picture. The canvases must be square. Options: `stars` multiplies the
   * number of stars and `dot` scales their size (the large picture wants more and finer stars).
   * The haze and the dust are drawn first and never depend on the options, so the arms sit in the same
   * place whatever the size.
   */
  function paint(layers, g, { stars = 1, dot = 1 } = {}) {
    const R = prng(g.seed), s = SHAPES[g.shape], size = g.size, stretch = Math.min(2.6, 1 / g.tilt); // undoes the squash the tilt gives each dot
    const px = layers[0].canvas.width, half = px / 2, reach = half * .8, unit = px / 400;
    if (s.clumps) s._clumps = Array.from({ length: s.clumps }, (_, i) => i ? [(R() - .5) * 1.15, (R() - .5) * .8, .1 + R() * .14] : [0, 0, .22]);
    const layerOf = r => { const v = r + (R() - .5) * .14; return v < .3 ? 0 : v < .6 ? 1 : 2; };
    const at = (r, th) => [half + Math.cos(th) * r * reach, half + Math.sin(th) * r * reach];
    const each = fn => new Set(layers).forEach(fn);
    each(c => { c.globalCompositeOperation = 'lighter'; });

    // 1. haze: the coloured glow of the arms
    const hazeN = Math.round(170 + size * .5);
    for (let i = 0; i < hazeN; i++) {
      const [r, th] = place(s, R, true), [x, y] = at(r, th);
      blob(layers[layerOf(r)], x, y, unit * (16 + R() * 30) * (.55 + r), tint(s, r, R), (.035 + R() * .04) * (.45 + r * .8));
    }
    // 2. dust: darker lanes on the inner side of the arms (spirals only)
    if (s.arms) {
      each(c => { c.globalCompositeOperation = 'destination-out'; });
      for (let i = 0; i < hazeN * .5; i++) {
        const [r, th] = place(s, R, true);
        if (r < .14) continue;
        const [x, y] = at(r * .93, th - .2);
        blob(layers[layerOf(r)], x, y, unit * (7 + R() * 9), [0, 0, 0], .22 + R() * .2);
      }
      each(c => { c.globalCompositeOperation = 'lighter'; });
    }
    // 3. stars
    const starN = Math.round((360 + size * size * .028) * stars), u = unit * dot;
    for (let i = 0; i < starN; i++) {
      const [r, th] = place(s, R, false), [x, y] = at(r, th), c = tint(s, r, R), ctx = layers[layerOf(r)];
      const big = R() < .05, rad = u * (big ? 1.5 + R() * 1.2 : .55 + R() * .75);
      if (big) blob(ctx, x, y, rad * 4.5, c, .32);
      ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${(.4 + R() * .6).toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(x, y, rad, rad * stretch, 0, 0, 6.283); ctx.fill();
    }
    // 4. pink star-forming knots along the arms
    for (let i = 0; i < (10 + size * .05) * Math.sqrt(stars); i++) {
      const [r, th] = place(s, R, true);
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

  // Where the galaxy sits when it is the background of a project page: its centre and the side of its box.
  // The fly-in of the field ends exactly here, so the small galaxy turns into the page without a jump.
  const stage = (vw, vh) => vw <= 760
    ? { x: vw * .5, y: vh * .34, size: vw * 1.7 }
    : { x: vw * .6, y: vh * .44, size: Math.min(vh * 1.3, vw * 1.05) };

  return { LIST, paint, stage, bulge: shape => SHAPES[shape].bulge };
})();
