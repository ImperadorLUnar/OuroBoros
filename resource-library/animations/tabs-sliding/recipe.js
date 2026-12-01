function mTabs(root){const ink=root.querySelector('.m-tabs__ink');const tabs=[...root.querySelectorAll('[role=tab]')];
 const move=t=>{ink.style.setProperty('--x',t.offsetLeft+'px');ink.style.setProperty('--w',t.offsetWidth+'px');tabs.forEach(x=>x.setAttribute('aria-selected',x===t))};
 tabs.forEach(t=>t.addEventListener('click',()=>move(t)));move(tabs.find(t=>t.getAttribute('aria-selected')==='true')||tabs[0]);return move}
document.querySelectorAll('.m-tabs').forEach(mTabs);
