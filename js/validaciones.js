// Email pattern already in HTML; keep native messages concise
document.addEventListener('input',(e)=>{
  const t=e.target;
  if(t && t.type==='email'){
    const ok=/.+@.+\..+/.test(t.value);
    t.setCustomValidity(ok?'':'Debe incluir @ y un punto');
  }
});

// === Custom validation rules (email/phone) ===
function validateEmailRule(value){
  // one '@' max
  if((value.match(/@/g)||[]).length !== 1) return false;
  // up to 2 dots total
  if((value.match(/\./g)||[]).length > 2) return false;
  // no consecutive dots and basic structure
  if(/\.\.|^\.|\.$/.test(value)) return false;
  // must have something before/after '@' and last dot after '@'
  const at = value.indexOf('@'); const lastDot = value.lastIndexOf('.');
  if(at<=0 || lastDot<at+2 || lastDot>=value.length-1) return false;
  return true;
}
function validatePhoneRule(value){
  // only digits and max 10
  if(!/^\d{1,10}$/.test(value)) return false;
  return true;
}

document.addEventListener('input',(e)=>{
  const t=e.target;
  if(t && t.type==='email'){
    const ok = validateEmailRule(t.value);
    t.setCustomValidity(ok ? '' : 'Correo inválido: usa 1 @ y hasta 2 puntos.');
  }
  if(t && (t.id==='cPhone' || t.id==='qPhone')){
    // strip non-digits and enforce max length 10 while typing
    let digits = (t.value||'').replace(/\D+/g,'');
    if(digits.length>10) digits = digits.slice(0,10);
    if(t.value !== digits) t.value = digits;
    const ok = validatePhoneRule(digits);
    t.setCustomValidity(ok ? '' : 'Teléfono inválido: solo números (máx. 10).');
  }
});


// === Field-level invalid feedback and focus on first error ===
function setInvalid(el, msg){
  if(!el) return;
  el.classList.add('is-invalid');
  let fb = el.closest('.col-md-6, .col-12, .col-md-4, .col').querySelector('.invalid-feedback');
  if(!fb){
    fb = document.createElement('div');
    fb.className = 'invalid-feedback';
    el.closest('.col-md-6, .col-12, .col-md-4, .col').appendChild(fb);
  }
  fb.textContent = msg || 'Campo inválido';
}
function clearInvalid(el){
  if(!el) return;
  el.classList.remove('is-invalid');
  const fb = el.closest('.col-md-6, .col-12, .col-md-4, .col')?.querySelector('.invalid-feedback');
  if(fb){ fb.textContent=''; }
}

// Hook into input to clear error when valid
document.addEventListener('input',(e)=>{
  const t=e.target;
  if(t.matches('input, textarea')){
    if(t.checkValidity() && (!t.validationMessage || t.validationMessage==='')){
      clearInvalid(t);
    }
  }
});

// Intercept form submit to show which fields tienen error y enfocar el primero
document.addEventListener('submit',(e)=>{
  const form=e.target;
  if(!form.matches('#contactForm, #checkoutForm')) return;
  const invalid = Array.from(form.querySelectorAll('input, textarea')).filter(i=>!i.checkValidity());
  if(invalid.length){
    e.preventDefault();
    // Add per-field messages
    invalid.forEach(i=>{
      let msg = i.validationMessage || 'Campo inválido';
      // override for our custom rules
      if(i.type==='email' && i.value) msg = 'Correo inválido: usa 1 @ y hasta 2 puntos.';
      if((i.id==='cPhone' || i.id==='qPhone') && i.value) msg = 'Teléfono inválido: solo números (máx. 10).';
      setInvalid(i, msg);
    });
    // Focus and toast
    invalid[0].focus({preventScroll:false});
    const t = document.getElementById('tz-toast'); const b=document.getElementById('tz-toast-body');
    if(t && b){ b.textContent = 'Revisa los campos marcados en rojo.'; new bootstrap.Toast(t).show(); }
  }
}, true);
