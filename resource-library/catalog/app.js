(() => {
'use strict';
const L = window.LIBRARY, R = L.registry.resources;
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (v !== undefined && v !== null && v !== false) n.setAttribute(k, v === true ? '' : v); } kids.flat().forEach(c => c != null && n.append(c.nodeType ? c : document.createTextNode(c))); return n; };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('rl.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('rl.' + k, JSON.stringify(v)); } catch {} } };
let favs = new Set(store.get('favs', [])); let theme = store.get('theme', matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
const state = { q: '', facets: { type: new Set(), license: new Set(), cost: new Set(), pricing: new Set(), status: new Set(), tag: new Set() }, favOnly: false };
document.documentElement.dataset.theme = theme;

const toast = (m) => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast._h); toast._h = setTimeout(() => t.classList.remove('on'), 1600); };
const copy = async (txt, msg = 'Copied') => { try { await navigator.clipboard.writeText(txt); } catch { const ta = el('textarea', { style: 'position:fixed;opacity:0' }); ta.value = txt; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); } toast(msg); };
const download = (name, text, mime) => { const a = el('a', { href: URL.createObjectURL(new Blob([text], { type: mime })), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };

/* ---- facets ---- */
const FACETS = [
  ['type', 'Type', r => r.type], ['license', 'License', r => r.license?.class || 'unspecified'], ['cost', 'Performance cost', r => r.cost_class || '—'],
  ['pricing', 'Pricing', r => r.pricing || '—'], ['status', 'Status', r => r.status]
];
const TAGS = (() => { const c = {}; R.forEach(r => (r.tags || []).forEach(t => c[t] = (c[t] || 0) + 1)); return Object.entries(c).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 18).map(([t]) => t); })();
const haystack = r => [r.id, r.name, r.type, r.category, r.description, (r.tags || []).join(' '), r.author, r.source?.brand].join(' ').toLowerCase();
const H = new Map(R.map(r => [r.id, haystack(r)]));
function match(r, skip) {
  if (state.favOnly && !favs.has(r.id)) return false;
  for (const w of state.q.toLowerCase().split(/\s+/).filter(Boolean)) if (!H.get(r.id).includes(w)) return false;
  for (const [k, , get] of FACETS) if (k !== skip && state.facets[k].size && !state.facets[k].has(get(r))) return false;
  if (skip !== 'tag' && state.facets.tag.size && ![...state.facets.tag].every(t => (r.tags || []).includes(t))) return false;
  return true;
}
function renderFilters() {
  const root = $('#filters'); root.replaceChildren();
  const group = (key, title, values, getter) => {
    const g = el('div', { class: 'fgroup' }, el('h3', { text: title }));
    values.forEach(v => { const n = R.filter(r => match(r, key) && (key === 'tag' ? (r.tags || []).includes(v) : getter(r) === v)).length; const id = `f-${key}-${v}`;
      const cb = el('input', { type: 'checkbox', id, checked: state.facets[key].has(v) || undefined, onchange: e => { e.target.checked ? state.facets[key].add(v) : state.facets[key].delete(v); update(); } });
      g.append(el('label', { for: id }, cb, el('span', { text: v }), el('span', { class: 'n', text: n }))); });
    root.append(g);
  };
  FACETS.forEach(([k, t, get]) => group(k, t, [...new Set(R.map(get))].sort(), get));
  group('tag', 'Technology / tags', TAGS);
}

/* ---- cards ---- */
const loadedFonts = new Set();
function loadFont(f) { if (!f || f.provider !== 'google-fonts' || loadedFonts.has(f.family)) return; loadedFonts.add(f.family); const w = (f.weights || [400]).filter(x => [400, 700].includes(x)); document.head.append(el('link', { rel: 'stylesheet', href: `https://fonts.googleapis.com/css2?family=${f.family.replace(/ /g, '+')}${w.length > 1 ? ':wght@' + w.join(';') : ''}&display=swap` })); }
const fontOf = r => L.fonts.find(f => f.id === r.id);
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { loadFont(fontOf({ id: e.target.dataset.fid })); io.unobserve(e.target); } }), { rootMargin: '200px' }) : null;
const badgeKind = r => r.status === 'ready' ? 'ok' : r.status === 'reference-only' ? 'bad' : 'warn';
function card(r) {
  const art = el('article', { class: 'card', 'data-id': r.id });
  const main = el('button', { class: 'card__main', type: 'button', onclick: () => openDrawer(r.id) });
  const fav = el('button', { class: 'fav', type: 'button', 'aria-pressed': favs.has(r.id), 'aria-label': `Favorite ${r.name}`, text: favs.has(r.id) ? '★' : '☆', onclick: () => toggleFav(r.id) });
  main.append(el('span', { class: 'card__type', text: r.type }), el('h3', { text: r.name }));
  if (r.type === 'color-ramp') { const p = L.palettes.volkan[r.id.split('.').pop()]; main.append(el('span', { class: 'card__sw', 'aria-hidden': 'true' }, p.steps.map(s => el('i', { style: `background:${s.hex}` })))); }
  else if (r.type === 'color-palette') { const p = L.palettes[r.id.split('.')[1] === 'volkan-clean' ? 'volkan' : 'arklink']; const pick = Object.values(p).map(x => x.steps[Math.min(5, x.steps.length - 1)]); main.append(el('span', { class: 'card__sw', 'aria-hidden': 'true' }, pick.map(s => el('i', { style: `background:${s.hex}` })))); }
  else if (r.type === 'font') { const f = fontOf(r); const s = el('span', { class: 'card__font', 'aria-hidden': 'true', style: `font-family:"${f.family}",${f.generic}`, text: f.free ? 'Aa Typeface' : '— not downloadable —', 'data-fid': f.id }); if (f.free) io ? io.observe(s) : loadFont(f); main.append(s); }
  main.append(el('span', { class: 'card__desc', text: r.description }), el('span', { class: 'badges' }, el('span', { class: 'badge', 'data-k': badgeKind(r), text: r.status }), r.license?.spdx ? el('span', { class: 'badge', text: String(r.license.spdx).slice(0, 22) }) : null, r.cost_class ? el('span', { class: 'badge', text: r.cost_class }) : null, (r.pricing && !/^free$/.test(r.pricing)) ? el('span', { class: 'badge', 'data-k': /paid|proprietary/.test(r.pricing) ? 'bad' : 'warn', text: r.pricing.slice(0, 18) }) : null));
  art.append(main, fav); return art;
}
function renderGrid() { const list = R.filter(r => match(r)); const g = $('#grid'); g.replaceChildren(...list.map(card)); $('#empty').hidden = !!list.length; $('#count').textContent = `${list.length} of ${R.length}`; return list; }
function update() { renderGrid(); renderFilters(); $('#favCount').textContent = favs.size; }
function toggleFav(id) { favs.has(id) ? favs.delete(id) : favs.add(id); store.set('favs', [...favs]); update(); if (current === id) openDrawer(id, true); }

/* ---- drawer ---- */
let current = null, lastFocus = null;
const safeScript = s => s.replace(/<\/script/gi, '<\\/script');
function srcdoc(css, html, js, extra = '') {
  return `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><html data-theme="${document.documentElement.dataset.theme}"><style>${L.tokensCss}</style><style>body{margin:0;min-height:100vh;display:grid;place-items:center;padding:16px;background:var(--surface);color:var(--ink);font:15px/1.4 var(--font-body,system-ui)}.demo-btn{font:inherit;color:inherit;background:var(--surface-2);border:1px solid var(--border);border-radius:999px;padding:8px 16px;cursor:pointer}.demo-input{font:inherit;color:inherit;background:var(--surface-2);border:1px solid var(--border);border-radius:10px;padding:8px 12px;border-width:1px}.demo-card{padding:24px;border-radius:16px;background:var(--surface-2);box-shadow:0 8px 24px rgb(0 0 0/.12);width:240px}</style><style>${css}</style><body>${html}<script>${safeScript(js)}<\/script>${extra}`;
}
const field = (k, v) => v ? [el('dt', { text: k }), el('dd', {}, v)] : [];
const lnk = (u, t) => u ? el('a', { class: 'link', href: u, target: '_blank', rel: 'noopener noreferrer', text: t || u }) : null;
function codeBlock(title, code) { const pre = el('pre', { class: 'code', tabindex: '0' }); pre.textContent = code; return el('div', { class: 'sec' }, el('div', { class: 'row' }, el('h3', { text: title }), el('button', { class: 'chip', type: 'button', text: 'Copy', onclick: () => copy(code, title + ' copied') })), pre); }
function ramps(r) {
  const key = r.type === 'color-ramp' ? [r.id.split('.').pop()] : null; const wrap = el('div', { class: 'ramps' });
  const palette = r.id === 'palette.arklink' ? L.palettes.arklink : L.palettes.volkan; const src = r.id === 'palette.arklink' ? 'arklink' : 'volkan';
  Object.entries(palette).filter(([k]) => !key || key.includes(k)).forEach(([k, p]) => { const c = el('div'); wrap.append(c); import_ramp(c, { name: p.name, role: p.role, steps: p.steps.map(s => s.step), hex: p.steps.map(s => s.hex.slice(1)), base: p.base }); });
  const info = (r.type === 'color-ramp' || r.type === 'color-palette') ? el('details', {}, el('summary', { text: 'Show HEX · RGB · HSL · OKLCH (computed)' }), el('pre', { class: 'code', tabindex: '0', text: Object.entries(palette).filter(([k]) => !key || key.includes(k)).map(([k, p]) => `${p.name}\n` + p.steps.map(s => `  ${String(s.step).padEnd(4)} ${s.hex}  rgb(${s.rgb})  hsl(${s.hsl})  oklch(${s.oklch})`).join('\n')).join('\n\n') })) : null;
  const cp = el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', text: 'Copy as CSS variables', onclick: () => copy(Object.entries(palette).filter(([k]) => !key || key.includes(k)).map(([k, p]) => p.steps.map(s => `--${src === 'volkan' ? 'v' : 'ark'}-${k}-${s.step}: ${s.hex};`).join('\n')).join('\n'), 'CSS variables copied') }));
  return el('div', { class: 'sec' }, el('h3', { text: 'Colors (click a step to copy HEX)' }), wrap, cp, info);
}
function import_ramp(container, ramp) {
  const lum = h => { const c = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  container.className = 'ramp'; container.append(el('div', { class: 'ramp__head' }, el('span', { class: 'ramp__name', text: ramp.name }), el('span', { class: 'ramp__role', text: ramp.role || '' })));
  const g = el('div', { class: 'ramp__steps' }); ramp.hex.forEach((h, i) => { const b = el('button', { class: 'ramp__step', type: 'button', 'aria-label': `${ramp.name} ${ramp.steps[i]}, copy #${h}`, 'data-base': ramp.steps[i] === ramp.base || undefined, style: `background:#${h};color:${lum(h) > .35 ? '#1f1e1c' : '#fff'}`, onclick: () => copy('#' + h, '#' + h + ' copied') }, el('span', { text: ramp.steps[i] }), el('span', { text: '#' + h })); g.append(b); }); container.append(g);
}
function fontTester(f) {
  loadFont(f); const out = el('div', { class: 'tester__out', style: `font-family:"${f.family}",${f.generic};--sz:48px`, text: 'A clean product starts with clean type.' });
  const ta = el('textarea', { 'aria-label': 'Sample text', oninput: e => out.textContent = e.target.value || ' ' }); ta.value = out.textContent;
  const size = el('input', { type: 'range', min: 12, max: 120, value: 48, 'aria-label': 'Font size', oninput: e => { out.style.setProperty('--sz', e.target.value + 'px'); sv.textContent = e.target.value + 'px'; } }); const sv = el('span', { class: 'mono', text: '48px' });
  const ws = (f.weights && f.weights.length) ? f.weights : [400]; const wsel = el('select', { 'aria-label': 'Weight', onchange: e => out.style.fontWeight = e.target.value }, ws.map(w => el('option', { value: w, text: w, selected: w === 400 || undefined })));
  const ital = el('label', {}, el('input', { type: 'checkbox', onchange: e => out.style.fontStyle = e.target.checked ? 'italic' : 'normal' }), ' italic');
  const div = el('div', { class: 'tester preview' }, ta, el('div', { class: 'row' }, size, sv, wsel, ital), out);
  if (!f.free) { div.prepend(el('p', { class: 'muted', text: `Not downloadable/licensed here - preview shows fallback. Free alternative: ${(L.fonts.find(x => x.id === f.free_alternative) || {}).name || '—'}` })); out.style.fontFamily = f.free_alternative ? `"${(L.fonts.find(x => x.id === f.free_alternative) || {}).family}",${f.generic}` : f.generic; const a = L.fonts.find(x => x.id === f.free_alternative); loadFont(a); }
  return el('div', { class: 'sec' }, el('h3', { text: 'Font tester' }), div);
}
function previewBlock(r) {
  const d = L.recipes[r.id]; const c = L.components[r.id]; if (!d && !c) return null;
  const frame = el('iframe', { title: `${r.name} live demo`, sandbox: 'allow-scripts', loading: 'lazy' });
  const run = () => { if (d) frame.srcdoc = srcdoc(d.css, d.html, d.js); else { const js = c.js.replace(/export function/g, 'function'); const init = r.id === 'ui.color-ramp-card' ? `renderRamp(document.getElementById('demo-ramp'),${JSON.stringify({ name: 'Indigo', role: 'primary', steps: L.palettes.volkan.indigo.steps.map(s => s.step), hex: L.palettes.volkan.indigo.steps.map(s => s.hex.slice(1)), base: 600 })});` : `renderSpecimen(document.getElementById('demo-spec'),${JSON.stringify(L.fonts.find(f => f.id === 'font.inter'))});`; frame.srcdoc = srcdoc(c.css, c.html, js + '\n' + init, '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&display=swap">'); } };
  run(); const src = d || c;
  const tabs = ['CSS', 'JS', 'HTML'].filter(t => src[t.toLowerCase()]); const pre = el('pre', { class: 'code', tabindex: '0' }); let cur = tabs[0]; const show = t => { cur = t; pre.textContent = src[t.toLowerCase()]; $$('.tabs button', box).forEach(b => b.setAttribute('aria-selected', b.textContent === t)); };
  const box = el('div', { class: 'sec' }, el('div', { class: 'row' }, el('h3', { text: 'Live demo' }), el('button', { class: 'chip', type: 'button', text: '↻ Replay', onclick: run })), el('div', { class: 'preview' }, frame),
    el('div', { class: 'row', style: 'margin-top:10px' }, el('div', { class: 'tabs', role: 'tablist' }, tabs.map(t => el('button', { role: 'tab', type: 'button', text: t, onclick: () => show(t) }))), el('button', { class: 'chip', type: 'button', text: 'Copy', onclick: () => copy(src[cur.toLowerCase()], cur + ' copied') })), pre);
  show(tabs[0]); return box;
}
function openDrawer(id, keep) {
  const r = R.find(x => x.id === id); if (!r) return; current = id; if (!keep) lastFocus = document.activeElement;
  $('#dTitle').textContent = r.name; const body = $('#dBody'); body.replaceChildren();
  body.append(el('div', { class: 'row' }, el('button', { class: 'btn', 'aria-pressed': favs.has(id), type: 'button', text: favs.has(id) ? '★ Favorited' : '☆ Favorite', onclick: () => toggleFav(id) }), el('button', { class: 'btn', type: 'button', text: 'Copy ID', onclick: () => copy(r.id, 'ID copied') }), el('button', { class: 'btn', type: 'button', text: 'Copy JSON', onclick: () => copy(JSON.stringify(r, null, 2), 'JSON copied') })), el('p', { text: r.description }));
  if (r.type.startsWith('color')) body.append(ramps(r));
  if (r.type === 'font') body.append(fontTester(fontOf(r)));
  const pv = previewBlock(r); if (pv) body.append(pv);
  const lic = r.license || {}; const s = r.source || {};
  body.append(el('div', { class: 'sec' }, el('h3', { text: 'Details' }), el('dl', { class: 'kv' },
    field('ID', el('code', { text: r.id })), field('Origin', r.origin), field('Verification', r.verification), field('Status', r.status),
    field('Author', r.author), field('Source post', lnk(s.post)), field('Site', lnk(s.site)), field('Repository', lnk(s.repo)), field('Docs', lnk(s.docs)), field('Inspired by', s.inspired_by),
    field('License', [lic.spdx, lic.class && ` (${lic.class})`].filter(Boolean).join('')), field('Commercial use', lic.commercial_use === null || lic.commercial_use === undefined ? 'unknown' : lic.commercial_use ? 'yes' : 'no'), field('License notes', lic.notes),
    field('Pricing', r.pricing), field('Performance', r.cost_class && `${r.cost_class}${r.reduced_motion ? ' · honors prefers-reduced-motion' : ''}`), field('Mobile', r.mobile_ok === null ? 'unknown' : r.mobile_ok ? 'yes' : 'no'),
    field('Free alternative', r.free_alternative && el('button', { class: 'chip', type: 'button', text: r.free_alternative, onclick: () => openDrawer(r.free_alternative) })),
    field('Dependencies', r.dependencies?.length ? el('span', { class: 'row' }, r.dependencies.map(d => el('button', { class: 'chip', type: 'button', text: d, onclick: () => openDrawer(d) }))) : 'none'),
    field('Files', r.files?.length ? r.files.join(', ') : 'none (reference only)'), field('Tags', (r.tags || []).join(', ')), field('Applications', (r.applications || []).join(' · ')))));
  if (r.install) body.append(codeBlock('Install', r.install)); if (r.usage) body.append(codeBlock('Usage', r.usage)); if (r.notes) body.append(el('p', { class: 'muted', text: r.notes }));
  const dr = $('#drawer'); dr.setAttribute('aria-hidden', 'false'); $('#scrim').hidden = false; $('#dBody').scrollTop = 0; $('#dClose').focus(); history.replaceState(null, '', '#' + id);
}
function closeDrawer() { $('#drawer').setAttribute('aria-hidden', 'true'); $('#scrim').hidden = true; $('#dBody').replaceChildren(); current = null; history.replaceState(null, '', location.pathname + location.search); lastFocus?.focus?.(); }
$('#dClose').onclick = closeDrawer; $('#scrim').onclick = closeDrawer;
document.addEventListener('keydown', e => { if (e.key === 'Escape' && current) closeDrawer(); if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $('#q').focus(); } if (current && e.key === 'Tab') { const f = $$('button,a,input,select,textarea,summary,[tabindex="0"]', $('#drawer')).filter(x => !x.disabled && x.offsetParent !== null); if (!f.length) return; const first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } } });

/* ---- toolbar ---- */
let qT; $('#q').addEventListener('input', e => { clearTimeout(qT); qT = setTimeout(() => { state.q = e.target.value; update(); }, 120); });
$('#favOnly').onclick = e => { state.favOnly = !state.favOnly; e.currentTarget.setAttribute('aria-pressed', state.favOnly); update(); };
$('#theme').onclick = () => { theme = theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = theme; store.set('theme', theme); };
$('#reset').onclick = () => { state.q = ''; $('#q').value = ''; Object.values(state.facets).forEach(s => s.clear()); state.favOnly = false; $('#favOnly').setAttribute('aria-pressed', 'false'); update(); };
const csvCell = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
$$('[data-export]').forEach(b => b.onclick = () => { const list = R.filter(r => match(r)); const t = b.dataset.export;
  if (t === 'json') download('registry-filtered.json', JSON.stringify({ ...L.registry, resources: list, total: list.length }, null, 2), 'application/json');
  else if (t === 'csv') download('registry-filtered.csv', ['id,name,type,category,license,commercial_use,cost_class,status,tags'].concat(list.map(r => [r.id, r.name, r.type, r.category, r.license?.spdx, r.license?.commercial_use, r.cost_class, r.status, (r.tags || []).join('|')].map(csvCell).join(','))).join('\n'), 'text/csv');
  else if (t === 'css') download('tokens.css', L.tokensCss, 'text/css');
  else if (t === 'tokens') download('tokens.json', JSON.stringify(L.palettes, null, 2), 'application/json');
  else download('favorites.json', JSON.stringify(R.filter(r => favs.has(r.id)), null, 2), 'application/json');
  b.closest('details').open = false; toast('Export started'); });
const sOut = () => { const u = $('#sUrl').value.trim(); $('#sOut').textContent = JSON.stringify({ url: u || 'https://…', platform: $('#sPlat').value, notes: $('#sNote').value, added: new Date().toISOString().slice(0, 10), status: 'pending' }); };
$('#addSrc').onclick = () => { sOut(); $('#srcDialog').showModal(); }; ['sUrl', 'sPlat', 'sNote'].forEach(i => $('#' + i).addEventListener('input', sOut)); $('#sCopy').onclick = () => copy($('#sOut').textContent, 'JSON line copied');

update(); const h = decodeURIComponent(location.hash.slice(1)); if (h && R.some(r => r.id === h)) openDrawer(h);
window.__catalog = { count: () => R.length, open: openDrawer };
})();
