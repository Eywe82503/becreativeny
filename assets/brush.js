// A teal brush stroke that paints itself under "Let's Make Something" when it comes into view.
(function(){
  var h=document.querySelector('.contact h2');if(!h)return;
  h.classList.add('brushed');
  var w=document.createElement('span');w.className='brush';w.setAttribute('aria-hidden','true');
  w.innerHTML='<svg viewBox="0 0 420 34" preserveAspectRatio="none"><path d="M6 22 C 70 10, 140 8, 210 14 S 340 26, 414 12" fill="none" stroke="#13918d" stroke-width="12" stroke-linecap="round" pathLength="1"/><path d="M30 26 C 110 18, 220 20, 300 23 S 380 22, 400 18" fill="none" stroke="#20b8b4" stroke-width="4" stroke-linecap="round" opacity=".7" pathLength="1"/></svg>';
  h.appendChild(w);
  var go=function(){w.classList.add('go');};
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){w.classList.add('go','still');return;}
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){go();io.disconnect();}});},{threshold:.6});io.observe(h);}else go();
})();
