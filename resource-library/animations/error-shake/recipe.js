const i=document.getElementById('emailIn');document.getElementById('validate').onclick=()=>{if(!/^\S+@\S+\.\S+$/.test(i.value)){i.classList.remove('m-shake');void i.offsetWidth;i.classList.add('m-shake');i.setAttribute('aria-invalid','true')}else i.removeAttribute('aria-invalid')};
i.addEventListener('animationend',()=>i.classList.remove('m-shake'));
