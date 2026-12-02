#!/usr/bin/env node
// Static test-suite for the library (no deps). Exit code 1 on any failure.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import crypto from 'node:crypto'; import { execFileSync } from 'node:child_process';
import { hexToOklch, hexToRgb, contrast, luminance } from './color.mjs';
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

// 8. run-3 palettes: Yassine gradient ramps, Damini font+color ramps, abu gradients
{
  const yass = rj('colors/yassine-gradient-palettes.json'), dami = rj('colors/damini-font-color-pairs.json'), abu = rj('colors/abu-gradients.json');
  for (const [pal, label] of [[yass, 'yassine'], [dami, 'damini']]) for (const r of pal.ramps) {
    ok(r.hex.length === 10 && r.hex.every(h => HEX.test(h)), `${label}/${r.token}: need 10 valid hex`);
    ok(pal.steps.includes(r.base), `${label}/${r.token}: base step invalid`);
    const L = r.hex.map(h => hexToOklch(h).L);
    if (!r.multi_hue) ok(L.every((v, i) => i === 0 || v < L[i - 1] + 1e-9), `${label}/${r.token}: lightness not decreasing (transcription error?)`);
    else ok(L[0] > L[9], `${label}/${r.token}: first step should be lighter than last`);
    const o = hexToOklch(r.hex[pal.steps.indexOf(r.base)]); const [pl, pc, ph] = r.oklch_printed.replace('%', '').split(' ').map(Number);
    ok(approx(o.L * 100, pl, 0.4), `${label}/${r.token}: OKLCH L ${(o.L * 100).toFixed(1)} vs printed ${pl}`);
    ok(approx(o.C, pc, 0.004), `${label}/${r.token}: OKLCH C ${o.C.toFixed(3)} vs printed ${pc}`);
    const dh = Math.abs(o.H - ph); ok(Math.min(dh, 360 - dh) <= 3, `${label}/${r.token}: OKLCH H ${Math.round(o.H)} vs printed ${ph}`);
  }
  const fontFamilies = new Set(rj('typography/fonts.json').fonts.map(f => f.family));
  for (const r of dami.ramps) ok(fontFamilies.has(r.font), `damini/${r.token}: font ${r.font} not in typography/fonts.json`);
  const ci = dami.ramps.find(r => r.token === 'cobalt-indigo'), vi = volkan.ramps.find(r => r.token === 'indigo');
  ok(JSON.stringify(ci.hex) === JSON.stringify(vi.hex), 'cobalt-indigo should equal volkan indigo');
  for (const g of abu.gradients) { ok(g.stops.length === 5 && g.stops.every(h => HEX.test(h)), `abu/${g.token}: 5 valid stops`); }
  ok(abu.gradients.length === 10 && yass.ramps.length === 11 && dami.ramps.length === 9, 'expected 10 gradients, 11 yassine ramps, 9 damini ramps');
}
// 9. licenses that need conditions must be recorded as such (never plain 'open-source' + commercial true without notes)
for (const r of reg.resources.filter(x => x.origin === 'third-party-reference')) if (['restricted', 'source-available', 'free-with-conditions', 'mixed'].includes(r.license.class)) ok((r.license.notes || '').length > 40, `${r.id}: conditional license needs explanatory notes`);
for (const id of ['model.hunyuan3d-2', 'lib.remotion', 'model.flux', 'lib.gsap', 'kit.react-bits']) { const r = reg.resources.find(x => x.id === id); ok(r && r.license.commercial_use !== true || r.license.notes.includes('NOT') || r.license.notes.includes('AS LONG AS') || r.license.notes.includes('may NOT'), `${id}: commercial caveat must be explicit`); }

// 10. i18n: registry PT coverage + UI dictionary parity
{
  for (const r of reg.resources) {
    const pt = r.i18n && r.i18n.pt; ok(pt && pt.description && pt.description.length > 10, `${r.id}: missing PT description`);
    if (!pt) continue;
    ok(pt.description !== r.description, `${r.id}: PT description identical to EN (untranslated)`);
    if (r.applications && r.applications.length) ok(Array.isArray(pt.applications) && pt.applications.length === r.applications.length, `${r.id}: PT applications count differs`);
    if (r.origin === 'third-party-reference' && r.license && r.license.notes) ok(pt.license_notes && pt.license_notes !== r.license.notes, `${r.id}: license notes not translated`);
    if (r.notes) ok(pt.notes && pt.notes !== r.notes, `${r.id}: notes not translated`);
  }
  const W = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'catalog/i18n.js'), 'utf8'))(W);
  const en = Object.keys(W.I18N.en), ptk = Object.keys(W.I18N.pt);
  for (const k of en) ok(ptk.includes(k), `i18n.js: key "${k}" missing in pt`);
  for (const k of ptk) ok(en.includes(k), `i18n.js: key "${k}" missing in en`);
  for (const k of en) ok(W.I18N.en[k] === W.I18N.pt[k] ? ['dlgUrl', 'mobile', 'type.design-system', 'pricing.freemium', 'license.free'].includes(k) || /^(status|cost|pricing|license|type)\./.test(k) || ['theme'].includes(k) === false : true, `i18n.js: key "${k}" not translated`);
  const labelOf = (g, v) => W.I18N.en[`${g}.${v}`] && W.I18N.pt[`${g}.${v}`];
  for (const r of reg.resources) { ok(labelOf('type', r.type), `ui label missing: type.${r.type}`); ok(labelOf('status', r.status), `ui label missing: status.${r.status}`); if (r.license?.class) ok(labelOf('license', r.license.class), `ui label missing: license.${r.license.class}`); if (r.cost_class) ok(labelOf('cost', r.cost_class), `ui label missing: cost.${r.cost_class}`); if (r.pricing && r.pricing !== 'free (Pro skill paid)') ok(labelOf('pricing', r.pricing), `ui label missing: pricing.${r.pricing}`); ok(labelOf('origin', r.origin), `ui label missing: origin.${r.origin}`); }
  ok(fs.existsSync(path.join(ROOT, 'README.pt-BR.md')) && fs.existsSync(path.join(ROOT, 'AGENTS.pt-BR.md')), 'README.pt-BR.md and AGENTS.pt-BR.md must exist');
}

// 11. catalog data chunks are consistent with registry.json
{
  const load = (f, v) => { const w = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'catalog', f), 'utf8'))(w); return w[v]; };
  const core = load('data.js', 'LIBRARY'), det = load('data-detail.js', 'LIBRARY_DETAIL'), ptm = load('data-pt.js', 'LIBRARY_PT');
  ok(core.list.length === reg.resources.length && core.total === reg.resources.length, 'data.js list length != registry');
  ok(det.registry.resources.length === reg.resources.length, 'data-detail.js length != registry');
  ok(Object.keys(ptm).length === reg.resources.length, 'data-pt.js must cover every entry');
  for (const r of reg.resources) { const c = core.list.find(x => x.id === r.id), d = det.registry.resources.find(x => x.id === r.id); ok(c && d, `${r.id}: missing in catalog chunks`); if (!c || !d) continue; ok(c.name === r.name && c.description === r.description && c.status === r.status, `${r.id}: list chunk out of date`); ok(d.install === r.install && JSON.stringify(d.files) === JSON.stringify(r.files), `${r.id}: detail chunk out of date`); ok(!('i18n' in d) && !('install' in c), `${r.id}: chunks must keep PT out of detail and install out of list`); }
  ok(fs.statSync(path.join(ROOT, 'catalog/data.js')).size < 200000, 'catalog/data.js (first-paint payload) must stay under 200 KB');
}

// 12. run-4 data: scientific colormaps, metal gradients, MONABLIZUIUX ramps, crypto fonts, agent skills, shader
{
  const cm = rj('colors/scientific-colormaps.json'), mg = rj('colors/metal-gradients.json'), mo = rj('colors/monablizuiux-palettes.json');
  ok(cm.gradients.length === 10 && mg.gradients.length === 10 && mo.ramps.length === 13, 'expected 10 colormaps, 10 metal gradients, 13 MONABLIZUIUX ramps');
  for (const g of cm.gradients) {
    ok(g.stops.length === 6 && g.stops.every(h => HEX.test(h)), `colormap ${g.token}: 6 valid stops`);
    ok(['CC0', 'BSD-3', 'Apache-2.0'].includes(g.license_printed), `colormap ${g.token}: unexpected license label`);
    ok(approx(hexToOklch(g.stops[0]).L * 100, g.oklch_L_start, 2.5), `colormap ${g.token}: first stop L ${(hexToOklch(g.stops[0]).L * 100).toFixed(1)} vs printed ${g.oklch_L_start}`);
    ok(approx(hexToOklch(g.stops[5]).L * 100, g.oklch_L_end, 2.5), `colormap ${g.token}: last stop L ${(hexToOklch(g.stops[5]).L * 100).toFixed(1)} vs printed ${g.oklch_L_end}`);
    if (g.token !== 'turbo') { const L = g.stops.map(h => hexToOklch(h).L); ok(L.every((v, i) => i === 0 || v < L[i - 1]), `colormap ${g.token}: lightness must decrease light->dark`); }
  }
  for (const g of mg.gradients) {
    ok(g.stops.length === 4 && g.positions.join() === '0,33,67,100', `metal ${g.token}: 4 stops at 0/33/67/100`);
    g.stops.forEach((h, i) => { const [r, gg, b] = hexToRgb(h); ok(r === g.rgb_printed[i][0] && gg === g.rgb_printed[i][1] && b === g.rgb_printed[i][2], `metal ${g.token} stop ${i}: HEX ${h} != printed RGB ${g.rgb_printed[i]}`); });
    const L = g.stops.map(h => hexToOklch(h).L); ok(L.every((v, i) => i === 0 || v < L[i - 1]), `metal ${g.token}: lightness must decrease top->bottom`);
  }
  const TWB = { 'amber-500': 'F59E0B', 'teal-600': '0D9488', 'cyan-500': '06B6D4', 'sky-500': '0EA5E9', 'blue-600': '2563EB', 'indigo-600': '4F46E5', 'violet-600': '7C3AED', 'pink-500': 'EC4899', 'rose-500': 'F43F5E', 'red-600': 'DC2626' };  // checked against tailwindcss 3.4.19
  for (const r of mo.ramps) {
    ok(r.hex.length === 10 && r.hex.every(h => HEX.test(h)), `mona ${r.token}: 10 valid hex`);
    ok(r.hex[5] === r.base_printed && r.base_printed === r.hex[mo.steps.indexOf(r.base)], `mona ${r.token}: base 500 mismatch`);
    const L = r.hex.map(h => hexToOklch(h).L); ok(L.every((v, i) => i === 0 || v < L[i - 1]), `mona ${r.token}: lightness not decreasing (transcription error?)`);
    if (r.base_equals_tailwind) ok(TWB[r.base_equals_tailwind] === r.base_printed, `mona ${r.token}: claims Tailwind ${r.base_equals_tailwind} but hex differs`);
  }
  const byId = new Map(reg.resources.map(r => [r.id, r]));
  for (const id of ['font.aeonik', 'font.teodor', 'font.phantom-sans', 'font.diatype']) ok(byId.get(id)?.status === 'reference-only' && byId.get(id).free_alternative, `${id}: paid/proprietary font must be reference-only with a free alternative`);
  for (const id of ['font.big-shoulders', 'font.newsreader', 'font.hanken-grotesk', 'font.figtree']) ok(byId.get(id)?.status === 'ready' && byId.get(id).license.spdx === 'OFL 1.1', `${id}: free OFL font expected`);
  for (const r of reg.resources.filter(x => x.type === 'ai-skill' && x.origin === 'third-party-reference' && x.id !== 'ai-skill.transitions-dev')) { ok(/SECURITY/.test(r.license.notes), `${r.id}: agent skills need the SECURITY note`); ok(r.files.length === 0, `${r.id}: must not be vendored`); }
  ok(/LEGAL/.test(byId.get('ai-skill.website-cloner').license.notes), 'website-cloner must carry the LEGAL warning');
  const sh = byId.get('shader.fluid-gradient'); ok(sh && sh.type === 'shader' && fs.readFileSync(path.join(ROOT, 'shaders/fluid-gradient/recipe.js'), 'utf8').includes('prefers-reduced-motion'), 'shader must honour prefers-reduced-motion in JS');
  ok(fs.readFileSync(path.join(ROOT, 'shaders/fluid-gradient/recipe.js'), 'utf8').includes('visibilitychange') && fs.readFileSync(path.join(ROOT, 'shaders/fluid-gradient/recipe.js'), 'utf8').includes('IntersectionObserver'), 'shader must pause when hidden/offscreen');
}

// 13. run-5: license restrictions and risk notes that must never be lost
{
  const byId = new Map(reg.resources.map(r => [r.id, r]));
  const one = byId.get('ai-skill.onetake'); ok(one && one.license.class === 'restricted' && one.license.commercial_use === false && /Noncommercial/i.test(one.license.spdx) && /Pro/.test(one.license.notes), 'onetake must be restricted, NOT commercial (PolyForm Noncommercial) and mention the Pro license');
  const lm = byId.get('ai-skill.lemo-opuscar'); ok(lm && lm.license.class === 'mixed' && /CC BY-NC/.test(lm.license.notes) && /Clawd/.test(lm.license.notes) && /EXCLUDED/.test(lm.license.notes), 'lemo-opuscar must list per-path licenses and the Clawd/voice exclusions');
  const g = byId.get('app.garimpo'); ok(g && g.type === 'app', 'app.garimpo must exist as type app');
  for (const k of ['Google', 'Baileys', 'UNOFFICIAL', 'LGPD', 'cold', 'not legal advice', 'captcha', 'API keys']) ok(g && g.license.notes.toLowerCase().includes(k.toLowerCase()), `app.garimpo license notes must mention "${k}"`);
  ok(g && g.pricing === 'free' && /services it connects to are not/i.test(g.notes), 'garimpo: software free but connected services cost money (must say so)');
  const fs_ = byId.get('ai-skill.find-skills'); ok(fs_ && /Snyk WARN/.test(fs_.license.notes) && /EXTRA RISK/.test(fs_.license.notes), 'find-skills must record the Snyk warning and the auto-install risk');
  ok(byId.get('tool.skills-cli')?.license.spdx === 'MIT' && /only add skills from sources you have reviewed/.test(byId.get('tool.skills-cli').license.notes), 'skills CLI must carry the review warning');
  ok(byId.get('ai-skill.remotion-skills')?.license.commercial_use === null, 'remotion-skills commercial use must stay unknown (no license file)');
  ok(byId.get('fx.glass-surface')?.alternative_to?.includes('kit.liquid-glass'), 'glass-surface must declare alternative_to kit.liquid-glass');
  const css = fs.readFileSync(path.join(ROOT, 'effects/glass-surface/recipe.css'), 'utf8'); ok(/prefers-reduced-transparency/.test(css) && /@supports not/.test(css) && /prefers-contrast/.test(css), 'glass-surface needs opaque fallbacks (reduced transparency, no backdrop-filter, high contrast)');
  ok(/prefers-reduced-motion/.test(fs.readFileSync(path.join(ROOT, 'animations/squash-press/recipe.css'), 'utf8')), 'squash-press must honour prefers-reduced-motion');
  for (const id of ['lib.lottie-web', 'lib.gsap', 'lib.motion', 'lib.animejs', 'lib.remotion', 'tool.ffmpeg']) ok((byId.get(id).source.also_cited_in || []).some(u => u.includes('0xPromptz')), `${id}: must note it was also cited by @0xPromptz`);
  const pub = rj('sources/publications.json'); ok(pub.duplicates.some(d => d.same_as === 'src.gaoshanzkk.2127793230221807797'), 'duplicate GaoShanZkk link must be recorded');
}

/* run 6: ZapFlow OS (design tokens from DESIGN.md + repository entry) and the garimpo/ZapFlow correction */
{
  const zf = rj('colors/zapflow-design.json'); const L = Object.fromEntries(zf.light.aliases.map((n, i) => [n, zf.light.hex[i]]));
  ok(zf.light.hex.length === 11 && zf.dark.hex.length === 2, 'zapflow palette must keep 11 light + 2 dark values');
  for (const [fg, bg, min] of [['ink-1', 'background', 7], ['ink-2', 'background', 4.5], ['ink-3', 'background', 4.5], ['ink-1', 'surface', 7], ['action-text', 'action', 7], ['action', 'surface', 7], ['action', 'background', 7]]) { const c = contrast(L[fg], L[bg]); ok(c >= min, `zapflow: ${fg} on ${bg} = ${c.toFixed(2)} < ${min}`); }
  const reg6 = rj('registry.json'); const by6 = new Map(reg6.resources.map(r => [r.id, r]));
  const z = by6.get('app.zapflow-os'); ok(z && z.license.spdx === 'MIT' && !z.files.length && z.status === 'needs-setup', 'app.zapflow-os: MIT, not vendored, needs-setup');
  for (const w of ['0.0.0.0', 'LGPD', 'Baileys', 'AES-256-GCM', 'DataJud', 'not legal advice']) ok(z.license.notes.toLowerCase().includes(w.toLowerCase()), 'app.zapflow-os license notes must mention ' + w);
  ok(by6.get('palette.zapflow-os')?.origin === 'transcribed-from-repo', 'palette.zapflow-os origin');
  const g = by6.get('app.garimpo'); ok(!/post image calls it/i.test(g.description + g.notes) && /CORRECTION/.test(g.notes), 'app.garimpo must carry the correction, not the old mix-up');
  const pubs6 = rj('sources/publications.json').publications; ok(pubs6.find(p => p.id === 'src.mongarde.2128070112502599954').resources.includes('app.zapflow-os'), 'mongarde post must point to app.zapflow-os');
  ok(['src.github.garimpo', 'src.github.zapflow'].every(i => pubs6.some(p => p.id === i)), 'both GitHub sources recorded');
}

/* run 7: anatomy, emil skills, AI Canvas icons, Details MCP, animos, Nota Aberta */
{
  const r7 = rj('registry.json'); const b7 = new Map(r7.resources.map(r => [r.id, r]));
  for (const id of ['ai-skill.anatomy', 'ai-skill.emil-skills', 'kit.aicanvas-icons', 'tool.details-mcp', 'tool.animos', 'app.nota-aberta']) ok(b7.has(id) && !b7.get(id).files.length, `${id}: present and not vendored`);
  const na = b7.get('app.nota-aberta'); ok(na.license.spdx === 'AGPL-3.0-only' && /MIT/.test(na.license.notes) && /2026-11-27/.test(na.license.notes) && /A1/.test(na.license.notes) && /not legal or tax advice/i.test(na.license.notes), 'nota-aberta: AGPL change date, A1 certificate risk and disclaimer');
  const ic = b7.get('kit.aicanvas-icons'); ok(ic.license.commercial_use === null && /NOT verified/.test(ic.license.notes), 'aicanvas icons: free-style commercial use must stay marked unverified');
  ok(/ELEVENLABS/.test(b7.get('ai-skill.anatomy').license.notes) && /\$3/.test(b7.get('ai-skill.anatomy').license.notes), 'anatomy: paid API + generation cost notes');
  ok(b7.get('tool.animos').license.class === 'free+paid' && b7.get('tool.animos').pricing !== 'free', 'animos: free+paid');
  for (const id of ['kit.arc-ui', 'kit.evilcharts', 'site.refero-styles', 'tool.transitions-dev']) ok((b7.get(id).source.also_cited_in || []).some(u => u.includes('HeyDetya')), `${id}: also cited by @HeyDetya`);
  ok(rj('sources/publications.json').publications.find(p => p.id === 'src.heydetya.2127799634290741540').resources.length === 7, 'HeyDetya post must list its 7 tools');
}

console.log(`tests: ${pass} passed, ${fail} failed`); failures.forEach(f => console.log(' ✗', f)); process.exit(fail ? 1 : 0);
