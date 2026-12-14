/*
 * galaxies.js — the "Selected work" section of the redesign mockup (tone-sample.html).
 *
 * Every project is a galaxy (data and painter in galaxy-paint.js). Each one is painted once, at load, on
 * three canvases (inner, middle and outer stars): nothing is redrawn per frame, so pointing at a galaxy
 * only moves three bitmaps apart. Pointing also brings a short message out of the galaxy.
 * A click flies to the galaxy until it sits exactly where the project page (project.html?id=…) shows the
 * same galaxy as its background; the page then fades in over it, so the galaxy becomes the page.
 *
 * Loaded after galaxy-paint.js and the inline script of tone-sample.html (uses `reduce` and `root`).
 */
(() => {
  const FIELD = 1180; // the design space is 1180 x 1180
  const field = document.getElementById('field'), work = document.getElementById('work');
  const rad = d => d * Math.PI / 180;
  const pct = v => (v * 100).toFixed(2) + '%';

  function build(g, i) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `galaxy ${g.x < FIELD / 2 ? 'right' : 'left'}${i ? '' : ' flagship'}`;
    // how far the tilted disc reaches down (for the name) and sideways (for the message), as a share of its width
    const a = .4, low = a * g.tilt, sin = Math.sin(rad(g.pa)), cos = Math.cos(rad(g.pa));
    const label = Math.hypot(a * sin, low * cos), reach = Math.hypot(a * cos, low * sin);
    b.style.cssText = `left:${pct((g.x - g.size / 2) / FIELD)};top:${pct((g.y - g.size / 2) / FIELD)};width:${pct(g.size / FIELD)};--mw:${Math.round(g.size * .85)}px;` +
      `--pa:${g.pa}deg;--tilt:${g.tilt};--squash:${(1 + g.tilt) / 2};--dir:${g.dir};--label:${pct(label)};--reach:${pct(reach)};--bw:${Galaxy.bulge(g.shape)}%`;
    b.innerHTML = `<span class="disc" aria-hidden="true"><span class="lw l2"><canvas></canvas></span><span class="lw l1"><canvas></canvas></span><span class="lw l0"><canvas></canvas></span></span>
      <span class="bulge" aria-hidden="true"></span>
      <span class="name"><b>${g.name}</b><small>${g.stack}</small></span>
      <span class="note"><span class="say">${g.say}</span><span class="go">Fly in &rarr;</span></span>`;
    b.data = g;
    field.appendChild(b);
    const px = Math.round(g.size * 1.5);
    const layers = ['.l0', '.l1', '.l2'].map(sel => { const c = b.querySelector(sel + ' canvas'); c.width = c.height = px; return c.getContext('2d'); });
    return () => Galaxy.paint(layers, g);
  }
  // Paint one galaxy per idle slot, so the hero is never held up
  const jobs = Galaxy.LIST.map(build);
  (function next() { const job = jobs.shift(); if (job) { job(); setTimeout(next, 0); } })();

  // ---- Flying into a galaxy ----
  const touch = matchMedia('(hover: none)').matches;
  let viewing = null;
  if (touch) document.querySelector('#work .lede').textContent = 'Ten projects, ten galaxies. Tap one to hear what it is, tap again to fly in.';

  // The move that takes a galaxy from its place in the field to where the project page draws it
  function toStage(b) {
    // the page's frame is as wide as the window without its scrollbar
    const r = b.getBoundingClientRect(), st = Galaxy.stage(root.clientWidth, innerHeight);
    return `translate(${st.x - (r.left + r.width / 2)}px, ${st.y - (r.top + r.height / 2)}px) scale(${st.size / r.width})`;
  }

  function openProject(b) {
    if (viewing) return;
    const v = document.createElement('section');
    v.className = 'project-view'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', b.data.name);
    v.innerHTML = `<button class="pill ghost back-btn" type="button">&larr; Back to the galaxies</button><iframe src="project.html?id=${b.data.id}&fly=1" title="${b.data.name}"></iframe>`;
    const frame = v.querySelector('iframe'), back = v.querySelector('.back-btn');
    back.addEventListener('click', closeProject);
    document.body.appendChild(v); // the page loads while we fly
    viewing = { v, b, frame };
    root.classList.add('viewing'); work.classList.add('lifted'); field.classList.add('diving'); b.classList.add('target');
    const show = () => { v.classList.add('shown'); back.focus(); };
    if (reduce) return show();
    viewing.fly = b.animate([{ transform: 'none' }, { transform: toStage(b) }], { duration: 1350, easing: 'cubic-bezier(.65, 0, .25, 1)', fill: 'forwards' });
    setTimeout(show, 1300);
  }

  function closeProject() {
    if (!viewing) return;
    const { v, b: from, frame, fly } = viewing;
    viewing = null;
    // "Next project" may have moved the visitor to another galaxy: come back out of that one
    let id = from.data.id;
    try { id = new URL(frame.contentWindow.location.href).searchParams.get('id') || id; } catch (e) { /* opened from disk the frame is closed to us: keep the one we entered */ }
    const b = [...field.children].find(x => x.data && x.data.id === id) || from;
    fly && fly.cancel(); from.classList.remove('target', 'on');
    if (b !== from) b.scrollIntoView({ block: 'center', behavior: 'instant' }); // hidden behind the page, so the jump is not seen
    b.classList.add('target');
    v.classList.remove('shown');
    const done = () => { b.classList.remove('target'); work.classList.remove('lifted'); };
    if (reduce) done();
    else b.animate([{ transform: toStage(b) }, { transform: 'none' }], { duration: 1150, easing: 'cubic-bezier(.3, 0, .2, 1)' }).onfinish = done;
    setTimeout(() => field.classList.remove('diving'), reduce ? 0 : 380); // the other galaxies come back as we pull away
    setTimeout(() => { v.remove(); root.classList.remove('viewing'); b.focus({ preventScroll: true }); }, 620);
  }

  field.addEventListener('click', e => {
    const b = e.target.closest('.galaxy');
    if (!b) return;
    // no hover on touch screens: the first tap brings out the message, the second flies in
    if (touch && !b.classList.contains('on')) {
      field.querySelectorAll('.galaxy.on').forEach(o => o.classList.remove('on'));
      return b.classList.add('on');
    }
    openProject(b);
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeProject(); });
})();
