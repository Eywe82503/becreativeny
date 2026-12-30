// "Try your logo on it": the visitor's logo is drawn on the product picture in their own browser.
// Nothing is uploaded unless they choose to send the design with a quote request.
(function(){
  var ran=false;function go(ev){if(ran)return;ran=true;
    var it=ev.detail, de=document.getElementById('item-detail'); if(!it||!de) return;
    var sec=document.createElement('section'); sec.className='tryit';
    sec.innerHTML='<h3>Try your logo on it</h3><p class="tl">On a plain sample below, upload your logo to see how it could look on #'+it.num.replace(/[^0-9A-Za-z]/g,'')+'. Drag it to move it. Your logo stays on your device unless you send it with your quote.</p>'+
      '<div class="trywrap"><div><p class="tcap">Plain sample for your preview</p><canvas width="640" height="640" aria-label="Preview of your logo on the product"></canvas></div><div class="tryctl">'+
      '<label class="tfile">Choose your logo<input type="file" accept="image/*,.heic,.heif,.pdf,application/pdf"></label>'+
      '<p class="thint">Any picture or PDF works. Best: PNG or SVG with no background.</p>'+'<label class="tck"><input type="checkbox" class="trb" checked> Remove background</label>'+'<label>Size<input type="range" class="ts" min="8" max="90" value="34"></label>'+
      '<label>Turn<input type="range" class="tr" min="-45" max="45" value="0"></label>'+
      '<input type="checkbox" class="tc" hidden>'+'<label class="tck"><input type="checkbox" class="tb"> Print look (blends into the material)</label>'+
      '<button type="button" class="tsend" disabled>Send this design with my quote</button>'+
      '<p class="tmsg" role="status"></p></div></div><p class="tnote">This is a quick preview. We send you a real mockup before anything is made.</p>';
    de.appendChild(sec);
    var cv=sec.querySelector('canvas'),cx=cv.getContext('2d'),W=cv.width,H=cv.height;
    var base=new Image(),logo=null,pos={x:W/2,y:H/2};
    var SP={'usb-drives':[360,320,22],'tzedakah-bags':[320,345,48],'tefillin-bags':[320,345,44],'bencher-cards':[420,330,26],'acrylic-judaica':[320,320,46],'custom-boxes':[410,370,22],'bags':[320,375,40],'garment-bags':[320,330,30],'branded-giveaways':[400,395,22],'table-settings':[320,320,34]};
    var sp=SP[it.cat]||[320,320,34]; pos={x:sp[0],y:sp[1]}; base.src='images/try/'+(SP[it.cat]?it.cat:'custom-boxes')+'.svg';
    var s=sec.querySelector('.ts'),r=sec.querySelector('.tr'),bl=sec.querySelector('.tb'),cov=sec.querySelector('.tc'),_z=(sec.querySelector('.ts').value=sp[2]),send=sec.querySelector('.tsend'),msg=sec.querySelector('.tmsg');
    function edge(pw,ph){try{var x0=Math.max(0,Math.round(pos.x-pw/2-4)),y0=Math.max(0,Math.round(pos.y-ph/2-4)),x1=Math.min(W-1,Math.round(pos.x+pw/2+4)),y1=Math.min(H-1,Math.round(pos.y+ph/2+4));
      var d=bx.getImageData(0,0,W,H).data,t=[0,0,0],n=0,add=function(x,y){var i=(y*W+x)*4;t[0]+=d[i];t[1]+=d[i+1];t[2]+=d[i+2];n++;};
      for(var x=x0;x<=x1;x+=3){add(x,y0);add(x,y1);}for(var y=y0;y<=y1;y+=3){add(x0,y);add(x1,y);}
      return n?'rgb('+(t[0]/n|0)+','+(t[1]/n|0)+','+(t[2]/n|0)+')':'#fff';}catch(e){return '#fff';}}
    var bc=document.createElement('canvas');bc.width=W;bc.height=H;var bx=bc.getContext('2d');
    var raw=null,rb=sec.querySelector('.trb');
    var bt=null,orig=null,job=0;
    function tools(){if(!bt)bt=import(new URL('assets/bgtools.mjs',document.baseURI).href);return bt;}
    function prep(){if(!orig)return Promise.resolve();var my=++job;
      var c=document.createElement('canvas');c.width=orig.width;c.height=orig.height;c.getContext('2d').drawImage(orig,0,0);
      var fin=function(cc){if(my!==job)return;cc.naturalWidth=cc.width;cc.naturalHeight=cc.height;logo=cc;send.disabled=false;draw();};
      if(!rb.checked){fin(c);msg.textContent='';return Promise.resolve();}
      return tools().then(function(T){if(T.hasAlpha(c)){fin(c);msg.textContent='';return;}
        var b=T.plainBackground(c);if(b){fin(T.floodRemove(c,b));msg.textContent='';return;}
        fin(c);msg.textContent='Cleaning background... this can take a few seconds the first time.';
        return T.aiRemove(c).then(function(r){if(my!==job)return;fin(r);msg.textContent='Background removed. If it cut too much, untick Remove background.';});
      }).catch(function(){if(my===job){fin(c);msg.textContent='We could not clean this background here. Your logo is shown as it is.';}});}
    rb.addEventListener('change',function(){prep();});
    function draw(){
      cx.fillStyle='#fff';cx.fillRect(0,0,W,H);
      if(base.complete&&base.naturalWidth){var k=Math.min(W/base.naturalWidth,H/base.naturalHeight),bw=base.naturalWidth*k,bh=base.naturalHeight*k;cx.drawImage(base,(W-bw)/2,(H-bh)/2,bw,bh);if(!bc.done){bx.fillStyle='#fff';bx.fillRect(0,0,W,H);bx.drawImage(base,(W-bw)/2,(H-bh)/2,bw,bh);bc.done=1;}}
      if(logo){var lw=W*s.value/100,lh=lw*logo.naturalHeight/logo.naturalWidth;
        cx.save();cx.translate(pos.x,pos.y);cx.rotate(r.value*Math.PI/180);
        if(cov.checked){var pw=lw*1.12+10,ph=lh*1.12+10,c=edge(pw,ph);cx.fillStyle=c;cx.beginPath();if(cx.roundRect)cx.roundRect(-pw/2,-ph/2,pw,ph,8);else cx.rect(-pw/2,-ph/2,pw,ph);cx.fill();}
        cx.globalCompositeOperation=bl.checked?'multiply':'source-over';cx.globalAlpha=bl.checked?.92:1;
        cx.drawImage(logo,-lw/2,-lh/2,lw,lh);cx.restore();}
      else{cx.fillStyle='rgba(19,145,141,.85)';cx.font='600 22px sans-serif';cx.textAlign='center';cx.fillText('Plain sample. Your logo goes here',W/2,H-24);}
    }
    base.onload=draw; draw();
    sec.querySelector('input[type=file]').addEventListener('change',function(e){
      var f=e.target.files&&e.target.files[0]; if(!f) return;
      if(f.size>10485760){msg.textContent='That picture is over 10 MB. Please pick a smaller one.';return;}
      msg.textContent='Opening your file...';send.disabled=true;
      tools().then(function(T){return T.fileToCanvas(f);}).then(function(c){orig=c;return prep();}).catch(function(){msg.textContent='We could not open that file. Try a PNG, JPG or PDF, or send it with your quote on the next page.';});
    });
    [s,r,bl,cov].forEach(function(x){x.addEventListener('input',draw);});
    var drag=false;
    function pt(e){var b=cv.getBoundingClientRect();return {x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height};}
    cv.addEventListener('pointerdown',function(e){if(!logo)return;drag=true;cv.setPointerCapture(e.pointerId);pos=pt(e);draw();});
    cv.addEventListener('pointermove',function(e){if(drag){pos=pt(e);draw();}});
    cv.addEventListener('pointerup',function(){drag=false;});
    send.addEventListener('click',function(){
      var q=.86,d=cv.toDataURL('image/jpeg',q); while(d.length>390000&&q>.4){q-=.1;d=cv.toDataURL('image/jpeg',q);}
      try{sessionStorage.setItem('beDesign',JSON.stringify({item:it.num,img:d}));}catch(err){msg.textContent='Your browser blocked saving the design. Please attach your logo on the next page instead.';}
      location.href=(location.pathname.indexOf('/products/')>-1?'../':'')+'start.html?item='+encodeURIComponent(it.num)+'&design=1';
    });
  }
  window.addEventListener('be:item',go);if(window.BE_ITEM)go({detail:window.BE_ITEM});
})();
