/* halftone(canvas, source, opts)
   source: HTMLImageElement | HTMLCanvasElement | ImageBitmap. opts: {cell=8, color='#b4441e', bg='#fbf2e4', angle=0, gain=1, invert=false}
   Draws one circle per cell; radius ~ sqrt(darkness). O(width*height/cell^2) - fine on low-end phones for cell>=6. */
function halftone(canvas, source, o = {}) {
  const { cell = 8, color = '#b4441e', bg = '#fbf2e4', angle = 0, gain = 1, invert = false } = o;
  const W = canvas.width, H = canvas.height, ctx = canvas.getContext('2d');
  const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H;
  const t = tmp.getContext('2d', { willReadFrequently: true }); t.drawImage(source, 0, 0, W, H);
  const px = t.getImageData(0, 0, W, H).data;
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); ctx.fillStyle = color;
  const a = angle * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a), R = Math.hypot(W, H);
  for (let v = -R; v < R; v += cell) for (let u = -R; u < R; u += cell) {
    const x = u * cos - v * sin + W / 2, y = u * sin + v * cos + H / 2;
    if (x < 0 || y < 0 || x >= W || y >= H) continue;
    const i = ((y | 0) * W + (x | 0)) * 4;
    let lum = (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255;   // 0 dark .. 1 light
    let d = invert ? lum : 1 - lum; d = Math.min(1, Math.max(0, d * gain));
    const r = Math.sqrt(d) * cell * 0.72; if (r < 0.35) continue;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
  }
}
/* demo: build a source gradient (no external image), render, re-render on slider change */
const cv = document.getElementById('cv'), cellIn = document.getElementById('cell');
function render() {
  const s = document.createElement('canvas'); s.width = cv.width; s.height = cv.height; const g = s.getContext('2d');
  const lin = g.createLinearGradient(0, 0, 0, s.height); lin.addColorStop(0, '#222'); lin.addColorStop(.55, '#999'); lin.addColorStop(1, '#fff'); g.fillStyle = lin; g.fillRect(0, 0, s.width, s.height);
  g.fillStyle = '#000'; g.beginPath(); g.moveTo(s.width * .62, s.height); g.lineTo(s.width * .9, s.height * .15); g.lineTo(s.width * .95, s.height); g.fill();   // a dark tower-like shape
  halftone(cv, s, { cell: +cellIn.value, angle: 18 });
}
cellIn.addEventListener('input', render); render();
