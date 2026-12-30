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
    var done=function(){sent=true;f.submit();};
    var t=setTimeout(done,4000);
    fetch(C.supabaseUrl.replace(/\/$/,'')+'/rest/v1/quotes',{method:'POST',headers:{apikey:C.supabaseAnonKey,Authorization:'Bearer '+C.supabaseAnonKey,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(row)})
      .catch(function(){}).then(function(){clearTimeout(t);done();});
  });
})();
