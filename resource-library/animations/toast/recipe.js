const t=document.querySelector('.m-toast');document.getElementById('showToast').onclick=()=>{t.dataset.open='true';clearTimeout(t._h);t._h=setTimeout(()=>t.dataset.open='false',2400)};
