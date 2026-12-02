#!/usr/bin/env node
// Browser smoke/interaction tests for the catalog and every live demo (Chromium via Playwright, file:// - no server).
// Usage: node tools/browser-test.cjs [--shots <dir>]
const path = require('path'); const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'); const URL = 'file://' + path.join(ROOT, 'catalog/index.html');
const shots = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
let pass = 0, fail = 0; const bad = [];
const ok = (c, m) => { if (c) pass++; else { fail++; bad.push(m); } };
(async () => {
  const browser = await chromium.launch(); 
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }); const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(m.text())) errors.push(m.text()); });
  await page.goto(URL); await page.waitForSelector('.card');
  const total = await page.evaluate(() => window.__catalog.count());
  ok(await page.locator('.card').count() === total, 'all registry entries render as cards');
  // search + filters
  await page.fill('#q', 'tabs'); await page.waitForTimeout(250); const n1 = await page.locator('.card').count(); ok(n1 >= 1 && n1 < total, 'search narrows results (' + n1 + ')');
  await page.fill('#q', ''); await page.waitForTimeout(250);
  const nFonts = await page.evaluate(() => window.__catalog.list().filter(r => r.type === 'font').length); await page.check('#f-type-font'); ok(await page.locator('.card').count() === nFonts, `type filter = ${nFonts} fonts`);
  await page.check('#f-license-proprietary').catch(() => {}); await page.uncheck('#f-type-font'); await page.click('#reset'); ok(await page.locator('.card').count() === total, 'reset restores all');
  await page.check('#f-cost-light'); ok(await page.locator('.card').count() > 0, 'performance filter works'); await page.click('#reset');
  // favorites persisted
  await page.locator('.card .fav').first().click(); ok(await page.locator('#favCount').innerText() === '1', 'favorite counted');
  await page.click('#favOnly'); ok(await page.locator('.card').count() === 1, 'favorites-only shows 1'); await page.click('#favOnly');
  await page.reload(); await page.waitForSelector('.card'); ok(await page.locator('#favCount').innerText() === '1', 'favorite persists after reload');
  // theme
  await page.click('#theme'); const th = await page.getAttribute('html', 'data-theme'); ok(th === 'dark' || th === 'light', 'theme toggles'); await page.click('#theme');
  if (shots) await page.screenshot({ path: path.join(shots, 'catalog-light.png') });
  // every drawer opens
  const ids = await page.evaluate(() => window.__catalog.list().map(r => r.id)); let opened = 0;
  for (const id of ids) { await page.evaluate(i => window.__catalog.open(i), id); const t = await page.locator('#dTitle').innerText(); if (t.length) opened++; }
  ok(opened === ids.length, `all ${ids.length} detail drawers open (${opened})`);
  // animation demos: open each, get frame, interact
  const frameOf = async id => { await page.evaluate(i => window.__catalog.open(i), id); const h = await page.locator('#dBody iframe').elementHandle(); const f = await h.contentFrame(); await f.waitForSelector('body'); await page.waitForTimeout(150); return f; };
  let f;
  f = await frameOf('anim.tabs-sliding'); await f.locator('[role=tab]').nth(2).click(); await page.waitForTimeout(350); ok(+(await f.locator('.m-tabs__ink').evaluate(e => parseFloat(e.style.getPropertyValue('--x')))) > 0 && await f.locator('[role=tab]').nth(2).getAttribute('aria-selected') === 'true', 'tabs: indicator moves + aria-selected');
  f = await frameOf('anim.toast'); await f.click('#showToast'); await page.waitForTimeout(450); ok(await f.locator('.m-toast').evaluate(e => getComputedStyle(e).opacity) === '1', 'toast becomes visible');
  f = await frameOf('anim.dropdown-origin'); await f.click('.m-menu button'); await page.waitForTimeout(350); ok(await f.locator('.m-menu__panel').evaluate(e => getComputedStyle(e).visibility) === 'visible', 'dropdown opens'); await f.locator('body').press('Escape'); await page.waitForTimeout(400); ok(await f.locator('.m-menu__panel').evaluate(e => getComputedStyle(e).visibility) === 'hidden', 'dropdown closes on Escape');
  f = await frameOf('anim.modal-scale'); await f.click('#openModal'); await page.waitForTimeout(400); ok(await f.locator('dialog').evaluate(e => e.open), 'modal opens (native dialog)'); await f.click('[data-close]'); await page.waitForTimeout(100); ok(!(await f.locator('dialog').evaluate(e => e.open)), 'modal closes');
  f = await frameOf('anim.toggle-switch'); await f.click('.m-toggle'); ok(await f.locator('.m-toggle').isChecked(), 'toggle checks');
  f = await frameOf('anim.accordion-height'); await f.click('.m-acc__head'); await page.waitForTimeout(450); ok(await f.locator('.m-acc__inner').evaluate(e => e.getBoundingClientRect().height) > 10 && await f.locator('.m-acc__head').getAttribute('aria-expanded') === 'true', 'accordion expands to content height');
  f = await frameOf('anim.skeleton-shimmer'); ok(await f.locator('.m-skel').first().evaluate(e => getComputedStyle(e, '::after').animationName) === 'm-shimmer', 'skeleton shimmer animates');
  f = await frameOf('anim.error-shake'); await f.fill('#emailIn', 'bad'); await f.click('#validate'); ok(await f.locator('#emailIn').getAttribute('aria-invalid') === 'true', 'error shake sets aria-invalid');
  f = await frameOf('anim.success-check'); await page.waitForTimeout(1000); ok(await f.locator('.m-check path').evaluate(e => parseFloat(getComputedStyle(e).strokeDashoffset)) < 1, 'success check draws to completion');
  f = await frameOf('anim.number-roll'); ok(await f.locator('.m-digit').count() === 4, 'number roll renders 4 digit spans for 1280'); await f.click('#rnd'); ok(await f.locator('.m-digit').count() >= 5, 'number roll randomize');
  f = await frameOf('anim.text-swap'); await f.click('#sw'); await page.waitForTimeout(500); ok(await f.locator('.m-swap').innerText() === 'Design better', 'text swap changes text');
  f = await frameOf('anim.card-tilt'); const box = await f.locator('.m-tilt').boundingBox(); /* boundingBox() of an element inside an iframe is already page-relative */ await page.mouse.move(box.x + 5, box.y + 5); await page.mouse.move(box.x + box.width * .9, box.y + box.height * .5, { steps: 5 }); ok(parseFloat(await f.locator('.m-tilt').evaluate(e => e.style.getPropertyValue('--ry'))) > 0, 'card tilt follows pointer');
  f = await frameOf('anim.bottom-sheet'); await f.click('#openSheet'); await page.waitForTimeout(500); ok(await f.locator('dialog').evaluate(e => e.open), 'bottom sheet opens'); { const g = await f.locator('.m-sheet__grab').boundingBox(); await page.mouse.move(g.x + g.width / 2, g.y + 3); await page.mouse.down(); await page.mouse.move(g.x + g.width / 2, g.y + 220, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(500); ok(!(await f.locator('dialog').evaluate(e => e.open)), 'bottom sheet closes when dragged down'); }
  f = await frameOf('anim.scroll-snap-carousel'); ok(await f.locator('.m-car__dot').count() === 4, 'carousel renders 4 dots'); await f.locator('.m-car__dot').nth(2).click(); await page.waitForTimeout(900); ok(await f.locator('.m-car__dot').nth(2).getAttribute('aria-current') === 'true', 'carousel dot click scrolls and syncs aria-current');
  f = await frameOf('fx.halftone'); await page.waitForTimeout(300); ok(await f.locator('#cv').evaluate(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const seen = new Set(); for (let i = 0; i < d.length; i += 4 * 97) seen.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]); return seen.size >= 2; }), 'halftone canvas draws dots (2+ colors)'); const dark1 = await f.locator('#cv').evaluate(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 2] < 120) n++; return n; }); await f.locator('#cell').fill('14'); await page.waitForTimeout(250); const dark2 = await f.locator('#cv').evaluate(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 2] < 120) n++; return n; }); ok(dark1 !== dark2 && dark1 > 100, 'halftone re-renders when dot size changes');
  f = await frameOf('fx.mesh-gradient'); await f.click('[data-mood=cool]'); ok(await f.locator('.m-mesh').evaluate(e => e.style.getPropertyValue('--m-a')) === '#2861ff', 'mesh gradient mood switch sets CSS variables'); await f.check('#still'); ok(await f.locator('.m-mesh').evaluate(e => getComputedStyle(e, '::before').animationName) === 'none', 'mesh gradient static mode stops animation');
  // new palettes
  await page.evaluate(() => window.__catalog.open('palette.abu-gradients')); ok(await page.locator('#dBody .ramp').count() === 10, 'abu gradients drawer shows 10 gradients');
  await page.evaluate(() => window.__catalog.open('palette.yassine-gradients')); ok(await page.locator('#dBody .ramp').count() === 11, 'yassine palette drawer shows 11 ramps');
  await page.evaluate(() => window.__catalog.open('palette.damini-font-color')); ok(await page.locator('#dBody .ramp').count() === 9, 'damini palette drawer shows 9 ramps');
  await page.evaluate(() => window.__catalog.open('color.yassine.coral-velvet')); ok((await page.locator('#dBody .ramp__step').nth(4).innerText()).includes('FF7B6B'), 'coral-velvet step 400 = FF7B6B');
  await page.evaluate(() => window.__catalog.open('gradient.abu.ember-glow')); ok((await page.locator('#dBody .ramp__step').first().innerText()).includes('1A0505'), 'ember-glow first stop = 1A0505');
  // ---- language switch (EN <-> PT)
  await page.keyboard.press('Escape'); await page.waitForTimeout(250);
  ok((await page.locator('#favOnly').innerText()).includes('Favorites'), 'starts in English');
  await page.click('[data-lang=pt]'); await page.waitForTimeout(200);
  ok(await page.getAttribute('html', 'lang') === 'pt-BR', 'html lang becomes pt-BR');
  ok((await page.locator('#favOnly').innerText()).includes('Favoritos'), 'toolbar translated (Favoritos)');
  ok((await page.getAttribute('#q', 'placeholder')).startsWith('Buscar'), 'search placeholder translated');
  ok((await page.locator('.fgroup h3').first().innerText()).toLowerCase() === 'tipo', 'filter group translated (Tipo)');
  ok((await page.locator('#count').innerText()).includes(' de '), 'counter translated ("N de M")');
  const firstPt = await page.locator('.card .card__desc').first().innerText(); ok(/Dez rampas|Rampa|paleta/i.test(firstPt), 'card description is in Portuguese: ' + firstPt.slice(0, 40));
  await page.evaluate(() => window.__catalog.open('tool.blender-mcp')); await page.waitForTimeout(150);
  ok((await page.locator('#dBody h3').filter({ hasText: 'Detalhes' }).count()) === 1, 'drawer "Detalhes" heading in PT');
  ok((await page.locator('#dBody').innerText()).includes('PYTHON ARBITRÁRIO'), 'security caveat translated in drawer');
  await page.evaluate(() => window.__catalog.open('lib.remotion')); ok((await page.locator('#dBody').innerText()).includes('licença de empresa'), 'remotion license note translated');
  await page.fill('#q', 'rampa coral'); await page.waitForTimeout(250); ok(await page.locator('.card').count() >= 2, 'search matches Portuguese text'); await page.fill('#q', ''); await page.waitForTimeout(200);
  await page.keyboard.press('Escape');
  await page.reload(); await page.waitForSelector('.card'); ok(await page.getAttribute('html', 'lang') === 'pt-BR', 'language persists after reload');
  const ptIds = await page.evaluate(() => window.__catalog.list().map(r => r.id)); let openedPt = 0; for (const id of ptIds) { await page.evaluate(i => window.__catalog.open(i), id); if ((await page.locator('#dBody .kv').count()) === 1) openedPt++; } ok(openedPt === ptIds.length, `all ${ptIds.length} drawers open in Portuguese (${openedPt})`);
  await page.keyboard.press('Escape'); await page.click('[data-lang=en]'); await page.waitForTimeout(200); ok((await page.locator('#favOnly').innerText()).includes('Favorites') && await page.getAttribute('html', 'lang') === 'en', 'switching back to English works');
  { const p2 = await ctx.newPage(); await p2.goto(URL + '?lang=pt'); await p2.waitForSelector('.card'); ok(await p2.getAttribute('html', 'lang') === 'pt-BR', '?lang=pt URL parameter forces Portuguese'); await p2.close(); }
  f = await frameOf('shader.fluid-gradient'); await page.waitForTimeout(600); ok(await f.evaluate(() => window.__shader.supported === true), 'WebGL shader is supported in Chromium');
  const px1 = await f.evaluate(() => window.__shader.sample()); ok(px1 && px1[3] === 255 && (px1[0] + px1[1] + px1[2]) > 60, 'shader renders non-black pixels: ' + px1);
  await f.click('[data-mood=cool]'); const px2 = await f.evaluate(() => window.__shader.sample()); ok(JSON.stringify(px1) !== JSON.stringify(px2), 'shader colors change with the mood buttons');
  const w1 = await f.locator('canvas').evaluate(c => c.width); await f.selectOption('#q', '0.3'); const w2 = await f.locator('canvas').evaluate(c => c.width); ok(w2 < w1, `low quality renders fewer pixels (${w1} -> ${w2})`);
  await f.check('#pp'); const tA = await f.evaluate(() => window.__shader.sample().join()); await page.waitForTimeout(300); const tB = await f.evaluate(() => window.__shader.sample().join()); ok(tA === tB, 'paused shader keeps the same frame');
  // new palettes / gradients
  await page.evaluate(() => window.__catalog.open('palette.scientific-colormaps')); ok(await page.locator('#dBody .ramp').count() === 10, 'colormaps drawer shows 10 gradients');
  await page.evaluate(() => window.__catalog.open('gradient.cm.viridis')); ok((await page.locator('#dBody .ramp__step').first().innerText()).includes('FDE725'), 'viridis first stop = FDE725');
  await page.evaluate(() => window.__catalog.open('palette.metal-gradients')); ok(await page.locator('#dBody .ramp').count() === 10, 'metal gradients drawer shows 10 gradients');
  await page.evaluate(() => window.__catalog.open('gradient.metal.stainless')); ok((await page.locator('#dBody .ramp__step').nth(3).innerText()).includes('3A4043'), 'stainless last stop = 3A4043');
  await page.evaluate(() => window.__catalog.open('palette.monablizuiux')); ok(await page.locator('#dBody .ramp').count() === 13, 'monablizuiux drawer shows 13 ramps');
  await page.evaluate(() => window.__catalog.open('color.monablizuiux.ocean')); ok((await page.locator('#dBody .ramp__step').nth(5).innerText()).includes('2563EB'), 'ocean 500 = 2563EB');
  await page.keyboard.press('Escape'); await page.waitForTimeout(250); await page.check('#f-type-shader'); ok(await page.locator('.card').count() === 1, 'type filter shader = 1'); await page.click('#reset');
  f = await frameOf('fx.glass-surface'); ok(/blur/.test(await f.locator('.m-glass').evaluate(e => getComputedStyle(e).backdropFilter || getComputedStyle(e).webkitBackdropFilter)), 'glass surface applies a backdrop blur');
  await f.check('#refract'); ok(await f.locator('.m-glass').evaluate(e => e.classList.contains('m-glass--refract')), 'glass refraction toggle adds the class'); await f.uncheck('#refract');
  { const gb = await f.locator('.m-glass').boundingBox(); await page.mouse.move(gb.x + 8, gb.y + 8); await page.mouse.move(gb.x + gb.width - 8, gb.y + gb.height - 8, { steps: 4 }); ok(parseFloat(await f.locator('.m-glass').evaluate(e => e.style.getPropertyValue('--m-mx'))) > 50, 'glass highlight follows the pointer'); }
  f = await frameOf('anim.squash-press'); await f.click('.m-squash'); await page.waitForTimeout(120); ok(await f.locator('.m-squash').evaluate(e => e.classList.contains('is-hit') && getComputedStyle(e).animationName === 'm-squash'), 'squash press plays on click'); await page.waitForTimeout(900); ok(!(await f.locator('.m-squash').evaluate(e => e.classList.contains('is-hit'))), 'squash press removes its class when finished');
  await page.evaluate(() => window.__catalog.open('app.garimpo')); await page.waitForTimeout(300); { const tx = await page.locator('#dBody').innerText(); ok(tx.includes('LGPD') && tx.includes('Baileys'), 'garimpo drawer shows the legal/ToS warning text'); }
  await page.evaluate(() => window.__catalog.open('ai-skill.onetake')); await page.waitForTimeout(250); ok((await page.locator('#dBody').innerText()).includes('PolyForm'), 'onetake drawer shows the PolyForm Noncommercial license');
  f = await frameOf('ui.color-ramp-card'); ok(await f.locator('.ramp__step').count() === 10, 'ramp component renders 10 steps');
  f = await frameOf('ui.font-specimen-card'); ok(await f.locator('.spec__name').innerText() === 'Inter', 'specimen component renders');
  // palette copy
  await page.evaluate(() => window.__catalog.open('color.volkan.indigo')); ok(await page.locator('#dBody .ramp__step').count() === 10, 'ramp detail shows 10 steps'); ok((await page.locator('#dBody .ramp__step').nth(6).innerText()).includes('3A4FD1'), 'indigo-600 = 3A4FD1 displayed');
  // font tester
  await page.evaluate(() => window.__catalog.open('font.inter')); await page.fill('#dBody textarea', 'Hello 123'); ok(await page.locator('.tester__out').innerText() === 'Hello 123', 'font tester updates text');
  // close
  await page.keyboard.press('Escape'); await page.waitForTimeout(300); ok(await page.locator('#drawer').getAttribute('aria-hidden') === 'true', 'drawer closes with Escape');
  // reduced motion
  const rm = await browser.newContext({ reducedMotion: 'reduce' }); const p2 = await rm.newPage(); await p2.goto(URL); await p2.evaluate(() => window.__catalog.open('anim.skeleton-shimmer')); const fr = await (await p2.locator('#dBody iframe').elementHandle()).contentFrame(); await p2.waitForTimeout(200);
  ok(await fr.locator('.m-skel').first().evaluate(e => getComputedStyle(e, '::after').animationName) === 'none', 'prefers-reduced-motion disables shimmer'); await rm.close();
  // mobile
  const mob = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }); const p3 = await mob.newPage(); await p3.goto(URL); await p3.waitForSelector('.card');
  ok(await p3.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'mobile 360px: no horizontal page scroll'); if (shots) await p3.screenshot({ path: path.join(shots, 'catalog-mobile.png') });
  await p3.evaluate(() => window.__catalog.open('palette.arklink')); await p3.waitForTimeout(400); ok(await p3.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'mobile drawer: no horizontal overflow'); if (shots) await p3.screenshot({ path: path.join(shots, 'drawer-mobile.png') }); await mob.close();
  if (shots) { await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; window.__catalog.open('anim.tabs-sliding'); }); await page.waitForTimeout(500); await page.screenshot({ path: path.join(shots, 'drawer-dark.png') }); }
  ok(errors.length === 0, 'no page errors: ' + errors.slice(0, 3).join(' | '));
  await browser.close(); console.log(`browser tests: ${pass} passed, ${fail} failed`); bad.forEach(b => console.log(' ✗', b)); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
