(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const form=$('#inquiryForm'),key='nuoboBulkInquiryProducts';
window.nuSize=s=>{
 if(!s)return 'Size on request';
 const height=/^Height:\s*([\d.]+)m$/i.exec(s.trim());
 if(height)return Number(height[1])+' m tall';
 const dims=[...s.matchAll(/([LWH]):\s*([\d.]+)\s*M/gi)];
 if(dims.length===3)return dims.map(d=>Number(d[2])).join(' × ')+' m';
 return s;
};
all('.simple-card-specs dd,.nb-size').forEach(el=>{
 const raw=el.textContent;el.title=raw;
 el.textContent=window.nuSize(raw);
 if(el.classList.contains('nb-size')&&raw.includes('L:'))el.textContent+=' (L × W × H)';
});
const field=$('.simple-catalog-search');
if(field){
 const size=field.querySelector('select'),query=field.querySelector('input[name=q]');
 const tabs=all('[data-cat]');
 function updateTabs(){
  for(const tab of tabs){
   const url=new URL(tab.dataset.cat?'/category/'+tab.dataset.cat:'/products',location.origin);
   if(size?.value)url.searchParams.set('height',size.value);
   if(query.value.trim())url.searchParams.set('q',query.value.trim());
   tab.href=url.pathname+url.search;
   if(tab.classList.contains('active'))tab.setAttribute('aria-current','page');
  }
 }
 size?.addEventListener('change',()=>field.requestSubmit());
 query.addEventListener('input',updateTabs);updateTabs();
}
all('.product-card').forEach(el=>{
 const code=el.querySelector('.simple-card-topline span:last-child')?.textContent;
 if(code)el.querySelector('button[type=submit]')?.setAttribute('aria-label','Add '+code+' to cart');
});
if(form){
 const status=$('#copyStatus'),textarea=$('#inquiryMessage'),csv=$('#exportQuote');
 const rows=()=>{try{return JSON.parse(localStorage.getItem(key)||'[]').filter(p=>p&&/^\d+$/.test(p.id))}catch{return []}};
 const success=$('.inquiry-success');
 if(success){
  $('#inquiryContent').hidden=true;
  success.textContent='Thank you. Your inquiry has been sent to Nuobo.';
  const a=document.createElement('a');a.href='/products';a.textContent='Continue browsing';success.append(' ',a);
 }
 const fields=['name','email','company','country','phone','message'];
 const memo='nuoboQuoteDraft-v1';
 if(!success){
  try{
   const draft=JSON.parse(sessionStorage.getItem(memo)||'null');
   if(draft&&Date.now()-draft.time<1800000){
    for(const name of fields)if(draft.data[name]&&!form.elements[name].value)form.elements[name].value=draft.data[name]
   }else sessionStorage.removeItem(memo)
  }catch{}
  form.addEventListener('input',()=>{
   const data={message:textarea.value};
   try{sessionStorage.setItem(memo,JSON.stringify({time:Date.now(),data}))}catch{}
   $('#copyFallback').hidden=true;status.textContent=''
  });
  textarea.placeholder=new URLSearchParams(location.search).has('project')?'Describe your artwork, target size, colors, quantity and deadline.':'Quantity, delivery date and any packaging or plug requirements.';
  form.addEventListener('submit',()=>{
   if(!textarea.value.trim()&&rows().length)textarea.value='Please quote the selected products, including minimum quantities and lead times.'
  })
 }else try{sessionStorage.removeItem(memo)}catch{}
 csv.onclick=()=>{
  const values=[['Model','Design','Holiday','Size','Quantity'],...rows().map(p=>[p.model,p.name,p.category||'',p.size||'',p.quantity])];
  const body=values.map(a=>a.map(s=>'"'+String(s).replace(/^[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+body],{type:'text/csv;charset=utf-8'}));a.download='Nuobo-inquiry.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 };
 $('#copyQuote').onclick=async()=>{
  const text=['Hello Nuobo,','Please quote the following request.',...rows().map(p=>p.model+' · '+p.name+' · '+p.quantity+' pcs'),...['message','country','company','name','email','phone'].map(n=>form.elements[n].value.trim())].filter(Boolean).join('\n');
  try{await navigator.clipboard.writeText(text);status.textContent='Inquiry copied.'}catch{const out=$('#copyFallback');out.value=text;out.hidden=false;out.select();status.textContent='Select and copy this text.'}
 };
}
if('IntersectionObserver' in window){
 const header=$('.nb-top');
 if(header)document.documentElement.classList.toggle('with-nav',true);
}
})();
