(function(){
var me=document.currentScript, base=(me&&me.getAttribute('data-base'))||'', LINK=me&&me.getAttribute('data-link')==='item';
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function u(p){return /^(https?:|data:)/.test(p)?p:base+p;}
function fig(it){
  var all=[{s:it.main}].concat(it.more||[]);
  var items=all.map(function(m){var o={};for(var k in m)o[k]=u(m[k]);return o;});
  if(LINK){var hr=base+'item.html?n='+encodeURIComponent(it.num);
    return '<figure class="lk"><a href="'+esc(hr)+'" class="frame icon"><img src="'+esc(u(it.main))+'" alt="'+esc(it.alt)+'" loading="lazy"></a><figcaption><b class="num">#'+esc(it.num)+'</b> '+(it.name?'<strong class="pname">'+esc(it.name)+'</strong>':'')+esc(it.caption)+'<a class="see" href="'+esc(hr)+'">See details &rarr;</a></figcaption></figure>';}
  var h='<figure><div class="frame icon"><img src="'+esc(u(it.main))+'" alt="'+esc(it.alt)+'" loading="lazy">';
  if(all.length>1)h+='<button type="button" class="more-btn" data-more="'+esc(JSON.stringify(items))+'">See more ('+all.length+')</button>';
  h+='</div>';
  var sz=it.sizes||[];
  if(sz.length){h+='<div class="sizes">'+sz.map(function(s,i){return '<button type="button"'+(i?'':' class="on"')+' data-img="'+esc(u(s.img))+'" data-note="'+esc(s.note)+'">'+esc(s.label)+'</button>';}).join('')+'</div>';}
  h+='<figcaption><b class="num">#'+esc(it.num)+'</b> '+(it.name?'<strong class="pname">'+esc(it.name)+'</strong>':'')+esc(it.caption)+(sz.length?' Showing: <span class="size-note">'+esc(sz[0].note)+'</span>':'')+'</figcaption></figure>';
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

  var q=new URLSearchParams(location.search);
  var cl=document.getElementById('cat-list');
  if(cl){var c=q.get('c'),cs=d.categories.filter(function(x){return (!c||x.slug===c)&&d.items.some(function(it){return it.cat===x.slug;});});
    if(c&&cs.length){document.getElementById('pg-title').textContent=cs[0].name;document.getElementById('pg-blurb').textContent=String(cs[0].blurb||'').replace(/<[^>]+>/g,'')+' Tap a piece to see all its pictures and ask for a quote.';document.title=cs[0].name+' | BE Creative';}
    cl.innerHTML=cs.map(function(x){var its=d.items.filter(function(it){return it.cat===x.slug;});
      return '<div class="group">'+(c?'':'<h3><a href="'+base+'products.html?c='+esc(x.slug)+'" style="color:inherit;text-decoration:none">'+esc(x.name)+'</a></h3>')+'<div class="photos">'+its.map(fig).join('')+'</div></div>';}).join('')||'<p>Nothing here yet.</p>';}
  var de=document.getElementById('item-detail');
  if(de){var n=q.get('n'),it=d.items.filter(function(x){return x.num===n;})[0];
    if(!it){de.innerHTML='<p>We couldn\'t find that piece. <a href="'+base+'products.html">See all products</a></p>';return;}
    var cat=d.categories.filter(function(x){return x.slug===it.cat;})[0]||{name:'Products',slug:''};
    document.title=(it.name||it.caption)+' #'+it.num+' | BE Creative';
    var views=[{s:it.main}].concat(it.more||[]);
    var thumb=function(m,i){var src=m.v?(m.p||m.f):m.s;return '<button type="button" class="th'+(i?'':' on')+'" data-i="'+i+'"><img src="'+esc(u(src))+'" alt="">'+(m.v?'<span class="play">&#9654;</span>':'')+'</button>';};
    var sz=it.sizes||[];
    de.innerHTML='<p class="crumb"><a href="'+base+'products.html">Products</a> &rsaquo; <a href="'+base+'products.html?c='+esc(cat.slug)+'">'+esc(cat.name)+'</a></p>'+
      '<div class="detail"><div><div class="frame icon big" id="dmain"></div>'+(views.length>1?'<div class="thumbs">'+views.map(thumb).join('')+'</div>':'')+'</div>'+
      '<div class="info"><p class="num">#'+esc(it.num)+'</p><h2>'+esc(it.name||it.caption)+'</h2>'+(it.name?'<p class="pdesc">'+esc(it.caption)+'</p>':'')+
      (sz.length?'<p class="lbl">Sizes</p><div class="sizes">'+sz.map(function(s,i){return '<button type="button"'+(i?'':' class="on"')+' data-img="'+esc(u(s.img))+'" data-note="'+esc(s.note)+'">'+esc(s.label)+'</button>';}).join('')+'</div><p class="size-note">'+esc(sz[0].note)+'</p>':'')+
      '<p>Made to order with your logo, name or message, in any quantity. We send a mockup before anything is made.</p>'+
      '<a class="btn-q" href="'+base+'start.html?item='+encodeURIComponent(it.num)+'">Request a quote for #'+esc(it.num)+'</a>'+
      '<p><a href="'+base+'products.html?c='+esc(cat.slug)+'">&larr; More '+esc(cat.name)+'</a></p></div></div>';
    var mainEl=document.getElementById('dmain');
    var showV=function(m){mainEl.innerHTML='';var el;
      if(m.v){el=document.createElement('video');el.src=u(m.v);el.poster=m.p?u(m.p):'';el.muted=true;el.loop=true;el.autoplay=true;el.playsInline=true;el.controls=true;el.onerror=function(){var im=document.createElement('img');im.src=u(m.f);im.alt='';mainEl.innerHTML='';mainEl.appendChild(im);};}
      else{el=document.createElement('img');el.src=u(m.s);el.alt=it.alt||'';}
      mainEl.appendChild(el);};
    showV(views[0]);
    de.querySelectorAll('.th').forEach(function(b){b.addEventListener('click',function(){de.querySelectorAll('.th').forEach(function(x){x.classList.remove('on');});b.classList.add('on');showV(views[+b.dataset.i]);});});
    de.querySelectorAll('.sizes button').forEach(function(b){b.addEventListener('click',function(){de.querySelectorAll('.sizes button').forEach(function(x){x.classList.remove('on');});b.classList.add('on');mainEl.innerHTML='<img src="'+esc(b.dataset.img)+'" alt="">';de.querySelector('.size-note').textContent=b.dataset.note;});});
    window.BE_ITEM=it;window.dispatchEvent(new CustomEvent('be:item',{detail:it}));
  }
}).catch(function(){});
})();
