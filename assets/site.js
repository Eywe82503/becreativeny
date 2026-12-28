(function(){
var me=document.currentScript, base=(me&&me.getAttribute('data-base'))||'';
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function u(p){return /^(https?:|data:)/.test(p)?p:base+p;}
function fig(it){
  var all=[{s:it.main}].concat(it.more||[]);
  var items=all.map(function(m){var o={};for(var k in m)o[k]=u(m[k]);return o;});
  var h='<figure><div class="frame icon"><img src="'+esc(u(it.main))+'" alt="'+esc(it.alt)+'" loading="lazy">';
  if(all.length>1)h+='<button type="button" class="more-btn" data-more="'+esc(JSON.stringify(items))+'">See more ('+all.length+')</button>';
  h+='</div>';
  var sz=it.sizes||[];
  if(sz.length){h+='<div class="sizes">'+sz.map(function(s,i){return '<button type="button"'+(i?'':' class="on"')+' data-img="'+esc(u(s.img))+'" data-note="'+esc(s.note)+'">'+esc(s.label)+'</button>';}).join('')+'</div>';}
  h+='<figcaption><b class="num">#'+esc(it.num)+'</b> '+esc(it.caption)+(sz.length?' Showing: <span class="size-note">'+esc(sz[0].note)+'</span>':'')+'</figcaption></figure>';
  return h;}
function wire(root){
  root.querySelectorAll('.sizes').forEach(function(g){var f=g.closest('figure'),img=f.querySelector('.frame img'),note=f.querySelector('.size-note');
    g.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){g.querySelectorAll('button').forEach(function(x){x.classList.remove('on')});b.classList.add('on');img.src=b.dataset.img;note.textContent=b.dataset.note;});});});
  var lb=document.getElementById('lb'); if(!lb)return;
  var st=document.getElementById('lbStage'),ct=document.getElementById('lbCount'),items=[],i=0;
  function show(){var it=items[i];st.innerHTML='';var el;
    if(it.v){el=document.createElement('video');el.src=it.v;el.poster=it.p||'';el.muted=true;el.loop=true;el.autoplay=true;el.playsInline=true;el.controls=true;
      el.onerror=function(){var im=document.createElement('img');im.src=it.f;im.alt='';st.innerHTML='';st.appendChild(im);};}
    else{el=document.createElement('img');el.src=it.s;el.alt='';}
    st.appendChild(el);ct.textContent=(i+1)+' of '+items.length;}
  root.querySelectorAll('[data-more]').forEach(function(b){b.addEventListener('click',function(){items=JSON.parse(b.getAttribute('data-more'));i=0;show();lb.classList.add('open');});});
  if(lb.dataset.wired)return; lb.dataset.wired=1;
  function close(){lb.classList.remove('open');st.innerHTML='';}
  lb.querySelector('.close').onclick=close;
  lb.querySelector('.prev').onclick=function(){i=(i+items.length-1)%items.length;show();};
  lb.querySelector('.next').onclick=function(){i=(i+1)%items.length;show();};
  lb.addEventListener('click',function(e){if(e.target===lb)close();});
  document.addEventListener('keydown',function(e){if(!lb.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowRight')lb.querySelector('.next').click();if(e.key==='ArrowLeft')lb.querySelector('.prev').click();});}
fetch(base+'data/products.json',{cache:'no-cache'}).then(function(r){return r.json();}).then(function(d){
  document.querySelectorAll('.photos[data-cat]').forEach(function(el){
    el.innerHTML=d.items.filter(function(it){return it.cat===el.dataset.cat;}).map(fig).join('');wire(el);});
  var w=document.getElementById('work-groups');
  if(w){w.innerHTML=d.categories.map(function(c){var its=d.items.filter(function(it){return it.cat===c.slug;});if(!its.length)return '';
      return '<div class="group"><h3><a href="products/'+esc(c.slug)+'.html" style="color:inherit;text-decoration:none">'+esc(c.name)+'</a></h3><div class="photos">'+its.map(fig).join('')+'</div></div>';}).join('');wire(w);}
}).catch(function(){});
})();
