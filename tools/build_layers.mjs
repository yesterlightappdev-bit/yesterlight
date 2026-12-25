// Builds src/data/layers.json, which says how each drawing comes apart for "living" pictures and for the fall.
//
//   node tools/build_layers.mjs
//
// Run it after any drawing changes, or a trail or event starts to use another one. It needs esbuild and Playwright, which
// aren't in package.json: `npm i --no-save esbuild playwright` (a Chromium must be there too).
//
// The drawings are lists of shapes, back to front. Each shape is measured in a browser and given a depth: the sky, wide
// ground, or an object. Objects that touch share one depth, so they never slide apart. Runs of neighbours with the same depth
// become a layer. The file holds only numbers, [depth, movement, wide (1: ground, 2: an object that runs off the side), x, y, width, height, how many shapes], and the app cuts
// the drawing up by them (src/lib/layers.ts).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const { build } = require('esbuild');
const { chromium } = require('playwright');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MOST = 6; // layers a phone should hold for one picture, not counting the sky

// What each helper in src/lib/draw.ts does in life.
const MOVES = {
  stars: 'twinkle', glow: 'glow', germ: 'glow', clouds: 'drift', smoke: 'rise', waves: 'wave', flames: 'flicker', bolt: 'flash',
  flower: 'sway', palm: 'sway', ship: 'rock', boat: 'rock', steamship: 'rock', warship: 'rock',
  note: 'float', bits: 'float', dove: 'float', balloon: 'float', parachute: 'float', fish: 'float', biplane: 'float', jet: 'float', satellite: 'float', rocket: 'float',
  sun: '', moon: '', planet: '', globe: '', record: '', reel: '', wheel: '',
};
const tag = {
  name: 'tag',
  setup(b) {
    b.onLoad({ filter: /lib[\\/](draw|scenes)\.ts$/ }, (a) => {
      let s = fs.readFileSync(a.path, 'utf8');
      if (a.path.endsWith('draw.ts')) {
        for (const m of Object.keys(MOVES)) {
          if (!s.includes(`export const ${m} = `)) throw new Error(`draw.ts has no ${m}`);
          s = s.replace(`export const ${m} = `, `const _${m} = `) + `\nexport const ${m} = ((...a: any[]) => '<g data-m="${m}">' + (_${m} as any)(...a) + '</g>') as unknown as typeof _${m};`;
        }
      } else s = s.replace('const stars = (', 'const _stars = (').replace('export const SCENES', "const stars: typeof _stars = (...a) => '<g data-m=\"stars\">' + _stars(...a) + '</g>';\nexport const SCENES");
      return { contents: s, loader: 'ts' };
    });
  },
};
const load = async (plugins) => {
  const outfile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'layers-')), 'scenes.mjs');
  await build({ entryPoints: [path.join(root, 'src/lib/scenes.ts')], bundle: true, format: 'esm', platform: 'node', outfile, plugins, logLevel: 'error' });
  return import(pathToFileURL(outfile));
};
const { SCENES } = await load([tag]);
const { SCENES: PLAIN } = await load([]);

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent('<svg id="s" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 844" width="390" height="844"></svg>');
const measured = await page.evaluate((list) => {
  const svg = document.getElementById('s');
  const near = (a, b) => a.x < b.x + b.w - 2 && b.x < a.x + a.w - 2 && a.y < b.y + b.h - 2 && b.y < a.y + a.h - 2;
  const out = {};
  for (const [key, art, plain] of list) {
    // The tags wrap some shapes in a group, so the counts are taken from the drawing as the app has it.
    svg.innerHTML = plain;
    const count = [...svg.children].filter((n) => n.getBBox && n.tagName !== 'defs').length;
    svg.innerHTML = art;
    const items = [];
    for (const n of [...svg.children]) {
      if (n.tagName === 'defs' || !n.getBBox) continue; // gradients and clips go with every layer
      const q = n.getBBox(), z = svg.getCTM().inverse().multiply(n.getCTM());
      const pts = [[q.x, q.y], [q.x + q.width, q.y], [q.x, q.y + q.height], [q.x + q.width, q.y + q.height]].map(([x, y]) => [z.a * x + z.c * y + z.e, z.b * x + z.d * y + z.f]);
      const sw = Number(n.getAttribute('stroke-width') || 0) / 2 + 1;
      const x = Math.min(...pts.map((k) => k[0])) - sw, y = Math.min(...pts.map((k) => k[1])) - sw;
      const it = { x, y, w: Math.max(...pts.map((k) => k[0])) + sw - x, h: Math.max(...pts.map((k) => k[1])) + sw - y, m: n.dataset.m, line: n.getAttribute('fill') === 'none' && n.tagName !== 'g', op: Number(n.getAttribute('opacity') || 1), tag: n.tagName, n: n.dataset.m ? n.children.length : 1 };
      if (!it.m && it.tag === 'circle' && it.op < 0.3 && it.w > 170) it.m = 'glow'; // a small light belongs to the thing it lies on
      items.push(it);
    }
    if (items.reduce((sum, it) => sum + it.n, 0) !== count) throw new Error(`${key}: ${items.length} shapes don't add up to ${count}`);
    const objects = [];
    for (const it of items) {
      it.wide = 0;
      if (it.m === 'stars') it.d = 3;
      else if (it.m === 'glow' && it.w > 170) it.d = -4;
      else if (it.w >= 360 && !it.line) it.d = it.y < 200 && it.h > 330 ? 3 : it.y < 350 ? 6 : it.y < 440 ? 9 : it.y < 505 ? 13 : 17;
      else objects.push(it);
    }
    const parent = new Map(objects.map((o) => [o, o]));
    const top = (o) => { while (parent.get(o) !== o) o = parent.get(o); return o; };
    objects.forEach((a, i) => objects.slice(i + 1).forEach((c) => { if (near(a, c)) parent.set(top(a), top(c)); }));
    const groups = new Map();
    for (const o of objects) groups.set(top(o), [...(groups.get(top(o)) ?? []), o]);
    for (const g of groups.values()) {
      const low = Math.min(560, Math.max(...g.map((o) => o.y + o.h)));
      const area = (Math.max(...g.map((o) => o.x + o.w)) - Math.min(...g.map((o) => o.x))) * (low - Math.min(...g.map((o) => o.y)));
      let d = Math.round((8 + Math.max(0, low - 260) / 300 * 11 + Math.min(4, area / 20000)) / 2) * 2;
      // Something standing on the ground keeps close to it, so it never seems to slide.
      const under = items.filter((it) => it.d > 4 && it.w >= 360 && it.y <= low + 4).pop();
      if (under) d = Math.max(under.d, Math.min(d, under.d + 5));
      if (g.length === 1 && ['clouds', 'sun', 'moon', 'planet'].includes(g[0].m)) d = g[0].m === 'clouds' ? 7 : 4;
      // Something that runs off the side is stretched a little, and moves no further than that covers, or its cut end would show.
      const spare = Math.min(...g.filter((o) => o.m !== 'bits').flatMap((o) => [-o.x, o.x + o.w - 390]).filter((v) => v >= -2));
      const wide = spare < d ? 2 : 0;
      if (wide) d = Math.min(d, Math.floor(spare) + 14);
      // A part only moves by itself when nothing else is joined to it.
      if (g.length > 1 && !g.every((o) => o.m === g[0].m)) g.forEach((o) => { if (!['flames', 'smoke', 'bolt'].includes(o.m)) o.m = undefined; });
      g.forEach((o) => { o.d = d; o.wide = wide; });
    }
    out[key] = items;
  }
  return out;
}, Object.keys(SCENES).map((k) => [k, SCENES[k].art, PLAIN[k].art]));
await browser.close();

const join = (a, b) => {
  const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
  const lead = a.w * a.h >= b.w * b.h ? a : b;
  return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y, d: lead.d, wide: lead.wide, m: a.m === b.m ? a.m : '', n: a.n + b.n };
};
const layers = {};
let most = 0, total = 0;
for (const [key, items] of Object.entries(measured)) {
  let list = [];
  for (const it of items) {
    const next = { ...it, m: MOVES[it.m] ?? '' };
    const last = list.at(-1);
    const alone = next.m && !['twinkle', 'glow', 'wave'].includes(next.m);
    if (last && last.d === next.d && last.m === next.m && last.wide === next.wide && !alone) list[list.length - 1] = join(last, next);
    else list.push(next);
  }
  // Too many for a phone: join the two neighbours that differ least, movers last.
  while (list.length > MOST) {
    let best = 1, cost = Infinity;
    for (let i = 1; i < list.length; i++) {
      const a = list[i - 1], b = list[i];
      const c = Math.abs(a.d - b.d) + (a.m !== b.m ? 5 : 0) + (a.d < 0 !== b.d < 0 ? 6 : 0) + (a.wide !== b.wide ? 4 : 0);
      if (c < cost) [best, cost] = [i, c];
    }
    list.splice(best - 1, 2, join(list[best - 1], list[best]));
  }
  // Cropped to what can be seen, so a phone holds as little as possible.
  layers[key] = list.map((L) => {
    const x = Math.max(-45, Math.floor(L.x)), y = Math.max(-45, Math.floor(L.y));
    const w = Math.min(435, Math.ceil(L.x + L.w)) - x, h = Math.min(740, Math.ceil(L.y + L.h)) - y;
    return [L.d, L.m, L.wide === 2 ? 2 : L.x <= 2 && L.x + L.w >= 388 ? 1 : 0, x, y, Math.max(0, w), Math.max(0, h), L.n];
  });
  most = Math.max(most, layers[key].length); total += layers[key].length;
}
const out = path.join(root, 'src/data/layers.json');
fs.writeFileSync(out, `{\n${Object.entries(layers).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}\n}\n`);
console.log(`${Object.keys(layers).length} drawings, ${(total / Object.keys(layers).length).toFixed(1)} layers each, ${most} at most, ${Math.round(fs.statSync(out).size / 1024)} KB`);
