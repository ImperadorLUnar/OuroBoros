#!/usr/bin/env node
// Static test-suite for the library (no deps). Exit code 1 on any failure.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import crypto from 'node:crypto'; import { execFileSync } from 'node:child_process';
import { hexToOklch, contrast, luminance } from './color.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rj = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
let pass = 0, fail = 0; const failures = [];
const ok = (cond, msg) => { if (cond) pass++; else { fail++; failures.push(msg); } };
const approx = (a, b, t) => Math.abs(a - b) <= t;

// 0. build is reproducible
const hash = p => crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, p))).digest('hex');
const before = ['registry.json', 'design-tokens/tokens.css', 'catalog/data.js'].map(hash);
execFileSync('node', [path.join(ROOT, 'tools/build.mjs')], { stdio: 'pipe' });
const after = ['registry.json', 'design-tokens/tokens.css', 'catalog/data.js'].map(hash);
ok(before.every((h, i) => h === after[i]), 'build is not idempotent / generated files were stale');

// 1. palettes
const volkan = rj('colors/volkan-clean-palette.json'), ark = rj('colors/arklink-palette.json');
const HEX = /^[0-9A-F]{6}$/;
for (const pal of [volkan, ark]) for (const r of pal.ramps) {
  ok(r.hex.length === 10, `${pal.id}/${r.token}: needs 10 steps, has ${r.hex.length}`);
  ok(r.hex.every(h => HEX.test(h)), `${pal.id}/${r.token}: invalid hex`);
  const L = r.hex.map(h => hexToOklch(h).L);
  ok(L.every((v, i) => i === 0 || v < L[i - 1]), `${pal.id}/${r.token}: lightness not strictly decreasing (transcription error?) ${L.map(x => x.toFixed(2))}`);
}
// printed OKLCH + printed contrast-on-white (values read from the images)
const printedWhite = { paper: 1.1, stone: 1.5, slate: 5.0, graphite: 16.7, indigo: 6.5, sky: 3.3, coral: 3.4, amber: 2.2, sage: 3.8, crimson: 5.3 };
for (const r of volkan.ramps) {
  const base = r.hex[volkan.steps.indexOf(r.base)]; const o = hexToOklch(base); const [pl, pc, ph] = r.oklch_printed.replace('%', '').split(' ').map(Number);
  ok(approx(o.L * 100, pl, 0.35), `${r.token}: OKLCH L ${ (o.L*100).toFixed(1)} vs printed ${pl}`);
  ok(approx(o.C, pc, 0.004), `${r.token}: OKLCH C ${o.C.toFixed(3)} vs printed ${pc}`);
  const dh = Math.abs(o.H - ph); ok(Math.min(dh, 360 - dh) <= 2.5, `${r.token}: OKLCH H ${Math.round(o.H)} vs printed ${ph}`);
  ok(approx(contrast(base, 'FFFFFF'), printedWhite[r.token], 0.12), `${r.token}: contrast vs white ${contrast(base, 'FFFFFF').toFixed(2)} vs printed ${printedWhite[r.token]}`);
}
for (const n of ark.named) { const r = ark.ramps.find(x => x.token === n.ramp); ok(r.hex[ark.steps.indexOf(n.step)] === n.hex, `arklink ${n.name}: named hex ${n.hex} != ramp step ${n.step}`); }

// 2. semantic role contrast (WCAG)
const sem = rj('design-tokens/semantic.json'); const tok = rj('design-tokens/tokens.json');
const val = (theme, k) => tok.semantic[theme][k].$value.slice(1);
for (const theme of ['light', 'dark']) {
  const need = [['ink', 'bg', 7], ['ink', 'surface', 7], ['ink-muted', 'bg', 4.5], ['accent-ink', 'accent', 4.5], ['accent', 'bg', 3], ['danger', 'bg', 3], ['success', 'bg', 3], ['warning', 'bg', 3], ['info', 'bg', 3]];
  for (const [fg, bg, min] of need) { const c = contrast(val(theme, fg), val(theme, bg)); ok(c >= min, `${theme}: ${fg} on ${bg} = ${c.toFixed(2)} < ${min}`); }
}

// 3. registry integrity
const reg = rj('registry.json'); const ids = new Set(reg.resources.map(r => r.id));
ok(ids.size === reg.resources.length, 'duplicate registry ids');
const REQ = ['id', 'name', 'type', 'category', 'description', 'tags', 'files', 'dependencies', 'license', 'status', 'origin', 'verification'];
for (const r of reg.resources) {
  for (const k of REQ) ok(r[k] !== undefined, `${r.id}: missing ${k}`);
  for (const f of r.files || []) ok(fs.existsSync(path.join(ROOT, f)), `${r.id}: file missing ${f}`);
  for (const d of r.dependencies || []) ok(ids.has(d), `${r.id}: unknown dependency ${d}`);
  if (r.free_alternative) ok(ids.has(r.free_alternative), `${r.id}: unknown free_alternative`);
  if (r.type === 'font' && r.license.commercial_use === false) ok(r.status === 'reference-only', `${r.id}: proprietary font must be reference-only`);
  if (r.origin === 'third-party-reference') ok(!(r.files || []).length, `${r.id}: third-party resource must not be vendored (files must be empty)`);
  if (r.type === 'animation') { ok(r.reduced_motion === true, `${r.id}: reduced_motion flag`); const css = fs.readFileSync(path.join(ROOT, r.files.find(f => f.endsWith('.css'))), 'utf8'); ok(/prefers-reduced-motion/.test(css), `${r.id}: css lacks prefers-reduced-motion`); ok(!/\bTransitions\.dev\b.*copyright/i.test(css), `${r.id}: suspicious copied header`); }
}
// 4. every post has resources in registry
for (const p of rj('sources/publications.json').publications) { ok(p.accessed === true, `${p.id} not accessed`); for (const id of p.resources) ok(ids.has(id), `${p.id}: resource ${id} not in registry`); }

// 5. alternatives + Style Dictionary output consistency
for (const r of reg.resources) for (const a of r.alternative_to || []) ok(ids.has(a), `${r.id}: alternative_to ${a} not in registry`);
const sdCss = path.join(ROOT, 'design-tokens/dist/sd/tokens.css');
if (fs.existsSync(sdCss)) {
  const vars = Object.fromEntries([...fs.readFileSync(sdCss, 'utf8').matchAll(/--([\w-]+):\s*([^;]+);/g)].map(m => [m[1], m[2].trim().toLowerCase()]));
  let n = 0; for (const [pal, ramps] of Object.entries(tok.color)) for (const [r, steps] of Object.entries(ramps)) for (const [st, v] of Object.entries(steps)) { n++; ok(vars[`color-${pal}-${r}-${st}`] === v.$value.toLowerCase(), `style-dictionary css != tokens.json for ${pal}.${r}.${st}`); }
  ok(n === 140, `expected 140 color tokens, found ${n}`);
  for (const th of ['light', 'dark']) { const t = fs.readFileSync(path.join(ROOT, `design-tokens/dist/sd/semantic-${th}.css`), 'utf8'); for (const [k, v] of Object.entries(tok.semantic[th])) ok(new RegExp(`--semantic-${th}-${k}:\\s*${v.$value.toLowerCase()};`).test(t), `style-dictionary semantic ${th}.${k} mismatch`); }
}
// 6. third-party entries must record license + pricing + verification; paid tiers must not claim pricing 'free'
for (const r of reg.resources.filter(x => x.origin === 'third-party-reference')) { ok(r.license && r.license.class, `${r.id}: license.class missing`); ok(r.pricing, `${r.id}: pricing missing`); ok(r.verification, `${r.id}: verification missing`); if (r.license.class === 'free+paid') ok(r.pricing !== 'free', `${r.id}: free+paid license but pricing 'free'`); }
// 7. catalog loads exactly the fonts declared in design-tokens/fonts.css (no drift)
{ const u = /url\("([^"]+)"\)/.exec(fs.readFileSync(path.join(ROOT, 'design-tokens/fonts.css'), 'utf8'))[1]; const html = fs.readFileSync(path.join(ROOT, 'catalog/index.html'), 'utf8'); ok(html.includes(u.replace(/&/g, '&amp;')), 'catalog/index.html font URL differs from design-tokens/fonts.css'); }

console.log(`tests: ${pass} passed, ${fail} failed`); failures.forEach(f => console.log(' ✗', f)); process.exit(fail ? 1 : 0);
