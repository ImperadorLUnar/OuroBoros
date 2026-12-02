/* Optional: moves the specular highlight with the pointer (cheap: only two CSS variables change). Skipped on touch and reduced motion. */
document.querySelectorAll('.m-glass').forEach(g => {
  if (matchMedia('(hover:none),(prefers-reduced-motion:reduce)').matches) return;
  g.addEventListener('pointermove', e => { const r = g.getBoundingClientRect(); g.style.setProperty('--m-mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); g.style.setProperty('--m-my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'); });
});
const refractToggle = document.getElementById('refract');
if (refractToggle) refractToggle.onchange = e => document.querySelectorAll('.m-glass').forEach(g => g.classList.toggle('m-glass--refract', e.target.checked));
