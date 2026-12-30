// "Be the first to know": saves the visitor's email for the admin portal's Sign-ups list.
(function(){
  var f=document.querySelector('form.su'),C=window.BE_CONFIG||{};if(!f)return;
  f.addEventListener('submit',function(e){
    e.preventDefault();var inp=f.querySelector('input[name=email]'),m=f.querySelector('.msg'),v=inp.value.trim(),b=f.querySelector('button');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){m.textContent='Please enter a full email address.';return;}
    if(!C.supabaseUrl){m.textContent='Sorry, sign-up is not working right now.';return;}
    b.disabled=true;
    fetch(C.supabaseUrl.replace(/\/$/,'')+'/rest/v1/signups',{method:'POST',headers:{apikey:C.supabaseAnonKey,Authorization:'Bearer '+C.supabaseAnonKey,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({email:v.slice(0,200)})})
      .then(function(r){if(r.ok||r.status===409){f.innerHTML='<div class="msg">Thank you! We\'ll let you know when we add new products.</div>';}else{b.disabled=false;m.textContent='That didn\'t go through. Please try again.';}})
      .catch(function(){b.disabled=false;m.textContent='That didn\'t go through. Please try again.';});
  });
})();
