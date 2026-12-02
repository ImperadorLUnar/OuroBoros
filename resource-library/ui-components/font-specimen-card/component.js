/* renderSpecimen(container, {name, family, classification, designer, license, generic}) - uses textContent only (no HTML injection). */
export function renderSpecimen(el, f) {
  el.className = 'spec'; el.style.fontFamily = `"${f.family}", ${f.generic || 'sans-serif'}`;
  const row = (cls, txt) => { const d = document.createElement('div'); d.className = cls; d.textContent = txt; return d; };
  el.replaceChildren(
    row('spec__meta', `${f.classification || ''} · ${f.license || ''}`),
    row('spec__name', f.name), row('spec__aa', 'Aa'),
    row('spec__glyphs', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789 &@#%?!'),
    row('spec__headline', 'A clean product starts with clean type.'),
    row('spec__body', 'Good typography is invisible. It sets the tone, carries the hierarchy and lets every word land exactly where it should.'));
  const sc = row('spec__scale', ''); [12,16,20,28,40].forEach(s => { const d = document.createElement('div'); const t = document.createElement('span'); t.style.fontSize = s + 'px'; t.textContent = 'Typeface'; const n = document.createElement('small'); n.textContent = s + 'px'; d.append(n, t); sc.appendChild(d); });
  el.appendChild(sc);
}
