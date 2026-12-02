const m=document.querySelector('.m-menu');const b=m.querySelector('button');
b.onclick=e=>{e.stopPropagation();const o=m.dataset.open!=='true';m.dataset.open=o;b.setAttribute('aria-expanded',o)};
document.addEventListener('click',()=>{m.dataset.open='false';b.setAttribute('aria-expanded',false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){m.dataset.open='false';b.focus()}});
