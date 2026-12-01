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
  const total = await page.evaluate(() => window.LIBRARY.registry.resources.length);
  ok(await page.locator('.card').count() === total, 'all registry entries render as cards');
  // search + filters
  await page.fill('#q', 'tabs'); await page.waitForTimeout(250); const n1 = await page.locator('.card').count(); ok(n1 >= 1 && n1 < total, 'search narrows results (' + n1 + ')');
  await page.fill('#q', ''); await page.waitForTimeout(250);
  await page.check('#f-type-font'); ok(await page.locator('.card').count() === 20, 'type filter = 20 fonts');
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
  const ids = await page.evaluate(() => window.LIBRARY.registry.resources.map(r => r.id)); let opened = 0;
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
