(() => {
'use strict';
const L = window.LIBRARY; let R = L.list; const byId = new Map(R.map(r => [r.id, r]));
/* lazy chunks: detail (full entries + demo sources) and Portuguese texts */
const loaded = {}; const loadScript = src => loaded[src] || (loaded[src] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { delete loaded[src]; rej(new Error('failed to load ' + src)); }; document.head.append(s); }));
let D = null, PTX = null;
const ensureDetail = async () => { if (!D) { await loadScript('data-detail.js'); D = window.LIBRARY_DETAIL; D.byId = new Map(D.registry.resources.map(r => [r.id, r])); } return D; };
const ensurePt = async () => { if (!PTX) { await loadScript('data-pt.js'); PTX = window.LIBRARY_PT; } return PTX; };
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (v !== undefined && v !== null && v !== false) n.setAttribute(k, v === true ? '' : v); } kids.flat().forEach(c => c != null && n.append(c.nodeType ? c : document.createTextNode(c))); return n; };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('rl.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('rl.' + k, JSON.stringify(v)); } catch {} } };
let favs = new Set(store.get('favs', [])); let theme = store.get('theme', matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
const state = { q: '', facets: { type: new Set(), license: new Set(), cost: new Set(), pricing: new Set(), status: new Set(), tag: new Set() }, favOnly: false };
document.documentElement.dataset.theme = theme;
const I = window.I18N;
const urlLang = new URLSearchParams(location.search).get('lang');
let lang = (urlLang === 'pt' || urlLang === 'en') ? urlLang : store.get('lang', /^pt/i.test(navigator.language || '') ? 'pt' : 'en');
const tr = (k, vars) => { let v = (I[lang] && I[lang][k]) ?? I.en[k] ?? k; if (vars) for (const [a, b] of Object.entries(vars)) v = v.replace('{' + a + '}', b); return v; };
const lab = (group, v) => { const k = group + '.' + v; return (I[lang] && I[lang][k]) ?? I.en[k] ?? v; };
const txt = (r, f) => (lang === 'pt' && PTX && PTX[r.id] && PTX[r.id][f]) || (f === 'license_notes' ? (r.license && r.license.notes) : r[f]);
function applyStatic() {
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  $$('[data-i18n]').forEach(n => n.textContent = tr(n.dataset.i18n));
  $$('[data-i18n-ph]').forEach(n => n.placeholder = tr(n.dataset.i18nPh));
  $$('[data-i18n-title]').forEach(n => n.title = tr(n.dataset.i18nTitle));
  $$('[data-i18n-label]').forEach(n => n.setAttribute('aria-label', tr(n.dataset.i18nLabel)));
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  document.title = tr('title');
}

const toast = (m) => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast._h); toast._h = setTimeout(() => t.classList.remove('on'), 1600); };
const copy = async (txt, msg = tr('copied')) => { try { await navigator.clipboard.writeText(txt); } catch { const ta = el('textarea', { style: 'position:fixed;opacity:0' }); ta.value = txt; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); } toast(msg); };
const download = (name, text, mime) => { const a = el('a', { href: URL.createObjectURL(new Blob([text], { type: mime })), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };

/* ---- facets ---- */
const FACETS = [
  ['type', 'fType', r => r.type], ['license', 'fLicense', r => r.license?.class || 'unspecified'], ['cost', 'fCost', r => r.cost_class || '—'],
  ['pricing', 'fPricing', r => r.pricing || '—'], ['status', 'fStatus', r => r.status]
];
const TAGS = (() => { const c = {}; R.forEach(r => (r.tags || []).forEach(t => c[t] = (c[t] || 0) + 1)); return Object.entries(c).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 18).map(([t]) => t); })();
const haystack = r => [r.id, r.name, r.type, r.category, r.description, PTX?.[r.id]?.description, (r.tags || []).join(' '), r.author, r.source?.brand, ...(PTX?.[r.id]?.applications || []), ...(r.applications || [])].join(' ').toLowerCase();
let H = new Map(R.map(r => [r.id, haystack(r)]));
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
    const g = el('div', { class: 'fgroup' }, el('h3', { text: tr(title) }));
    values.forEach(v => { const n = R.filter(r => match(r, key) && (key === 'tag' ? (r.tags || []).includes(v) : getter(r) === v)).length; const id = `f-${key}-${v}`;
      const cb = el('input', { type: 'checkbox', id, checked: state.facets[key].has(v) || undefined, onchange: e => { e.target.checked ? state.facets[key].add(v) : state.facets[key].delete(v); update(); } });
      g.append(el('label', { for: id }, cb, el('span', { text: key === 'tag' ? v : lab(key, v) }), el('span', { class: 'n', text: n }))); });
    root.append(g);
  };
  FACETS.forEach(([k, t, get]) => group(k, t, [...new Set(R.map(get))].sort(), get));
  group('tag', 'fTags', TAGS);
}

/* ---- cards ---- */
const loadedFonts = new Set();
function loadFont(f) { if (!f || f.provider !== 'google-fonts' || loadedFonts.has(f.family)) return; loadedFonts.add(f.family); const w = (f.weights || [400]).filter(x => [400, 700].includes(x)); document.head.append(el('link', { rel: 'stylesheet', href: `https://fonts.googleapis.com/css2?family=${f.family.replace(/ /g, '+')}${w.length > 1 ? ':wght@' + w.join(';') : ''}&display=swap` })); }
const fontOf = r => L.fonts.find(f => f.id === r.id);
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { loadFont(fontOf({ id: e.target.dataset.fid })); io.unobserve(e.target); } }), { rootMargin: '200px' }) : null;
const PAL_SRC = { volkan: ['volkan', 'v'], yassine: ['yassine', 'yg'], damini: ['damini', 'dm'], monablizuiux: ['monablizuiux', 'mz'], zapflow: ['zapflow', 'zf'], arklink: ['arklink', 'ark'] };
const GRAD_SETS = { abu: ['gradients', 'grad'], cm: ['colormaps', 'cm'], metal: ['metal', 'metal'] };
function palOf(r) {   // -> { key, prefix, only? } for ramps | { gradients:true, set, prefix, only? } for gradients | null
  const m = /^color\.(volkan|yassine|damini|monablizuiux)\.(.+)$/.exec(r.id); if (m) return { key: m[1], prefix: PAL_SRC[m[1]][1], only: m[2] };
  const g = /^gradient\.(abu|cm|metal)\.(.+)$/.exec(r.id); if (g) return { gradients: true, set: GRAD_SETS[g[1]][0], prefix: GRAD_SETS[g[1]][1], only: g[2] };
  return { 'palette.volkan-clean': { key: 'volkan', prefix: 'v' }, 'palette.arklink': { key: 'arklink', prefix: 'ark' }, 'palette.yassine-gradients': { key: 'yassine', prefix: 'yg' }, 'palette.damini-font-color': { key: 'damini', prefix: 'dm' }, 'palette.zapflow-os': { key: 'zapflow', prefix: 'zf' }, 'palette.monablizuiux': { key: 'monablizuiux', prefix: 'mz' },
    'palette.abu-gradients': { gradients: true, set: 'gradients', prefix: 'grad' }, 'palette.scientific-colormaps': { gradients: true, set: 'colormaps', prefix: 'cm' }, 'palette.metal-gradients': { gradients: true, set: 'metal', prefix: 'metal' } }[r.id] || null;
}
const badgeKind = r => r.status === 'ready' ? 'ok' : r.status === 'reference-only' ? 'bad' : 'warn';
function card(r) {
  const art = el('article', { class: 'card', 'data-id': r.id });
  const main = el('button', { class: 'card__main', type: 'button', onclick: () => openDrawer(r.id) });
  const fav = el('button', { class: 'fav', type: 'button', 'aria-pressed': favs.has(r.id), 'aria-label': `${tr('favorite')}: ${r.name}`, text: favs.has(r.id) ? '★' : '☆', onclick: () => toggleFav(r.id) });
  main.append(el('span', { class: 'card__type', text: lab('type', r.type) }), el('h3', { text: r.name }));
  const po = (r.type.startsWith('color') || r.type === 'gradient') ? palOf(r) : null;
  if (po && po.gradients) { const gs = Object.entries(L.palettes[po.set]).filter(([k]) => !po.only || k === po.only); main.append(el('span', { class: 'card__sw', 'aria-hidden': 'true' }, gs.map(([, g]) => el('i', { style: `background:${g.css}` })))); }
  else if (po && po.only) { const p = L.palettes[po.key][po.only]; main.append(el('span', { class: 'card__sw', 'aria-hidden': 'true' }, p.steps.map(s => el('i', { style: `background:${s.hex}` })))); }
  else if (po) { const pick = Object.values(L.palettes[po.key]).map(x => x.steps[Math.min(5, x.steps.length - 1)]); main.append(el('span', { class: 'card__sw', 'aria-hidden': 'true' }, pick.map(s => el('i', { style: `background:${s.hex}` })))); }
  else if (r.type === 'font') { const f = fontOf(r); const s = el('span', { class: 'card__font', 'aria-hidden': 'true', style: `font-family:"${f.family}",${f.generic}`, text: f.free ? 'Aa Typeface' : tr('notDownloadable'), 'data-fid': f.id }); if (f.free) io ? io.observe(s) : loadFont(f); main.append(s); }
  main.append(el('span', { class: 'card__desc', text: txt(r, 'description') }), el('span', { class: 'badges' }, el('span', { class: 'badge', 'data-k': badgeKind(r), text: lab('status', r.status) }), r.license?.spdx ? el('span', { class: 'badge', text: (r.license.spdx === 'unspecified' || r.license.spdx === 'unknown') ? lab('license', r.license.spdx) : String(r.license.spdx).slice(0, 22) }) : null, r.cost_class ? el('span', { class: 'badge', text: lab('cost', r.cost_class) }) : null, (r.pricing && !/^free$/.test(r.pricing)) ? el('span', { class: 'badge', 'data-k': /paid|proprietary/.test(r.pricing) ? 'bad' : 'warn', text: lab('pricing', r.pricing).slice(0, 18) }) : null));
  art.append(main, fav); return art;
}
function renderGrid() { const list = R.filter(r => match(r)); const g = $('#grid'); g.replaceChildren(...list.map(card)); $('#empty').hidden = !!list.length; $('#count').textContent = tr('count', { n: list.length, total: R.length }); return list; }
function update() { renderGrid(); renderFilters(); $('#favCount').textContent = favs.size; }
function toggleFav(id) { favs.has(id) ? favs.delete(id) : favs.add(id); store.set('favs', [...favs]); update(); if (current === id) openDrawer(id, true); }

/* ---- drawer ---- */
let current = null, lastFocus = null;
const safeScript = s => s.replace(/<\/script/gi, '<\\/script');
function srcdoc(css, html, js, extra = '') {
  return `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><html data-theme="${document.documentElement.dataset.theme}"><style>${D.tokensCss}</style><style>body{margin:0;min-height:100vh;display:grid;place-items:center;padding:16px;background:var(--surface);color:var(--ink);font:15px/1.4 var(--font-body,system-ui)}.demo-btn{font:inherit;color:inherit;background:var(--surface-2);border:1px solid var(--border);border-radius:999px;padding:8px 16px;cursor:pointer}.demo-input{font:inherit;color:inherit;background:var(--surface-2);border:1px solid var(--border);border-radius:10px;padding:8px 12px;border-width:1px}.demo-card{padding:24px;border-radius:16px;background:var(--surface-2);box-shadow:0 8px 24px rgb(0 0 0/.12);width:240px}</style><style>${css}</style><body>${html}<script>${safeScript(js)}<\/script>${extra}`;
}
const field = (k, v) => v ? [el('dt', { text: k }), el('dd', {}, v)] : [];
const lnk = (u, t) => u ? el('a', { class: 'link', href: u, target: '_blank', rel: 'noopener noreferrer', text: t || u }) : null;
function codeBlock(title, code) { const pre = el('pre', { class: 'code', tabindex: '0' }); pre.textContent = code; return el('div', { class: 'sec' }, el('div', { class: 'row' }, el('h3', { text: title }), el('button', { class: 'chip', type: 'button', text: tr('copy'), onclick: () => copy(code, title + ' · ' + tr('copied')) })), pre); }
function ramps(r) {
  const po = palOf(r); if (!po) return null;
  const sec = el('div', { class: 'sec' });
  if (po.gradients) {
    const gs = Object.entries(L.palettes[po.set]).filter(([k]) => !po.only || k === po.only); const wrap = el('div', { class: 'ramps' });
    gs.forEach(([k, g]) => { const row = el('div', { class: 'ramp' }, el('div', { class: 'ramp__head' }, el('span', { class: 'ramp__name', text: g.name }), el('button', { class: 'chip', type: 'button', text: tr('copyCss'), onclick: () => copy(`background: ${g.css};`, tr('gradientCopied')) })), el('div', { style: `height:120px;background:${g.css}`, role: 'img', 'aria-label': `${g.name} gradient` }), el('div', { class: 'ramp__steps', style: `grid-template-columns:repeat(${g.stops.length},1fr)` }, g.stops.map(h => el('button', { class: 'ramp__step', type: 'button', style: `background:${h};color:${(parseInt(h.slice(1, 3), 16) * .3 + parseInt(h.slice(3, 5), 16) * .6 + parseInt(h.slice(5, 7), 16) * .1) > 140 ? '#1f1e1c' : '#fff'};min-height:48px`, 'aria-label': `${g.name} stop, copy ${h}`, onclick: () => copy(h, h + ' copied') }, el('span', { text: h }))))); wrap.append(row); });
    sec.append(el('h3', { text: tr('gradientsTitle') }), wrap, el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', text: tr('copyVars'), onclick: () => copy(gs.map(([k, g]) => `--${po.prefix}-${k}: ${g.css};`).join('\n'), tr('varsCopied')) })));
    return sec;
  }
  const palette = D.palettes[po.key]; const entries = Object.entries(palette).filter(([k]) => !po.only || k === po.only); const wrap = el('div', { class: 'ramps' });
  entries.forEach(([k, p]) => { const c = el('div'); wrap.append(c); import_ramp(c, { name: p.name + (p.font ? ' · ' + p.font : ''), role: p.role, steps: p.steps.map(s => s.step), hex: p.steps.map(s => s.hex.slice(1)), base: p.base, cols: p.cols }); });
  const info = el('details', {}, el('summary', { text: tr('showValues') }), el('pre', { class: 'code', tabindex: '0', text: entries.map(([k, p]) => `${p.name}\n` + p.steps.map(s => `  ${String(s.step).padEnd(4)} ${s.hex}  rgb(${s.rgb})  hsl(${s.hsl})  oklch(${s.oklch})`).join('\n')).join('\n\n') }));
  const cp = el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', text: tr('copyVars'), onclick: () => copy(entries.map(([k, p]) => p.steps.map(s => `--${po.prefix}-${k}-${s.step}: ${s.hex};`).join('\n')).join('\n'), tr('varsCopied')) }));
  sec.append(el('h3', { text: tr('colorsTitle') }), wrap, cp, info); return sec;
}
function import_ramp(container, ramp) {
  const lum = h => { const c = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  container.className = 'ramp'; if (ramp.cols) container.style.setProperty('--cols', ramp.cols); container.append(el('div', { class: 'ramp__head' }, el('span', { class: 'ramp__name', text: ramp.name }), el('span', { class: 'ramp__role', text: ramp.role || '' })));
  const g = el('div', { class: 'ramp__steps' }); ramp.hex.forEach((h, i) => { const b = el('button', { class: 'ramp__step', type: 'button', 'aria-label': `${ramp.name} ${ramp.steps[i]}, copy #${h}`, 'data-base': ramp.steps[i] === ramp.base || undefined, style: `background:#${h};color:${lum(h) > .35 ? '#1f1e1c' : '#fff'}`, onclick: () => copy('#' + h, '#' + h + ' copied') }, el('span', { text: ramp.steps[i] }), el('span', { text: '#' + h })); g.append(b); }); container.append(g);
}
function fontTester(f) {
  loadFont(f); const out = el('div', { class: 'tester__out', style: `font-family:"${f.family}",${f.generic};--sz:48px`, text: 'A clean product starts with clean type.' });
  const ta = el('textarea', { 'aria-label': tr('sampleText'), oninput: e => out.textContent = e.target.value || ' ' }); ta.value = out.textContent;
  const size = el('input', { type: 'range', min: 12, max: 120, value: 48, 'aria-label': tr('fontSize'), oninput: e => { out.style.setProperty('--sz', e.target.value + 'px'); sv.textContent = e.target.value + 'px'; } }); const sv = el('span', { class: 'mono', text: '48px' });
  const ws = (f.weights && f.weights.length) ? f.weights : [400]; const wsel = el('select', { 'aria-label': tr('weight'), onchange: e => out.style.fontWeight = e.target.value }, ws.map(w => el('option', { value: w, text: w, selected: w === 400 || undefined })));
  const ital = el('label', {}, el('input', { type: 'checkbox', onchange: e => out.style.fontStyle = e.target.checked ? 'italic' : 'normal' }), ' ' + tr('italic'));
  const div = el('div', { class: 'tester preview' }, ta, el('div', { class: 'row' }, size, sv, wsel, ital), out);
  if (!f.free) { div.prepend(el('p', { class: 'muted', text: `${tr('notLicensed')} ${(L.fonts.find(x => x.id === f.free_alternative) || {}).name || '—'}` })); out.style.fontFamily = f.free_alternative ? `"${(L.fonts.find(x => x.id === f.free_alternative) || {}).family}",${f.generic}` : f.generic; const a = L.fonts.find(x => x.id === f.free_alternative); loadFont(a); }
  return el('div', { class: 'sec' }, el('h3', { text: tr('fontTester') }), div);
}
function previewBlock(r) {
  const d = D.recipes[r.id]; const c = D.components[r.id]; if (!d && !c) return null;
  const frame = el('iframe', { title: `${r.name} live demo`, sandbox: 'allow-scripts', loading: 'lazy' });
  const run = () => { if (d) frame.srcdoc = srcdoc(d.css, d.html, d.js); else { const js = c.js.replace(/export function/g, 'function'); const init = r.id === 'ui.color-ramp-card' ? `renderRamp(document.getElementById('demo-ramp'),${JSON.stringify({ name: 'Indigo', role: 'primary', steps: L.palettes.volkan.indigo.steps.map(s => s.step), hex: L.palettes.volkan.indigo.steps.map(s => s.hex.slice(1)), base: 600 })});` : `renderSpecimen(document.getElementById('demo-spec'),${JSON.stringify(L.fonts.find(f => f.id === 'font.inter'))});`; frame.srcdoc = srcdoc(c.css, c.html, js + '\n' + init, '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&display=swap">'); } };
  run(); const src = d || c;
  const tabs = ['CSS', 'JS', 'HTML'].filter(t => src[t.toLowerCase()]); const pre = el('pre', { class: 'code', tabindex: '0' }); let cur = tabs[0]; const show = t => { cur = t; pre.textContent = src[t.toLowerCase()]; $$('.tabs button', box).forEach(b => b.setAttribute('aria-selected', b.textContent === t)); };
  const box = el('div', { class: 'sec' }, el('div', { class: 'row' }, el('h3', { text: tr('liveDemo') }), el('button', { class: 'chip', type: 'button', text: tr('replay'), onclick: run })), el('div', { class: 'preview' }, frame),
    el('div', { class: 'row', style: 'margin-top:10px' }, el('div', { class: 'tabs', role: 'tablist' }, tabs.map(t => el('button', { role: 'tab', type: 'button', text: t, onclick: () => show(t) }))), el('button', { class: 'chip', type: 'button', text: tr('copy'), onclick: () => copy(src[cur.toLowerCase()], cur + ' · ' + tr('copied')) })), pre);
  show(tabs[0]); return box;
}
async function openDrawer(id, keep) {
  if (!byId.has(id)) return; current = id; if (!keep) lastFocus = document.activeElement;
  const dr0 = $('#drawer'); dr0.setAttribute('aria-hidden', 'false'); $('#scrim').hidden = false; $('#dTitle').textContent = byId.get(id).name; $('#dBody').replaceChildren(el('p', { class: 'muted', text: tr('loading') }));
  try { await ensureDetail(); if (lang === 'pt') await ensurePt(); } catch (e) { $('#dBody').replaceChildren(el('p', { class: 'muted', text: tr('loadError') })); return; }
  if (current !== id) return;
  const r = { ...byId.get(id), ...D.byId.get(id) };
  $('#dTitle').textContent = r.name; const body = $('#dBody'); body.replaceChildren();
  body.append(el('div', { class: 'row' }, el('button', { class: 'btn', 'aria-pressed': favs.has(id), type: 'button', text: favs.has(id) ? tr('favorited') : tr('favoriteBtn'), onclick: () => toggleFav(id) }), el('button', { class: 'btn', type: 'button', text: tr('copyId'), onclick: () => copy(r.id, tr('idCopied')) }), el('button', { class: 'btn', type: 'button', text: tr('copyJson'), onclick: () => copy(JSON.stringify(r, null, 2), tr('jsonCopied')) })), el('p', { text: txt(r, 'description') }));
  if (r.type.startsWith('color') || r.type === 'gradient') { const rp = ramps(r); if (rp) body.append(rp); }
  if (r.type === 'font') body.append(fontTester(fontOf(r)));
  const pv = previewBlock(r); if (pv) body.append(pv);
  const lic = r.license || {}; const s = r.source || {};
  const chips = ids => ids && ids.length ? el('span', { class: 'row' }, ids.map(d => el('button', { class: 'chip', type: 'button', text: d, onclick: () => openDrawer(d) }))) : null;
  const apps = lang === 'pt' && PTX?.[r.id]?.applications ? PTX[r.id].applications : r.applications;
  body.append(el('div', { class: 'sec' }, el('h3', { text: tr('details') }), el('dl', { class: 'kv' },
    field('ID', el('code', { text: r.id })), field(tr('origin'), lab('origin', r.origin)), field(tr('verification'), r.verification), field(tr('fStatus'), lab('status', r.status)),
    field(tr('author'), r.author), field(tr('sourcePost'), lnk(s.post)), field(tr('site'), lnk(s.site)), field(tr('repository'), lnk(s.repo)), field(tr('docs'), lnk(s.docs)), field(tr('inspiredBy'), s.inspired_by),
    field(tr('licenseF'), [lic.spdx, lic.class && ` (${lab('license', lic.class)})`].filter(Boolean).join('')), field(tr('commercial'), lic.commercial_use === null || lic.commercial_use === undefined ? tr('unknown') : lic.commercial_use ? (['free-with-conditions', 'source-available', 'restricted', 'free+paid', 'mixed'].includes(lic.class) ? tr('yesCond') : tr('yes')) : tr('no')), field(tr('licenseNotes'), txt(r, 'license_notes')),
    field(tr('pricingF'), r.pricing && lab('pricing', r.pricing)), field(tr('performance'), r.cost_class && `${lab('cost', r.cost_class)}${r.reduced_motion ? ' · ' + tr('honorsRm') : ''}`), field(tr('mobile'), r.mobile_ok === null || r.mobile_ok === undefined ? tr('unknown') : r.mobile_ok ? tr('yes') : tr('no')),
    field(tr('freeAlt'), r.free_alternative && el('button', { class: 'chip', type: 'button', text: r.free_alternative, onclick: () => openDrawer(r.free_alternative) })),
    field(tr('altTo'), chips(r.alternative_to)),
    field(tr('deps'), r.dependencies?.length ? chips(r.dependencies) : tr('none')),
    field(tr('files'), r.files?.length ? r.files.join(', ') : tr('noFiles')), field(tr('tagsF'), (r.tags || []).join(', ')), field(tr('apps'), (apps || []).join(' · ')))));
  if (r.install) body.append(codeBlock(tr('install'), r.install)); if (r.usage) body.append(codeBlock(tr('usage'), r.usage)); const nt = txt(r, 'notes'); if (nt) body.append(el('p', { class: 'muted', text: nt }));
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
$$('[data-export]').forEach(b => b.onclick = async () => { const t = b.dataset.export; if (t === 'json' || t === 'css' || t === 'tokens') await ensureDetail(); const list = (D && D.byId ? R.filter(r => match(r)).map(r => ({ ...D.byId.get(r.id) })) : R.filter(r => match(r)));
  if (t === 'json') download('registry-filtered.json', JSON.stringify({ ...D.registry, resources: list, total: list.length }, null, 2), 'application/json');
  else if (t === 'csv') download('registry-filtered.csv', ['id,name,type,category,license,commercial_use,cost_class,status,tags'].concat(list.map(r => [r.id, r.name, r.type, r.category, r.license?.spdx, r.license?.commercial_use, r.cost_class, r.status, (r.tags || []).join('|')].map(csvCell).join(','))).join('\n'), 'text/csv');
  else if (t === 'css') download('tokens.css', D.tokensCss, 'text/css');
  else if (t === 'tokens') download('tokens.json', JSON.stringify(D.palettes, null, 2), 'application/json');
  else download('favorites.json', JSON.stringify(R.filter(r => favs.has(r.id)), null, 2), 'application/json');
  b.closest('details').open = false; toast(tr('exportStarted')); });
const sOut = () => { const u = $('#sUrl').value.trim(); $('#sOut').textContent = JSON.stringify({ url: u || 'https://…', platform: $('#sPlat').value, notes: $('#sNote').value, added: new Date().toISOString().slice(0, 10), status: 'pending' }); };
$('#addSrc').onclick = () => { sOut(); $('#srcDialog').showModal(); }; ['sUrl', 'sPlat', 'sNote'].forEach(i => $('#' + i).addEventListener('input', sOut)); $('#sCopy').onclick = () => copy($('#sOut').textContent, tr('jsonLineCopied'));

async function setLang(l) { if (l === 'pt') { try { await ensurePt(); } catch (e) { toast(tr('loadError')); return; } } lang = l; store.set('lang', l); H = new Map(R.map(r => [r.id, haystack(r)])); applyStatic(); update(); if (current) openDrawer(current, true); }
$$('[data-lang]').forEach(b => b.onclick = () => setLang(b.dataset.lang));
(async () => { if (lang === 'pt') { try { await ensurePt(); H = new Map(R.map(r => [r.id, haystack(r)])); } catch (e) { lang = 'en'; } } applyStatic(); update(); })(); const h = decodeURIComponent(location.hash.slice(1)); if (h && byId.has(h)) openDrawer(h);
window.__catalog = { count: () => R.length, list: () => R, open: openDrawer, setLang, lang: () => lang, detailLoaded: () => !!D };
})();
