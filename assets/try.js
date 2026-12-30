// "Try your logo on it": the visitor's logo is drawn on the product picture in their own browser.
// Nothing is uploaded unless they choose to send the design with a quote request.
(function(){
  var ran=false;function go(ev){if(ran)return;ran=true;
    var it=ev.detail, de=document.getElementById('item-detail'); if(!it||!de) return;
    var sec=document.createElement('section'); sec.className='tryit';
    sec.innerHTML='<h3>Try your logo on it</h3><p class="tl">Upload your logo to see how it could look on #'+it.num.replace(/[^0-9A-Za-z]/g,'')+'. Drag it to move it. Your logo stays on your device unless you send it with your quote.</p>'+
      '<div class="trywrap"><canvas width="640" height="640" aria-label="Preview of your logo on the product"></canvas><div class="tryctl">'+
      '<label class="tfile">Choose your logo<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml"></label>'+
      '<label>Size<input type="range" class="ts" min="8" max="90" value="34"></label>'+
      '<label>Turn<input type="range" class="tr" min="-45" max="45" value="0"></label>'+
      '<label class="tck"><input type="checkbox" class="tb"> Print look (blends into the material)</label>'+
      '<button type="button" class="tsend" disabled>Send this design with my quote</button>'+
      '<p class="tmsg" role="status"></p></div></div><p class="tnote">This is a quick preview. We send you a real mockup before anything is made.</p>';
    de.appendChild(sec);
    var cv=sec.querySelector('canvas'),cx=cv.getContext('2d'),W=cv.width,H=cv.height;
    var base=new Image(),logo=null,pos={x:W/2,y:H/2};
    var src=(it.main||'').replace(/^\//,''); base.src=(location.pathname.indexOf('/products/')>-1?'../':'')+src;
    var s=sec.querySelector('.ts'),r=sec.querySelector('.tr'),bl=sec.querySelector('.tb'),send=sec.querySelector('.tsend'),msg=sec.querySelector('.tmsg');
    function draw(){
      cx.fillStyle='#fff';cx.fillRect(0,0,W,H);
      if(base.complete&&base.naturalWidth){var k=Math.min(W/base.naturalWidth,H/base.naturalHeight),bw=base.naturalWidth*k,bh=base.naturalHeight*k;cx.drawImage(base,(W-bw)/2,(H-bh)/2,bw,bh);}
      if(logo){var lw=W*s.value/100,lh=lw*logo.naturalHeight/logo.naturalWidth;
        cx.save();cx.translate(pos.x,pos.y);cx.rotate(r.value*Math.PI/180);
        cx.globalCompositeOperation=bl.checked?'multiply':'source-over';cx.globalAlpha=bl.checked?.92:1;
        cx.drawImage(logo,-lw/2,-lh/2,lw,lh);cx.restore();}
      else{cx.fillStyle='rgba(19,145,141,.85)';cx.font='600 22px sans-serif';cx.textAlign='center';cx.fillText('Your logo goes here',W/2,H-30);}
    }
    base.onload=draw; draw();
    sec.querySelector('input[type=file]').addEventListener('change',function(e){
      var f=e.target.files&&e.target.files[0]; if(!f) return;
      if(f.size>10485760){msg.textContent='That picture is over 10 MB. Please pick a smaller one.';return;}
      var rd=new FileReader(); rd.onload=function(){var im=new Image();im.onload=function(){logo=im;send.disabled=false;msg.textContent='';draw();};im.onerror=function(){msg.textContent='We could not open that picture. Try a PNG or JPG.';};im.src=rd.result;}; rd.readAsDataURL(f);
    });
    [s,r,bl].forEach(function(x){x.addEventListener('input',draw);});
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
