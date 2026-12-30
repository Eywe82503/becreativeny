// Shows "From Idea to Finished Piece" only when data/beforeafter.json holds real pairs from BE Creative's own orders.
// Each pair: {"before": "images/...", "after": "images/...", "caption": "...", "item": "801"}
(function(){var sec=document.getElementById('before-after'),g=document.getElementById('bagrid');if(!sec||!g)return;
fetch('data/beforeafter.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){var p=(d&&d.pairs)||[];if(!p.length)return;
p.forEach(function(x){var a=document.createElement(x.item?'a':'div');a.className='bapair';if(x.item)a.href='item.html?n='+encodeURIComponent(x.item);
function fig(src,lab){var f=document.createElement('figure'),i=document.createElement('img'),c=document.createElement('figcaption');i.src=src;i.alt=lab;i.loading='lazy';c.textContent=lab;f.appendChild(i);f.appendChild(c);return f;}
a.appendChild(fig(x.before,'What they sent'));var ar=document.createElement('span');ar.className='arrow';ar.textContent='\u2192';a.appendChild(ar);a.appendChild(fig(x.after,'What we made'));
if(x.caption){var t=document.createElement('p');t.textContent=x.caption;a.appendChild(t);}g.appendChild(a);});sec.hidden=false;}).catch(function(){});})();
