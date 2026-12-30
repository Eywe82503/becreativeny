// BE Creative's own small touches: a teal star that draws itself by the logo, and a box that opens and lets out stars.
(function(){
  var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var css='.spark{display:inline-block;width:26px;height:26px;margin-left:6px;vertical-align:top}'+
  '.spark path{fill:none;stroke:#13918d;stroke-width:2.2;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;animation:beDraw 1.4s .4s ease forwards}'+
  '.spark circle{fill:#f4b63f;opacity:0;animation:beFade .4s 1.7s forwards}'+
  '@keyframes beDraw{to{stroke-dashoffset:0}}@keyframes beFade{to{opacity:1}}'+
  '.bebox{display:block;width:110px;height:110px;margin:0 auto 6px}'+
  '.bebox{overflow:visible}.bebox .lid{transform-box:fill-box;transform-origin:0% 100%;transition:transform .7s cubic-bezier(.3,1.4,.5,1)}'+
  '.bebox.open .lid{transform:translateY(-4px) rotate(-18deg)}'+
  '.bebox .st{opacity:0;transform-box:fill-box;transform-origin:center;transform:translateY(14px) scale(.4);transition:opacity .5s,transform .8s cubic-bezier(.2,.9,.3,1.2)}'+
  '.bebox.open .st{opacity:1;transform:none}'+
  '.bebox.open .st.s2{transition-delay:.15s}.bebox.open .st.s3{transition-delay:.3s}'+
  (still?'.spark path{animation:none;stroke-dashoffset:0}.spark circle{animation:none;opacity:1}':'');
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var b=document.querySelector('nav .brand');
  if(b&&!b.querySelector('.spark')){var s=document.createElement('span');s.className='spark';s.setAttribute('aria-hidden','true');
    s.innerHTML='<svg viewBox="0 0 26 26"><path pathLength="1" d="M13 2 L15.6 10.4 L24 13 L15.6 15.6 L13 24 L10.4 15.6 L2 13 L10.4 10.4 Z"/><circle cx="22" cy="4" r="2"/></svg>';b.appendChild(s);}
  var h=document.querySelector('.ideas h2');
  if(h){var w=document.createElement('div');w.setAttribute('aria-hidden','true');
    w.innerHTML='<svg class="bebox" viewBox="0 0 110 110"><g class="st s1"><path d="M38 30l2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4 6-2.4z" fill="#f4b63f"/></g><g class="st s2"><path d="M58 12l3 7.5 7.5 3-7.5 3-3 7.5-3-7.5-7.5-3 7.5-3z" fill="#13918d"/></g><g class="st s3"><path d="M78 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#f47a5a"/></g>'+
      '<rect x="22" y="56" width="66" height="44" rx="4" fill="#20b8b4"/><rect x="50" y="56" width="10" height="44" fill="#f4b63f"/>'+
      '<g class="lid"><rect x="18" y="44" width="74" height="14" rx="3" fill="#13918d"/><rect x="50" y="44" width="10" height="14" fill="#f4b63f"/></g></svg>';
    h.parentNode.insertBefore(w,h);var box=w.firstChild;
    if(still||!('IntersectionObserver' in window))box.classList.add('open');
    else{var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){setTimeout(function(){box.classList.add('open');},250);io.disconnect();}});},{threshold:.6});io.observe(box);}
  }
})();
