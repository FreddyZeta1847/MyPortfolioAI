/*
 * build-scene-styles.cjs — writes scene-styles.css, the styles of the animated scenes on project.html.
 *
 * The scenes come from the old site's mockup (../projects). This reads its compiled CSS, drops the base
 * layer (body colours, headings) so only utilities and scene rules are left, swaps the old teal/rust
 * palette for the new navy/ember one, and writes one static file that project.html links. No fetch at
 * run time, so the page also works when it is opened straight from disk.
 *
 * Run it again only if ../projects/styles.css or scenes.css change:  node build-scene-styles.cjs
 * shortcut: string swap on compiled CSS, mockup only; the real build re-themes the scene components directly.
 */
const fs = require('fs'), path = require('path');
const here = file => path.join(__dirname, file);

const SWAP = [
  ['47 168 159', '226 118 58'], ['31 139 132', '199 95 44'], ['94 186 181', '242 163 95'], ['21 115 111', '160 70 30'], ['10 67 66', '90 40 18'],
  ['240 249 248', '254 244 234'], ['217 239 240', '252 228 205'],
  ['217 117 70', '111 132 189'], ['232 152 117', '159 179 230'], ['200 92 46', '79 102 170'], ['168 61 30', '47 76 146'], ['138 47 23', '30 55 120'],
  ['107 30 15', '18 36 90'], ['244 184 160', '190 205 240'], ['248 212 197', '215 225 248'], ['254 246 243', '240 244 252'],
  ['8 8 15', '5 10 28'], ['18 18 29', '10 18 46'], ['30 30 46', '20 32 70'], ['58 58 82', '48 62 105'], ['85 85 110', '80 92 130'],
  ['117 117 140', '120 130 165'], ['157 157 175', '165 172 200'], ['201 201 217', '205 210 228'], ['217 215 230', '220 224 236'], ['244 244 248', '240 242 248'],
  ['#2fa89f', '#e2763a'], ['#12121d', '#0a122e'], ['#08080f', '#050a1c'], ['#3a3a52', '#303e69'], ['#d9d7e6', '#dce0ec'],
  ['47, 168, 159', '226, 118, 58'],
];

const css = ['../projects/styles.css', '../projects/scenes.css'].map(f => fs.readFileSync(here(f), 'utf8')).join('\n');
const noBase = css.replace(/\/\*! tailwindcss[\s\S]*?(?=\.container|\.sr-only|\.pointer-events-none)/, '');
const out = '/* scene-styles.css — made by build-scene-styles.cjs from the old site\'s scene styles. Do not edit by hand. */\n'
  + SWAP.reduce((s, [a, b]) => s.split(a).join(b), noBase);
if (out.length < 10000) throw new Error('the scene styles came out almost empty: check ../projects/styles.css');
fs.writeFileSync(here('scene-styles.css'), out);
console.log('scene-styles.css written,', out.length, 'bytes');
