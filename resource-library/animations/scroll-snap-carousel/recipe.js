function mCarousel(root){const tr=root.querySelector('.m-car__track'),slides=[...tr.children],dots=root.querySelector('.m-car__dots');
 slides.forEach((s,i)=>{const b=document.createElement('button');b.className='m-car__dot';b.type='button';b.setAttribute('aria-label','Go to slide '+(i+1));b.onclick=()=>s.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});dots.appendChild(b)});
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&e.intersectionRatio>.6){const i=slides.indexOf(e.target);[...dots.children].forEach((d,j)=>d.setAttribute('aria-current',j===i))}}),{root:tr,threshold:[.6]});
 slides.forEach(s=>io.observe(s));tr.tabIndex=0;
 tr.addEventListener('keydown',e=>{if(e.key==='ArrowRight')tr.scrollBy({left:tr.clientWidth*.85});if(e.key==='ArrowLeft')tr.scrollBy({left:-tr.clientWidth*.85})});}
document.querySelectorAll('.m-car').forEach(mCarousel);
