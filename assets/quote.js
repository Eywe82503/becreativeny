// Also saves each Request a Quote into the admin portal, then sends the form as before.
(function(){
  var f=document.querySelector('form.rq'), C=window.BE_CONFIG||{};
  if(!f||!C.supabaseUrl||!C.supabaseAnonKey)return;
  var sent=false;
  f.addEventListener('submit',function(e){
    if(sent)return; e.preventDefault(); if(f.botcheck&&f.botcheck.checked)return;
    var g=function(n){var el=f.querySelector('[name="'+n+'"]');return el&&el.value.trim()?el.value.trim().slice(0,n==='Request'?5000:200):null;};
    var row={source:'website',status:'new',contact_name:g('Name'),contact_phone:g('Phone'),contact_email:g('email'),item_number:g('Item number'),quantity:g('Quantity'),needed_by:g('Needed by'),request:g('Request'),ordering_for:g('Ordering for'),org_name:g('Organization or event'),budget:g('Budget')};
    var ct=f.querySelector('[name="Can we text you"]:checked'); if(ct) row.can_text=ct.value==='Yes'?'yes':'no';
    if(row.ordering_for) row.ordering_for=row.ordering_for.slice(0,60);
    if(window.BE_DESIGN&&window.BE_DESIGN.length<=400000){row.design_image=window.BE_DESIGN;var rq0=f.querySelector('[name="Request"]');if(rq0)rq0.value=(rq0.value+'\n\n(They made a design preview with their logo on the site. See it in your admin portal under Quotes.)').slice(0,5000);row.request=rq0?rq0.value:row.request;}
    var done=function(){sent=true;try{sessionStorage.removeItem('beDesign')}catch(e){};f.submit();};
    var fi=f.querySelector('input[type=file]'),file=fi&&fi.files&&fi.files[0],base=C.supabaseUrl.replace(/\/$/,'');
    if(file&&file.size>10485760){alert('Your file is over 10 MB. Please send a smaller file, or email it to info@becreativeny.com.');return;}
    var btn=f.querySelector('button[type=submit]');if(btn){btn.disabled=true;btn.textContent='Sending...';}
    var up=Promise.resolve();
    if(file){var id=(crypto.randomUUID?crypto.randomUUID():('xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx').replace(/x/g,function(){return (Math.random()*16|0).toString(16);}));
      var nm=file.name.replace(/[^A-Za-z0-9._-]+/g,'_').slice(-120)||'file',path=id+'/'+nm;
      up=fetch(base+'/storage/v1/object/quote-files/'+path,{method:'POST',headers:{apikey:C.supabaseAnonKey,Authorization:'Bearer '+C.supabaseAnonKey,'Content-Type':file.type||'application/octet-stream','x-upsert':'false'},body:file})
        .then(function(r){if(r.ok){row.file_path=path;row.file_name=file.name.slice(0,200);var rq=f.querySelector('[name="Request"]');if(rq)rq.value=(rq.value+'\n\n(They attached a file: '+file.name+'. Open it in your admin portal under Quotes.)').slice(0,5000);}})
        .catch(function(){});}
    var t=setTimeout(done,15000);
    up.then(function(){return fetch(C.supabaseUrl.replace(/\/$/,'')+'/rest/v1/quotes',{method:'POST',headers:{apikey:C.supabaseAnonKey,Authorization:'Bearer '+C.supabaseAnonKey,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(row)})
      .catch(function(){});}).then(function(){clearTimeout(t);done();});
  });
})();
