/*
 * project-extra.js — redesign mockup: the two projects that were not on the old site (fOS, Escape Room),
 * with their data, page content and animated scenes, plus the known release versions of the others.
 * Load after ../projects/shared.js and ../projects/extra.js (it pushes into PROJECTS, RICH and SCENES).
 * Copy drafted from each repo's README and file tree; scene classes are styled in project.html.
 */

PROJECTS.push(
  {
    id: 'fos',
    title: 'fOS',
    kind: 'Desktop and phone app',
    hook: 'My whole day in one place, on the PC and the iPhone.',
    problem: 'The things of every day lived in ten different apps that did not know about each other.',
    how: 'A Tauri desktop app and a phone web app share one small server on Azure. Claude reads and edits the data through an MCP server, and every change it makes can be undone.',
    methods: ['Claude proposes, delicate changes wait for a confirmation', 'One database on Azure Container Apps, backed up with Litestream, with an offline copy on the PC', 'Face ID sign-in with passkeys'],
    fact: ['10', 'areas in one app'],
    tags: ['TypeScript', 'Svelte', 'Tauri', 'SQLite', 'Azure', 'Claude Code'],
    status: 'Active',
    url: GH + 'fOS',
  },
  {
    id: 'escape',
    title: 'Escape Room',
    kind: 'Point-and-click game',
    hook: 'An escape room where the characters actually talk back.',
    problem: 'In classic adventure games every conversation is a fixed menu: you try lines until one works.',
    how: 'A Godot point-and-click game where you type to the characters. A small language model, run locally with Ollama, answers in character and steers you toward the clues.',
    methods: ['A local model (phi3:mini), no cloud and no keys', 'Written fallback lines when the model is not running', 'Popochiu for rooms, items and dialogue UI'],
    fact: ['3', 'rooms to escape from'],
    tags: ['Godot', 'GDScript', 'Ollama', 'LLM'],
    status: 'Prototype',
    url: GH + 'Escape-Room',
  },
);

Object.assign(RICH, {
  fos: {
    steps: [['Today', 'Clock, focus, deadlines, habits, the day’s tasks, weather, markets and news.'], ['Track', 'Tasks, habits and goals, a gym log, spending in cents with budgets, client work.'], ['Sync', 'Google Calendar and Mail; the phone app and the PC share one server.'], ['Ask Claude', 'Claude reads the data over MCP and proposes changes. Everything can be undone.']],
    facts: [['10', 'areas in one app'], ['2', 'devices, one database'], ['1', 'click to undo any change']],
    install: 'npm ci && npm run tauri dev',
  },
  escape: {
    steps: [['Explore', 'Point and click through the entrance hall, the living room and the study.'], ['Talk', 'Type to Marco and Mrs Whitmore; the local model answers in character.'], ['Collect', 'A photo, a pair of gloves and the front door key move the story on.'], ['Escape', 'Open the front door. Without Ollama, the characters fall back to written lines.']],
    facts: [['3', 'rooms'], ['2', 'characters you talk to'], ['0', 'cloud calls: the model runs locally']],
    install: 'ollama pull phi3:mini && ollama serve',
  },
});

// Release versions as the old site shows them (it reads the live number from each repo's manifest)
const VERSIONS = { blueprint: '3.6.0', sift: '1.1.0', azmod: '1.0.0', gameclaude: '1.0.0', fcc: '1.1.1', fos: '0.6.0' };

// Logos for the new tags (Simple Icons slugs)
Object.assign(LOGO, { Svelte: 'svelte', Tauri: 'tauri', Azure: 'microsoftazure', Godot: 'godotengine', GDScript: 'godotengine', Ollama: 'ollama' });

// Order of the orbit, used for "next project"
const ORDER = ['blueprint', 'jarvis', 'fos', 'sift', 'asl', 'azmod', 'calendar', 'escape', 'gameclaude', 'fcc'];

/* ---------- fOS: the Today page fills in, then Claude proposes a change ---------- */
SCENES.fos = function () {
  const tasks = ['Review the PR for az-mod', 'Gym: push day', 'Pay the electricity bill'];
  const habits = ['Read', 'Walk', 'Water', 'Sleep'];
  return `
  <div class="fx-scene fos">
    <div class="fos-side">${['Today', 'Calendar', 'Tasks', 'Habits', 'Gym', 'Spending', 'Work', 'Goals', 'News'].map((n, i) => `<span class="${i === 0 ? 'on' : ''}">${n}</span>`).join('')}</div>
    <div class="fos-main">
      <div class="fos-top"><b>Tuesday</b><span class="fos-clock">08:42</span></div>
      <div class="fos-grid">
        <div class="fos-card"><p class="fos-h">Tasks</p>${tasks.map((t, i) => `<p class="fos-task" style="--i:${i}"><i></i>${t}</p>`).join('')}</div>
        <div class="fos-card"><p class="fos-h">Habits</p><div class="fos-habits">${habits.map((h, i) => `<span style="--i:${i}"><i></i>${h}</span>`).join('')}</div>
          <p class="fos-h" style="margin-top:.7rem">Spending this month</p><div class="fos-bar"><i></i></div><p class="fos-small">€312 of €450</p></div>
      </div>
      <div class="fos-claude"><span class="fos-who">Claude</span><p>Move <b>Gym: push day</b> to 18:00, after your last meeting?</p><span class="fos-ok">Confirm</span></div>
      ${exampleNote()}
    </div>
  </div>`;
};

/* ---------- Escape Room: a typed question, the character answers, the key lights up ---------- */
SCENES.escape = function () {
  return `
  <div class="fx-scene esc">
    <div class="esc-room">
      <svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        <path d="M0 150 H400" stroke="rgba(246,239,228,.25)"/>
        <rect x="282" y="40" width="70" height="110" rx="2" fill="none" stroke="rgba(246,239,228,.45)"/>
        <circle cx="340" cy="98" r="2.5" class="esc-knob"/>
        <rect x="40" y="62" width="58" height="40" fill="none" stroke="rgba(246,239,228,.3)"/>
        <path d="M150 150 V112 H230 V150 M160 112 V96 H220 V112" fill="none" stroke="rgba(246,239,228,.3)"/>
        <circle cx="120" cy="30" r="9" fill="none" stroke="rgba(246,239,228,.3)"/><path d="M120 0 V21" stroke="rgba(246,239,228,.3)"/>
      </svg>
      <span class="esc-room-name">The study</span>
    </div>
    <div class="esc-talk">
      <p class="esc-you"><span>You</span><em>Where did you last see the key?</em></p>
      <p class="esc-npc"><span>Mrs Whitmore</span><em>Ask Marco about the photograph. He never forgets a face, or a pocket.</em></p>
    </div>
    <div class="esc-inv">${[['Photo', 1], ['Gloves', 1], ['Key', 0]].map(([n, has], i) => `<span class="${has ? 'has' : 'key'}" style="--i:${i}">${n}</span>`).join('')}</div>
    ${exampleNote()}
  </div>`;
};
