#!/usr/bin/env node
// Query registry.json - for humans and AI agents. Examples:
//   node tools/lookup.mjs --q "tabs"                       text search
//   node tools/lookup.mjs --type animation --cost light    low-cost animations
//   node tools/lookup.mjs --commercial --type font --status ready --json
//   node tools/lookup.mjs --id palette.volkan-clean --deps   show entry + resolved dependency tree
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const reg = JSON.parse(fs.readFileSync(path.join(ROOT, 'registry.json'), 'utf8')); const R = reg.resources; const by = new Map(R.map(r => [r.id, r]));
const a = process.argv.slice(2); const get = k => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : undefined; }; const has = k => a.includes('--' + k);
if (has('help') || !a.length) { console.log('flags: --lang pt|en --q <text> --type <t> --category <c> --tag <t> --cost light|moderate|heavy --status ready|needs-setup|reference-only --commercial --id <id> --deps --json'); process.exit(0); }
let list = R;
if (get('id')) list = list.filter(r => r.id === get('id'));
if (get('q')) { const ws = get('q').toLowerCase().split(/\s+/); list = list.filter(r => { const h = [r.id, r.name, r.type, r.description, r.i18n?.pt?.description, (r.tags || []).join(' ')].join(' ').toLowerCase(); return ws.every(w => h.includes(w)); }); }
for (const k of ['type', 'category', 'status']) if (get(k)) list = list.filter(r => r[k] === get(k));
if (get('cost')) list = list.filter(r => r.cost_class === get('cost'));
if (get('tag')) list = list.filter(r => (r.tags || []).includes(get('tag')));
if (has('commercial')) list = list.filter(r => r.license?.commercial_use === true && r.status !== 'reference-only');
const tree = (id, seen = new Set()) => { const r = by.get(id); if (!r || seen.has(id)) return []; seen.add(id); return [r, ...(r.dependencies || []).flatMap(d => tree(d, seen))]; };
if (has('deps') && get('id')) list = tree(get('id'));
if (has('json')) console.log(JSON.stringify(list, null, 2));
else { const pt = get('lang') === 'pt'; list.forEach(r => console.log(`${r.id.padEnd(34)} ${r.type.padEnd(13)} ${(r.cost_class || '-').padEnd(8)} ${r.status.padEnd(14)} ${String(r.license?.spdx ?? '').slice(0, 28).padEnd(28)} | ${r.name}`) || (pt && r.i18n?.pt?.description && console.log('    ' + r.i18n.pt.description))); }
if (!has('json')) console.log(get('lang') === 'pt' ? `-- ${list.length} resultado(s)` : `-- ${list.length} result(s)`);
