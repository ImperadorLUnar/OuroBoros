/* fluidGradient(canvas, opts) -> controller
   opts: colors[4] hex, speed=0.12, scale=1.4, quality=0.6 (render-resolution factor 0.25..1), dprCap=1.5, grain=0.03, fps=30, paused=false
   Low-end friendly: renders at a fraction of CSS size, caps FPS, pauses when hidden/offscreen, renders ONE frame under
   prefers-reduced-motion, and falls back to a CSS gradient if WebGL is missing. No dependencies (~3 KB). */
function fluidGradient(canvas, o = {}) {
  const opt = Object.assign({ colors: ['#ff7b6b', '#ffc6a8', '#8333ea', '#fff3e6'], speed: 0.12, scale: 1.4, quality: 0.6, dprCap: 1.5, grain: 0.03, fps: 30, paused: false }, o);
  const host = canvas.parentElement; const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const fallback = () => { host.setAttribute('data-fallback', ''); host.style.setProperty('--m-fallback', `linear-gradient(135deg,${opt.colors.join(',')})`); return { supported: false, play() {}, pause() {}, renderOnce() {}, setColors(c) { opt.colors = c; host.style.setProperty('--m-fallback', `linear-gradient(135deg,${c.join(',')})`); }, setQuality() {}, sample: () => null, destroy() {} }; };
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!gl) return fallback();
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `precision mediump float;uniform vec2 u_res;uniform float u_t,u_scale,u_grain;uniform vec3 u_c0,u_c1,u_c2,u_c3;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
  float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.+vec2(1.7,9.2);a*=.5;}return v;}
  void main(){vec2 uv=gl_FragCoord.xy/u_res;vec2 p=(uv-.5)*vec2(u_res.x/u_res.y,1.)*u_scale;float t=u_t;
   vec2 q=vec2(fbm(p+vec2(0.,t)),fbm(p+vec2(5.2,1.3)-t));vec2 r=vec2(fbm(p+3.*q+vec2(1.7,9.2)+.5*t),fbm(p+3.*q+vec2(8.3,2.8)-.4*t));float f=fbm(p+3.*r);
   vec3 c=mix(u_c0,u_c1,clamp(f*2.,0.,1.));c=mix(c,u_c2,clamp(length(q),0.,1.));c=mix(c,u_c3,clamp(r.x*r.x*1.5,0.,1.));
   c+=(h(gl_FragCoord.xy+t)-.5)*u_grain;gl_FragColor=vec4(c,1.);}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
  const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS); if (!vs || !fs) return fallback();
  const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return fallback(); gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n);
  let t0 = performance.now(), time = 0, raf = 0, visible = true, running = false, last = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const setColors = c => { opt.colors = c; c.forEach((x, i) => gl.uniform3fv(U('u_c' + i), rgb(x))); };
  const resize = () => { const dpr = Math.min(devicePixelRatio || 1, opt.dprCap) * opt.quality; const w = Math.max(2, Math.round(host.clientWidth * dpr)), hh = Math.max(2, Math.round(host.clientHeight * dpr)); if (canvas.width !== w || canvas.height !== hh) { canvas.width = w; canvas.height = hh; } gl.viewport(0, 0, canvas.width, canvas.height); };
  const draw = () => { resize(); gl.uniform2f(U('u_res'), canvas.width, canvas.height); gl.uniform1f(U('u_t'), time * opt.speed); gl.uniform1f(U('u_scale'), opt.scale); gl.uniform1f(U('u_grain'), opt.grain); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const frame = now => { raf = 0; if (!running || !visible || document.hidden) return; if (now - last >= 1000 / opt.fps) { time += (now - (last || now)) / 1000; last = now; draw(); } raf = requestAnimationFrame(frame); };
  const play = () => { if (reduce.matches) { draw(); return; } if (running) return; running = true; last = 0; raf = requestAnimationFrame(frame); };
  const pause = () => { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && running && !raf) raf = requestAnimationFrame(frame); }) : null; io && io.observe(host);
  const ro = 'ResizeObserver' in window ? new ResizeObserver(() => { if (!running) draw(); }) : null; ro && ro.observe(host);
  const vis = () => { if (!document.hidden && running && !raf) raf = requestAnimationFrame(frame); }; document.addEventListener('visibilitychange', vis);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); pause(); fallback(); });
  setColors(opt.colors); draw(); if (!opt.paused) play();
  return { supported: true, play, pause, renderOnce: draw, setColors: c => { setColors(c); if (!running) draw(); }, setQuality: q => { opt.quality = q; resize(); if (!running) draw(); },
    sample() { draw(); const px = new Uint8Array(4); gl.readPixels(canvas.width >> 1, canvas.height >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return [...px]; },
    destroy() { pause(); io && io.disconnect(); ro && ro.disconnect(); document.removeEventListener('visibilitychange', vis); } };
}
/* demo wiring */
const cv = document.querySelector('.m-shader canvas');
window.__shader = fluidGradient(cv, { colors: ['#ff7b6b', '#ffc6a8', '#8333ea', '#fff3e6'], quality: 0.5 });
const MOOD = { warm: ['#ff7b6b', '#ffc6a8', '#8333ea', '#fff3e6'], cool: ['#2861ff', '#7ee6ff', '#c9a6ff', '#e6fbff'], organic: ['#8b5e3c', '#9baf88', '#d9a652', '#faf6f1'] };
document.querySelectorAll('[data-mood]').forEach(b => b.onclick = () => window.__shader.setColors(MOOD[b.dataset.mood]));
document.getElementById('q').onchange = e => window.__shader.setQuality(+e.target.value);
document.getElementById('pp').onchange = e => e.target.checked ? window.__shader.pause() : window.__shader.play();
