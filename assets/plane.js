// BE Creative "idea express": a teal paper plane carries a little gift box across the banner,
// leaving a trail of stars. Our own design. Decoration only: it never covers or hides anything.
(function(){
  var b=document.querySelector('.banner'); if(!b) return;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS='http://www.w3.org/2000/svg';
  var svg=document.createElementNS(NS,'svg'); svg.setAttribute('class','beplane'); svg.setAttribute('aria-hidden','true');
  b.insertBefore(svg,b.firstChild);
  var PLANE='<g class="pl"><g transform="translate(-26,-16)">'+
    '<path d="M0 16 L52 0 L30 32 L24 20 Z" fill="#ffffff"/>'+
    '<path d="M24 20 L52 0 L30 32 Z" fill="#cfeeea"/>'+
    '<path d="M0 16 L24 20 L20 30 Z" fill="#21b1a8"/>'+
    '<g transform="translate(-6,22)"><rect x="0" y="4" width="16" height="12" rx="2" fill="#f47a5a"/><rect x="-1" y="1" width="18" height="5" rx="1.5" fill="#e0603f"/><rect x="7" y="1" width="3" height="15" fill="#f2c14e"/>'+
    '<line x1="8" y1="-8" x2="8" y2="1" stroke="#ffffff" stroke-width="1.2" opacity=".8"/></g>'+
    '</g></g>';
  function draw(){
    var w=b.clientWidth,h=b.clientHeight; if(!w||!h) return;
    svg.setAttribute('viewBox','0 0 '+w+' '+h); svg.setAttribute('width',w); svg.setAttribute('height',h);
    var d='M '+(-60)+' '+(h*0.86)+' C '+(w*0.22)+' '+(h*0.98)+', '+(w*0.3)+' '+(h*0.08)+', '+(w*0.52)+' '+(h*0.14)+
          ' S '+(w*0.84)+' '+(h*0.62)+', '+(w+70)+' '+(h*0.22);
    var stars='';
    for(var i=0;i<9;i++){stars+='<path class="ts ts'+i+'" d="M0-5 L1.4-1.4 L5 0 L1.4 1.4 L0 5 L-1.4 1.4 L-5 0 L-1.4-1.4Z" fill="'+['#f2c14e','#ffffff','#7fe0d8'][i%3]+'"/>';}
    svg.innerHTML='<path id="beRoute" d="'+d+'" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round" class="route"/>'+stars+PLANE;
    var route=svg.querySelector('#beRoute'),len=route.getTotalLength(),pl=svg.querySelector('.pl'),ts=svg.querySelectorAll('.ts');
    route.style.strokeDasharray='2 9'; 
    if(reduce){var p=route.getPointAtLength(len*0.86),q=route.getPointAtLength(len*0.88);pl.setAttribute('transform','translate('+p.x+','+p.y+') rotate('+(Math.atan2(q.y-p.y,q.x-p.x)*57.3)+') scale(1.6)');return;}
    var DUR=6000,PAUSE=9000,start=null;
    function frame(t){
      if(!start) start=t; var e=(t-start)%(DUR+PAUSE), k=Math.min(1,e/DUR);
      var ease=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2, at=len*ease;
      var p=route.getPointAtLength(at),q=route.getPointAtLength(Math.min(len,at+2));
      var ang=Math.atan2(q.y-p.y,q.x-p.x)*57.3, bob=Math.sin(t/260)*2;
      pl.setAttribute('transform','translate('+p.x+','+(p.y+bob)+') rotate('+ang+') scale(1.6)');
      route.style.opacity=k<1?.9:Math.max(0,1-(e-DUR)/1200);
      route.style.strokeDashoffset=0; route.setAttribute('stroke-dasharray','2 9');
      route.style.clipPath='none';
      for(var i=0;i<ts.length;i++){
        var back=at-(i+1)*28, s=ts[i];
        if(back<0||k>=1){s.setAttribute('opacity','0');continue;}
        var sp=route.getPointAtLength(back), tw=.6+.4*Math.sin(t/140+i);
        s.setAttribute('transform','translate('+sp.x+','+(sp.y+Math.sin(i*1.7)*6)+') scale('+((1-i/ts.length)*1.1*tw)+') rotate('+(t/8+i*40)+')');
        s.setAttribute('opacity',String(0.9*(1-i/ts.length)));
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  draw(); var to; window.addEventListener('resize',function(){clearTimeout(to);to=setTimeout(draw,200)});
})();
