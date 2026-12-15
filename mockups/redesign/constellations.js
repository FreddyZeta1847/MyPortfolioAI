/*
 * constellations.js — the "Experience" section of the redesign mockup (tone-sample.html).
 *
 * Every job is a constellation. At rest it is only its stars, with company, role and dates written
 * underneath. Pointing at it (or focusing it, or scrolling to it on a touch screen) joins the stars one
 * line at a time and shows its figure in pale blue, drawn in thin line like an old star atlas, together
 * with what the job was, while the company's mark slides in beside its name. The four figures are
 * invented, one per job: a book, a key, a lighthouse, a compass.
 *
 * Loaded after the inline script of tone-sample.html; it needs nothing from it.
 */
(() => {
  // Each sky is drawn in a 240 x 200 box. stars: [x, y, size]; the first one is the main star.
  // sticks: pairs of star indexes, in the order they light up. fig: the pale-blue figure (wash = faint fill).
  // box: the part of that drawing to show, when the figure does not fill it. logo: the company's mark, as
  // [file in logos/, zoom, x, y] to frame just the symbol, or a monogram while the file is missing.
  const JOBS = [
    {
      co: 'PORINI', role: 'Full Stack Developer', when: 'Apr – May 2024', left: 3.5, top: 30, logo: ['PORINI.jpeg', 373, 16.2, 49.8],
      text: 'A CRUD web application on a SQL database of Zanichelli books.',
      skills: 'HTML · CSS · JavaScript · SQL · Power BI',
      stars: [[120, 66, 3], [36, 52, 2.2], [204, 52, 2.4], [28, 146, 2], [120, 160, 2.4], [212, 146, 1.8], [78, 102, 1.3], [164, 106, 1.3]],
      sticks: [[1, 0], [0, 2], [0, 4], [1, 3], [2, 5], [3, 4], [4, 5]],
      fig: `<path class="wash" d="M120 66C98 50 62 46 36 52L28 146C56 140 98 144 120 160C142 144 184 140 212 146L204 52C178 46 142 50 120 66Z"/>
        <path d="M120 66C98 50 62 46 36 52L28 146C56 140 98 144 120 160C142 144 184 140 212 146L204 52C178 46 142 50 120 66ZM120 66V160"/>
        <path d="M28 146L30 155C58 149 98 153 120 169C142 153 182 149 210 155L212 146"/>
        <path d="M47 68C66 62 92 64 108 76M46 82C66 76 92 78 108 90M45 96C66 90 92 92 108 104M44 110C66 104 92 106 108 118M43 124C60 119 76 119 90 123" opacity=".7"/>
        <path d="M132 76C148 64 174 62 193 68M132 90C148 78 174 76 194 82M132 104C148 92 174 90 195 96M132 118C148 106 174 104 196 110M132 132C146 122 160 119 174 120" opacity=".7"/>
        <path d="M124 162C127 172 121 180 127 190"/>`,
    },
    {
      co: 'expert.ai', role: 'AI Game Developer', when: 'Mar – Jun 2026', left: 25, top: 352, logo: ['expertAI.webp', 263, 50, 16.3],
      turn: 'rotate(-16 120 100)', box: '0 54 240 104',
      text: 'An escape-room videogame in Godot where local LLMs play the characters.',
      skills: 'LLMs · Ollama · Godot · Popochiu · Claude Code',
      stars: [[82, 100, 3], [52, 70, 2], [22, 100, 2.4], [52, 130, 1.8], [140, 100, 1.6], [184, 100, 2.2], [214, 100, 2.4], [184, 128, 1.6], [214, 122, 1.4]],
      sticks: [[2, 1], [1, 0], [0, 3], [3, 2], [0, 4], [4, 5], [5, 6], [5, 7], [6, 8]],
      fig: `<path class="wash" fill-rule="evenodd" d="M83 100A31 31 0 1 1 21 100A31 31 0 1 1 83 100ZM70 100A18 18 0 1 0 34 100A18 18 0 1 0 70 100Z"/>
        <circle cx="52" cy="100" r="31"/><circle cx="52" cy="100" r="18"/><circle cx="52" cy="100" r="24.5" stroke-dasharray="1 4" opacity=".7"/>
        <path d="M84 96H219M84 104H219M219 93V107M88 91V109M94 89V111M100 91V109"/>
        <path d="M178 104V131H190V118H196V131H204V112H208V125H220V104"/>`,
    },
    {
      co: 'Payglobe', role: 'Web Developer', when: 'Sep – Dec 2026', left: 54, top: 20, now: true, logo: 'P',
      text: 'Redesign, SEO and CMS work on the MoneyNet and Payglobe websites: making them easier to find.',
      skills: 'Web design · SEO · CMS · Team work',
      stars: [[120, 75, 3.2], [108, 88, 1.6], [132, 88, 1.6], [98, 182, 2.2], [142, 182, 2.2], [26, 30, 2], [214, 40, 2.2], [120, 40, 1.4]],
      sticks: [[0, 5], [0, 6], [0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]],
      fig: `<path class="wash" d="M112 75L22 22L30 58ZM128 75L218 30L214 66Z"/>
        <path d="M112 75L22 22M112 75L30 58M128 75L218 30M128 75L214 66" stroke-dasharray="2 4" opacity=".7"/>
        <path d="M98 182L108 88H132L142 182Z"/><path d="M105.5 112H134.5M104.4 122H135.6M102.5 140H137.5M101.4 150H138.6" opacity=".8"/>
        <path d="M115 182V169A5 5 0 0 1 125 169V182"/>
        <path d="M102 88H138V84H102ZM110 84V66H130V84M116.7 66V84M123.3 66V84M107 66H133L120 49ZM120 49V40"/>
        <path d="M58 190C72 178 88 187 98 182M142 182C152 187 168 178 186 190M36 196q8 -5 16 0t16 0t16 0M150 196q8 -5 16 0t16 0t16 0" opacity=".7"/>`,
    },
    {
      co: 'Freelance', role: 'Web Developer', when: 'Sep 2026 – now', left: 77, top: 280, now: true, logo: 'FS',
      text: 'Websites for private clients, friends and colleagues, from the first sketch to deployment.',
      skills: 'React · TypeScript · Tailwind CSS · Azure',
      stars: [[120, 34, 3.2], [96, 96, 1.8], [144, 96, 1.8], [70, 176, 2.4], [170, 176, 2.4], [120, 10, 1.4], [120, 184, 1.3]],
      sticks: [[5, 0], [0, 1], [0, 2], [1, 2], [1, 3], [2, 4]],
      fig: `<path class="wash" d="M120 44L70 176A150.5 150.5 0 0 0 170 176Z"/>
        <path d="M116 12H124V25H116ZM129 34A9 9 0 1 1 111 34A9 9 0 1 1 129 34ZM123 34A3 3 0 1 1 117 34A3 3 0 1 1 123 34Z"/>
        <path d="M113 41L70 176L120 45L170 176L127 41"/>
        <path d="M90 94H150M90 98H150M126 96A6 6 0 1 1 114 96A6 6 0 1 1 126 96ZM90.5 96A2.5 2.5 0 1 1 85.500 96A2.5 2.5 0 1 1 90.5 96ZM154.5 96A2.5 2.5 0 1 1 149.5 96A2.5 2.5 0 1 1 154.5 96Z"/>
        <path d="M70 176A150.5 150.5 0 0 0 170 176" stroke-dasharray="3 4"/>
        <path d="M70 180V188M95 185V191M120 187V194M145 185V191M170 180V188" opacity=".7"/>`,
    },
  ];

  const field = document.getElementById('constellations');

  function sky(job) {
    const star = ([x, y, r], i) => {
      const flare = i ? '' : `<path class="flare" d="M${x - 11} ${y}H${x + 11}M${x} ${y - 16}V${y + 16}"/>`;
      return `${flare}<circle class="halo" cx="${x}" cy="${y}" r="${(r * 3).toFixed(1)}"/><circle class="star${i ? '' : ' main'}${i % 3 === 1 ? ' tw' : ''}" style="--td:${(-i * .9).toFixed(1)}s" cx="${x}" cy="${y}" r="${(r * 1.2).toFixed(1)}"/>`;
    };
    const stick = ([a, b], i) => `<path class="stick" pathLength="1" style="--i:${i}" d="M${job.stars[a][0]} ${job.stars[a][1]}L${job.stars[b][0]} ${job.stars[b][1]}"/>`;
    return `<svg viewBox="${job.box || '0 0 240 200'}" aria-hidden="true"><g ${job.turn ? `transform="${job.turn}"` : ''}>
      <g class="fig">${job.fig}</g>${job.sticks.map(stick).join('')}${job.stars.map(star).join('')}</g></svg>`;
  }

  // The company's mark: a crop of its logo on a light tile, or a monogram
  const mark = logo => Array.isArray(logo)
    ? `<span class="logo" aria-hidden="true" style="background-image:url(logos/${logo[0]});background-size:${logo[1]}%;background-position:${logo[2]}% ${logo[3]}%"></span>`
    : `<span class="logo" aria-hidden="true"><b>${logo}</b></span>`;

  const blocks = JOBS.map(job => {
    const a = document.createElement('article');
    a.className = 'cons' + (job.now ? ' now' : ''); a.tabIndex = 0;
    a.style.cssText = `left:${job.left}%;top:${job.top}px`;
    a.innerHTML = `${sky(job)}<div class="cap"><div class="head">${mark(job.logo)}<div class="who"><h3>${job.co}</h3>
      <p class="role">${job.role}</p><span class="measure when">${job.when.toUpperCase()}</span></div></div>
      <div class="more"><div><p>${job.text}</p><span class="measure">${job.skills}</span></div></div></div>`;
    field.appendChild(a);
    return a;
  });

  // faint atlas scale along two edges
  ['14h', '13h', '12h', '11h'].forEach((t, i) => field.insertAdjacentHTML('beforeend', `<span class="measure tick" aria-hidden="true" style="left:calc(${(i + 1) * 20}% + 5px);top:4px">${t}</span>`));
  ['+40°', '+30°', '+20°'].forEach((t, i) => field.insertAdjacentHTML('beforeend', `<span class="measure tick" aria-hidden="true" style="left:5px;top:${(i + 1) * 200 + 4}px">${t}</span>`));

  if (matchMedia('(hover: none)').matches) {
    document.querySelector('#experience .lede').textContent = 'Four roles, four constellations. Each figure draws itself as you reach it.';
    // touch screens: each figure draws itself when its constellation reaches the middle of the screen
    const io = new IntersectionObserver(es => es.forEach(en => en.target.classList.toggle('lit', en.isIntersecting)), { rootMargin: '-30% 0px -30% 0px' });
    blocks.forEach(b => io.observe(b));
  } else {
    blocks.forEach(b => {
      const on = () => b.classList.add('lit'), off = () => { if (!b.matches(':hover, :focus')) b.classList.remove('lit'); };
      b.addEventListener('pointerenter', on); b.addEventListener('focus', on);
      b.addEventListener('pointerleave', off); b.addEventListener('blur', off);
    });
  }
})();
