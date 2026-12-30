// "Try your logo on it": the visitor's logo is drawn on the product picture in their own browser.
// Nothing is uploaded unless they choose to send the design with a quote request.
(function(){
  var ran=false;function go(ev){if(ran)return;ran=true;
    var it=ev.detail, de=document.getElementById('item-detail'); if(!it||!de) return;
    var sec=document.createElement('section'); sec.className='tryit';
    sec.innerHTML='<h3>Try your logo on it</h3><p class="tl">On a plain sample below, upload your logo to see how it could look on #'+it.num.replace(/[^0-9A-Za-z]/g,'')+'. Drag it to move it. Your logo stays on your device unless you send it with your quote.</p>'+
      '<div class="trywrap"><div><p class="tcap">Plain sample for your preview</p><canvas width="640" height="640" aria-label="Preview of your logo on the product"></canvas></div><div class="tryctl">'+
      '<label class="tfile">Choose your logo<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml"></label>'+
      '<p class="thint">Best: PNG or SVG with no background.</p>'+'<label class="tck"><input type="checkbox" class="trb" checked> Remove background</label>'+'<label>Size<input type="range" class="ts" min="8" max="90" value="34"></label>'+
      '<label>Turn<input type="range" class="tr" min="-45" max="45" value="0"></label>'+
      '<input type="checkbox" class="tc" hidden>'+'<label class="tck"><input type="checkbox" class="tb"> Print look (blends into the material)</label>'+
      '<button type="button" class="tsend" disabled>Send this design with my quote</button>'+
      '<p class="tmsg" role="status"></p></div></div><p class="tnote">This is a quick preview. We send you a real mockup before anything is made.</p>';
    de.appendChild(sec);
    var cv=sec.querySelector('canvas'),cx=cv.getContext('2d'),W=cv.width,H=cv.height;
    var base=new Image(),logo=null,pos={x:W/2,y:H/2};
    var SP={'usb-drives':[355,310,30],'tzedakah-bags':[320,345,48],'tefillin-bags':[320,345,44],'bencher-cards':[420,330,26],'acrylic-judaica':[320,320,46],'custom-boxes':[410,370,22],'bags':[320,375,40],'garment-bags':[320,330,30],'branded-giveaways':[400,395,22],'table-settings':[320,320,34]};
    var sp=SP[it.cat]||[320,320,34]; pos={x:sp[0],y:sp[1]}; base.src='images/try/'+(SP[it.cat]?it.cat:'custom-boxes')+'.svg';
    var s=sec.querySelector('.ts'),r=sec.querySelector('.tr'),bl=sec.querySelector('.tb'),cov=sec.querySelector('.tc'),_z=(sec.querySelector('.ts').value=sp[2]),send=sec.querySelector('.tsend'),msg=sec.querySelector('.tmsg');
    function edge(pw,ph){try{var x0=Math.max(0,Math.round(pos.x-pw/2-4)),y0=Math.max(0,Math.round(pos.y-ph/2-4)),x1=Math.min(W-1,Math.round(pos.x+pw/2+4)),y1=Math.min(H-1,Math.round(pos.y+ph/2+4));
      var d=bx.getImageData(0,0,W,H).data,t=[0,0,0],n=0,add=function(x,y){var i=(y*W+x)*4;t[0]+=d[i];t[1]+=d[i+1];t[2]+=d[i+2];n++;};
      for(var x=x0;x<=x1;x+=3){add(x,y0);add(x,y1);}for(var y=y0;y<=y1;y+=3){add(x0,y);add(x1,y);}
      return n?'rgb('+(t[0]/n|0)+','+(t[1]/n|0)+','+(t[2]/n|0)+')':'#fff';}catch(e){return '#fff';}}
    var bc=document.createElement('canvas');bc.width=W;bc.height=H;var bx=bc.getContext('2d');
    var raw=null,rb=sec.querySelector('.trb');
    function prep(){if(!raw)return;var mw=800,k=Math.min(1,mw/Math.max(raw.naturalWidth||raw.width,raw.naturalHeight||raw.height));
      var w=Math.max(1,Math.round((raw.naturalWidth||raw.width)*k)),h=Math.max(1,Math.round((raw.naturalHeight||raw.height)*k));
      var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');x.drawImage(raw,0,0,w,h);
      if(rb.checked){try{var id=x.getImageData(0,0,w,h),d=id.data;
        var cs=[[0,0],[w-1,0],[0,h-1],[w-1,h-1]].map(function(p){var i=(p[1]*w+p[0])*4;return [d[i],d[i+1],d[i+2],d[i+3]];});
        var op=cs.filter(function(c){return c[3]>200;});
        if(op.length>=3){var b=[0,0,0];op.forEach(function(c){b[0]+=c[0];b[1]+=c[1];b[2]+=c[2];});b=b.map(function(v){return v/op.length;});
          var T=48,T2=T*1.8,seen=new Uint8Array(w*h),st=[];
          var dist=function(i){var r=d[i]-b[0],g=d[i+1]-b[1],bl=d[i+2]-b[2];return Math.sqrt(r*r+g*g+bl*bl);};
          for(var xx=0;xx<w;xx++){st.push(xx,(h-1)*w+xx);}for(var yy=0;yy<h;yy++){st.push(yy*w,yy*w+w-1);}
          while(st.length){var q=st.pop();if(seen[q])continue;seen[q]=1;var i4=q*4,dd=dist(i4);if(dd>T2)continue;
            d[i4+3]=dd<=T?0:Math.round(d[i4+3]*(dd-T)/(T2-T));if(dd>T)continue;
            var px=q%w,py=(q/w)|0;if(px>0)st.push(q-1);if(px<w-1)st.push(q+1);if(py>0)st.push(q-w);if(py<h-1)st.push(q+w);}
          x.putImageData(id,0,0);}}catch(e){}}
      c.naturalWidth=w;c.naturalHeight=h;logo=c;}
    rb.addEventListener('change',function(){prep();draw();});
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
      var rd=new FileReader(); rd.onload=function(){var im=new Image();im.onload=function(){raw=im;prep();send.disabled=false;msg.textContent='';draw();};im.onerror=function(){msg.textContent='We could not open that picture. Try a PNG or JPG.';};im.src=rd.result;}; rd.readAsDataURL(f);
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
