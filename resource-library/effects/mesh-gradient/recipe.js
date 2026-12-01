const mesh = document.querySelector('.m-mesh');
const P = { warm: ['#ff7b6b', '#ffc6a8', '#8333ea', '#fff3e6'], cool: ['#2861ff', '#7ee6ff', '#c9a6ff', '#e6fbff'], organic: ['#8b5e3c', '#9baf88', '#d9a652', '#faf6f1'] };
document.querySelectorAll('[data-mood]').forEach(b => b.onclick = () => { const c = P[b.dataset.mood]; ['a', 'b', 'c', 'd'].forEach((k, i) => mesh.style.setProperty('--m-' + k, c[i])); });
document.getElementById('still').onchange = e => { e.target.checked ? mesh.setAttribute('data-static', '') : mesh.removeAttribute('data-static'); };
