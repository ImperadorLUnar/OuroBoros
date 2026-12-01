document.querySelectorAll('.m-acc__head').forEach(h=>h.onclick=()=>{const a=h.closest('.m-acc');const o=a.dataset.open!=='true';a.dataset.open=o;h.setAttribute('aria-expanded',o)});
