function mSheet(d){const grab=d.querySelector('.m-sheet__grab');let y0=null,dy=0;
 const end=()=>{if(y0===null)return;d.classList.remove('is-dragging');const close=dy>d.offsetHeight*.3;y0=null;d.style.setProperty('--m-y','0px');dy=0;if(close)d.close()};
 grab.addEventListener('pointerdown',e=>{y0=e.clientY;d.classList.add('is-dragging');grab.setPointerCapture(e.pointerId)});
 grab.addEventListener('pointermove',e=>{if(y0===null)return;dy=Math.max(0,e.clientY-y0);d.style.setProperty('--m-y',dy+'px')});
 grab.addEventListener('pointerup',end);grab.addEventListener('pointercancel',end);
 d.addEventListener('click',e=>{if(e.target===d)d.close()});
 grab.addEventListener('keydown',e=>{if(e.key==='Escape')d.close()});}
const sheet=document.querySelector('.m-sheet');mSheet(sheet);document.getElementById('openSheet').onclick=()=>sheet.showModal();
