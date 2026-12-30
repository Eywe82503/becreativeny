// Shows "What Our Clients Say" only when data/quotes.json holds real client quotes.
// Each quote: {"text": "...", "name": "...", "org": "..."}. Add only words a client gave, with their OK.
(function(){var sec=document.getElementById('quotes'),g=document.getElementById('qgrid');if(!sec||!g)return;
fetch('data/quotes.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){var q=(d&&d.quotes)||[];if(!q.length)return;
q.forEach(function(x){var f=document.createElement('figure'),b=document.createElement('blockquote'),c=document.createElement('figcaption');b.textContent='\u201c'+x.text+'\u201d';c.textContent=x.name+(x.org?', '+x.org:'');f.appendChild(b);f.appendChild(c);g.appendChild(f)});sec.hidden=false;}).catch(function(){});})();
