function swapText(el,txt){el.dataset.phase='out';setTimeout(()=>{el.textContent=txt;el.dataset.phase='in';requestAnimationFrame(()=>requestAnimationFrame(()=>el.dataset.phase=''))},170)}
const w=document.querySelector('.m-swap'),L=['Ship faster','Design better','Sleep more'];let k=0;document.getElementById('sw').onclick=()=>swapText(w,L[k=++k%L.length]);
