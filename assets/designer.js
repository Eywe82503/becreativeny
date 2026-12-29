// "Design your own mini tefillin bag": a pop-up where a visitor adds a logo or a name and sees it on a bag.
// The picture is drawn in the browser. It is only sent if the visitor asks for a quote.
(function(){
  var C=window.BE_CONFIG||{}, me=document.currentScript, force=me&&me.hasAttribute('data-open');
  var W3K='7e154346-ee87-4355-b2c5-975fe3399eb6';
  var css='.dz-bg{position:fixed;inset:0;background:rgba(20,30,50,.55);z-index:999;display:flex;align-items:center;justify-content:center;padding:14px}'+
  '.dz{background:#fbfaf7;border-radius:22px;max-width:880px;width:100%;max-height:94vh;overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.3);font:15px Inter,system-ui,sans-serif;color:#1e2a4a;position:relative}'+
  '.dz-x{position:absolute;top:10px;right:12px;border:0;background:#fff;border-radius:50%;width:38px;height:38px;font-size:22px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.15)}'+
  '.dz-in{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:22px;padding:26px}'+
  '@media(max-width:720px){.dz-in{grid-template-columns:1fr;padding:18px}}'+
  '.dz h2{font:700 24px Poppins,sans-serif;margin:0 0 4px;padding-right:40px}.dz p.s{margin:0 0 14px;color:#56607a}'+
  '.dz canvas{width:100%;height:auto;border-radius:16px;background:#f3efe7}'+
  '.dz label{display:block;font-weight:600;margin:12px 0 6px;font-size:14px}'+
  '.dz input[type=text],.dz input[type=email],.dz input[type=tel],.dz textarea{width:100%;box-sizing:border-box;border:1px solid #d9d4c8;border-radius:10px;padding:10px;font:inherit;background:#fff}'+
  '.dz .row{display:flex;gap:8px;flex-wrap:wrap}.dz .sw{width:34px;height:34px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px #ccc;cursor:pointer}.dz .sw.on{box-shadow:0 0 0 3px #13918d}'+
  '.dz .ch{border:1px solid #d9d4c8;background:#fff;border-radius:999px;padding:7px 14px;cursor:pointer;font:inherit;font-size:14px}.dz .ch.on{background:#13918d;color:#fff;border-color:#13918d}'+
  '.dz input[type=range]{width:100%}.dz .go{display:block;width:100%;margin-top:16px;border:0;border-radius:999px;padding:14px;background:#f47a5a;color:#fff;font:600 16px Poppins,sans-serif;cursor:pointer}'+
  '.dz .up{display:block;width:100%;box-sizing:border-box;border:2px dashed #13918d;border-radius:12px;padding:12px;text-align:center;color:#13918d;font-weight:600;cursor:pointer;background:#fff}'+
  '.dz .note{font-size:13px;color:#56607a;margin-top:8px}.dz .ok{background:#e6f6f5;border-radius:12px;padding:14px;margin-top:14px}'+
  '.dz-open{display:inline-block;margin:18px auto 0;border:0;border-radius:999px;padding:13px 24px;background:#13918d;color:#fff;font:600 16px Poppins,sans-serif;cursor:pointer}';
  var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

  var bagColors={Black:['#2a2a2e','#0c0c0e'],Navy:['#26365f','#0d1630'],Burgundy:['#6b1f2c','#2e0a10'],Brown:['#6a4a30','#2f1f12']};
  var finishes={Gold:['#f6dd8b','#c99a2e','#8a6216'],Silver:['#f4f6f8','#b9c0c8','#6f7780'],'Full color':null};
  var S={bag:'Black',fin:'Gold',img:null,text:'',size:55,y:50};

  function bagPath(g,x,y,w,h,r){g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.closePath();}
  function metal(g,x,y,w,h,f){var gr=g.createLinearGradient(x,y,x+w*.3,y+h);gr.addColorStop(0,f[1]);gr.addColorStop(.45,f[0]);gr.addColorStop(.55,f[1]);gr.addColorStop(1,f[2]);return gr;}
  // Turns the uploaded picture into a stitched shape: dark or solid parts are kept, a white background is dropped.
  function artCanvas(img){var m=560,k=Math.min(m/img.width,m/img.height,1),w=Math.max(1,Math.round(img.width*k)),h=Math.max(1,Math.round(img.height*k));
    var c=document.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d');g.drawImage(img,0,0,w,h);
    var d=g.getImageData(0,0,w,h),p=d.data,i,whiteBg=true,n=0,lum;
    for(i=0;i<p.length;i+=4*97){n++;if(p[i+3]>200&&(p[i]+p[i+1]+p[i+2])/3<235)whiteBg=false;}
    if(S.fin!=='Full color'){for(i=0;i<p.length;i+=4){lum=(p[i]*.3+p[i+1]*.59+p[i+2]*.11)/255;var a=p[i+3]/255*Math.min(1,Math.max(0,(0.93-lum)/0.35));p[i]=p[i+1]=p[i+2]=255;p[i+3]=Math.round(a*255);}}
    else{for(i=0;i<p.length;i+=4){if(p[i]>240&&p[i+1]>240&&p[i+2]>240)p[i+3]=0;}}
    g.putImageData(d,0,0);
    if(S.fin!=='Full color'){g.globalCompositeOperation='source-in';g.fillStyle=metal(g,0,0,w,h,finishes[S.fin]);g.fillRect(0,0,w,h);
      g.globalCompositeOperation='source-atop';g.globalAlpha=.18;g.strokeStyle='#000';g.lineWidth=1;for(i=-h;i<w;i+=4){g.beginPath();g.moveTo(i,0);g.lineTo(i+h,h);g.stroke();}g.globalAlpha=1;}
    return c;}
  function draw(cv){var g=cv.getContext('2d'),W=cv.width,H=cv.height;g.clearRect(0,0,W,H);
    g.fillStyle='#f3efe7';g.fillRect(0,0,W,H);
    var bw=W*.7,bh=H*.78,bx=(W-bw)/2,by=H*.12,col=bagColors[S.bag];
    g.save();g.shadowColor='rgba(0,0,0,.28)';g.shadowBlur=30;g.shadowOffsetY=14;bagPath(g,bx,by,bw,bh,bw*.14);g.fillStyle=col[1];g.fill();g.restore();
    g.save();bagPath(g,bx,by,bw,bh,bw*.14);g.clip();
    var rg=g.createRadialGradient(bx+bw*.38,by+bh*.35,10,bx+bw/2,by+bh/2,bw*.85);rg.addColorStop(0,col[0]);rg.addColorStop(1,col[1]);g.fillStyle=rg;g.fillRect(bx,by,bw,bh);
    for(var i=0;i<1600;i++){g.fillStyle='rgba(255,255,255,'+(Math.random()*.035)+')';g.fillRect(bx+Math.random()*bw,by+Math.random()*bh,1.5,1.5);}
    // design
    var area=bw*.8*(S.size/100), cy=by+bh*(.22+.56*(S.y/100));
    if(S.img){var a=artCanvas(S.img),k=Math.min(area/a.width,area/a.height),w=a.width*k,h=a.height*k;g.drawImage(a,bx+(bw-w)/2,cy-h/2-(S.text?bh*.05:0),w,h);}
    if(S.text){var fs=bw*.17*(S.size/60);g.font='700 '+fs+'px "Frank Ruhl Libre","David Libre",Georgia,serif';g.textAlign='center';g.textBaseline='middle';
      var ty=S.img?Math.min(by+bh*.9,cy+area*.45):cy;var tw=g.measureText(S.text).width;
      g.fillStyle=S.fin==='Full color'?'#f2d27a':metal(g,W/2-tw/2,ty-fs/2,tw,fs,finishes[S.fin]);g.fillText(S.text,W/2,ty,bw*.86);}
    g.restore();
    // stitching and zipper
    g.save();g.setLineDash([7,6]);g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=2;bagPath(g,bx+9,by+bh*.09,bw-18,bh*.91-9,bw*.12);g.stroke();g.restore();
    g.fillStyle='#151517';g.fillRect(bx,by,bw,bh*.075);
    g.fillStyle='#55555c';for(var x=bx+6;x<bx+bw-6;x+=7)g.fillRect(x,by+bh*.03,4,bh*.016);
    var px=bx+bw*.82;g.fillStyle=metal(g,px,by,20,50,finishes.Silver);g.fillRect(px,by+bh*.02,bw*.04,bh*.02);g.beginPath();g.roundRect?g.roundRect(px+bw*.008,by+bh*.035,bw*.025,bh*.085,6):g.rect(px+bw*.008,by+bh*.035,bw*.025,bh*.085);g.fill();
  }
  function el(t,a,h){var e=document.createElement(t);if(a)for(var k in a)e.setAttribute(k,a[k]);if(h!=null)e.innerHTML=h;return e;}
  function open(){
    try{localStorage.setItem('beDesignSeen','1');}catch(e){}
    var bg=el('div',{'class':'dz-bg',role:'dialog','aria-modal':'true','aria-label':'Design your own mini tefillin bag'});
    var box=el('div',{'class':'dz'});bg.appendChild(box);
    box.innerHTML='<button class="dz-x" aria-label="Close">&times;</button><div class="dz-in"><div><canvas width="700" height="760"></canvas><p class="note">This is a preview. We send a real mockup before anything is made.</p></div><div>'+
      '<h2>Design your own mini tefillin bag</h2><p class="s">Add your logo or a name and see how it looks.</p>'+
      '<label class="up">Upload your logo or picture<input type="file" accept="image/*" hidden></label>'+
      '<label>Name or words (optional)</label><input type="text" maxlength="40" placeholder="For example יוסף or Yossi">'+
      '<label>Bag color</label><div class="row bags"></div>'+
      '<label>Embroidery</label><div class="row fins"></div>'+
      '<label>Size</label><input type="range" class="sz" min="25" max="90" value="55">'+
      '<label>Up or down</label><input type="range" class="yy" min="0" max="100" value="50">'+
      '<button class="go">Send this design with a quote request</button><div class="frm"></div></div></div>';
    document.body.appendChild(bg);
    var cv=box.querySelector('canvas'),re=function(){draw(cv);};
    var close=function(){bg.remove();document.removeEventListener('keydown',esc);},esc=function(e){if(e.key==='Escape')close();};
    document.addEventListener('keydown',esc);bg.addEventListener('click',function(e){if(e.target===bg)close();});box.querySelector('.dz-x').onclick=close;
    var bagsEl=box.querySelector('.bags');Object.keys(bagColors).forEach(function(n){var b=el('button',{'class':'sw'+(n===S.bag?' on':''),title:n,'aria-label':n});b.style.background=bagColors[n][0];b.onclick=function(){S.bag=n;[].forEach.call(bagsEl.children,function(c){c.classList.remove('on');});b.classList.add('on');re();};bagsEl.appendChild(b);});
    var finsEl=box.querySelector('.fins');Object.keys(finishes).forEach(function(n){var b=el('button',{'class':'ch'+(n===S.fin?' on':'')},n);b.onclick=function(){S.fin=n;[].forEach.call(finsEl.children,function(c){c.classList.remove('on');});b.classList.add('on');re();};finsEl.appendChild(b);});
    box.querySelector('input[type=file]').onchange=function(){var f=this.files&&this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){S.img=im;re();};im.src=r.result;};r.readAsDataURL(f);};
    box.querySelector('input[type=text]').oninput=function(){S.text=this.value;re();};
    box.querySelector('.sz').oninput=function(){S.size=+this.value;re();};
    box.querySelector('.yy').oninput=function(){S.y=+this.value;re();};
    box.querySelector('.go').onclick=function(){
      var fr=box.querySelector('.frm');if(fr.innerHTML)return;
      fr.innerHTML='<label>Your name</label><input type="text" class="n" maxlength="200"><label>Phone</label><input type="tel" class="p" maxlength="50"><label>Email</label><input type="email" class="e" maxlength="200"><label>How many</label><input type="text" class="q" maxlength="100"><label>Anything else?</label><textarea class="r" rows="3" maxlength="2000"></textarea><button class="go snd">Send my request</button><div class="msg"></div>';
      this.style.display='none';
      fr.querySelector('.snd').onclick=function(){
        var v=function(c){return fr.querySelector(c).value.trim();},msg=fr.querySelector('.msg'),btn=this;
        if(!v('.n')||(!v('.p')&&!v('.e'))){msg.innerHTML='<p class="note">Please add your name and a phone or email.</p>';return;}
        btn.disabled=true;btn.textContent='Sending...';
        var sm=document.createElement('canvas');sm.width=560;sm.height=608;sm.getContext('2d').drawImage(cv,0,0,560,608);var pic=sm.toDataURL('image/jpeg',.82);
        var desc='Design your own mini tefillin bag. Bag color: '+S.bag+'. Embroidery: '+S.fin+'.'+(S.text?' Words: '+S.text+'.':'')+(S.img?' With their uploaded logo.':'')+(v('.r')?'\n'+v('.r'):'');
        var row={source:'website',status:'new',contact_name:v('.n'),contact_phone:v('.p')||null,contact_email:v('.e')||null,item_number:'Mini tefillin bag (designed online)',quantity:v('.q')||null,request:desc.slice(0,5000),design_image:pic};
        var p1=C.supabaseUrl?fetch(C.supabaseUrl.replace(/\/$/,'')+'/rest/v1/quotes',{method:'POST',headers:{apikey:C.supabaseAnonKey,Authorization:'Bearer '+C.supabaseAnonKey,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(row)}).then(function(r){return r.ok;}).catch(function(){return false;}):Promise.resolve(false);
        var p2=fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({access_key:W3K,subject:'New design: mini tefillin bag',from_name:'BE Creative website',Name:v('.n'),Phone:v('.p'),email:v('.e'),Quantity:v('.q'),Request:desc+'\n\nThe design picture is in your admin portal under Quotes.'})}).then(function(r){return r.ok;}).catch(function(){return false;});
        Promise.all([p1,p2]).then(function(r){if(r[0]||r[1]){fr.innerHTML='<div class="ok"><strong>Thank you!</strong> We got your design and will get back to you with a price and a real mockup.</div>';}else{btn.disabled=false;btn.textContent='Send my request';msg.innerHTML='<p class="note">That didn\'t go through. Please try again, or call us.</p>';}});
      };
    };
    re();
  }
  window.beOpenDesigner=open;
  document.querySelectorAll('[data-design]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();open();});});
  var seen=false;try{seen=localStorage.getItem('beDesignSeen')==='1';}catch(e){}
  if(force)setTimeout(open,600);else if(!seen&&me&&me.hasAttribute('data-auto'))setTimeout(function(){if(!document.querySelector('.dz-bg'))open();},9000);
})();
