/* renderRamp(container, {name, role, steps:[50..900], hex:[...], base:600}, onCopy) */
export function renderRamp(el, ramp, onCopy = hex => navigator.clipboard?.writeText(hex)) {
  const lum = h => { const c = [0,2,4].map(i => parseInt(h.slice(i,i+2),16)/255).map(v => v<=.03928? v/12.92 : ((v+.055)/1.055)**2.4); return .2126*c[0]+.7152*c[1]+.0722*c[2]; };
  el.className = 'ramp';
  el.innerHTML = `<div class="ramp__head"><span class="ramp__name"></span><span class="ramp__role"></span></div><div class="ramp__steps"></div>`;
  el.querySelector('.ramp__name').textContent = ramp.name;
  el.querySelector('.ramp__role').textContent = ramp.role || '';
  const grid = el.querySelector('.ramp__steps');
  ramp.hex.forEach((h, i) => {
    const b = document.createElement('button'); b.className = 'ramp__step'; b.type = 'button';
    b.style.background = '#' + h; b.style.color = lum(h) > .35 ? '#1f1e1c' : '#fff';
    if (ramp.steps?.[i] === ramp.base) b.dataset.base = 'true';
    b.setAttribute('aria-label', `${ramp.name} ${ramp.steps?.[i] ?? i}, copy #${h}`);
    b.innerHTML = `<span>${ramp.steps?.[i] ?? i}</span><span>#${h}</span>`;
    b.onclick = () => onCopy('#' + h); grid.appendChild(b);
  });
}
