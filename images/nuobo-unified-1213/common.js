(()=>{
 const $=s=>document.querySelector(s);
 const menu=$('#menu'),nav=$('#nav'),cat=$('#categoryButton'),list=$('#categories');
 const drop=open=>{if(list)list.hidden=!open;cat?.setAttribute('aria-expanded',open)};
 const mobile=open=>{nav?.classList.toggle('visible',open);menu?.setAttribute('aria-expanded',open)};
 menu?.addEventListener('click',()=>mobile(!nav.classList.contains('visible')));
 cat?.addEventListener('click',()=>drop(list.hidden));
 document.addEventListener('click',e=>{
  if(!e.target.closest('.nb-drop'))drop(false);
  if(!e.target.closest('.nb-top')||e.target.closest('a'))mobile(false)
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){mobile(false);drop(false)}});
 if(location.pathname==='/search'&&!new URLSearchParams(location.search).has('q')&&!matchMedia('(max-width:740px)').matches)$('.simple-catalog-search input')?.focus({preventScroll:true});
 const nameField=$('[name=nameEn]'),seo=$('[name=seoTitle]');
 if(nameField&&seo){let prior=nameField.value;nameField.addEventListener('input',()=>{if(!seo.value||seo.value===prior)seo.value=nameField.value;prior=nameField.value})}
 $('.nb-toquote')?.addEventListener('click',()=>{
  const key='nuoboBulkInquiryProducts';
  try{
   const saved=JSON.parse(localStorage.getItem(key)||'[]');
   const byId=new Map(saved.map(p=>[String(p.id),p]));
   for(const line of document.querySelectorAll('[data-line-id]')){
    const {lineId:id,model,name}=line.dataset;
    const quantity=Math.max(1,Number.parseInt(line.querySelector('input[name=quantity]').value,10)||1);
    const image=line.querySelector('.cart-item-img').getAttribute('src');
    byId.set(id,{id,model,name,image,quantity});
   }
   localStorage.setItem(key,JSON.stringify([...byId.values()]));location.assign('/inquiry');
  } catch { $('.nb-toquote').textContent='Enable browser storage to save your list'; }
 });
 const grid=$('.admin-product-cell')?.closest('.admin-card');
 if(grid){
  const input=document.createElement('input');input.type='search';input.placeholder='搜索英文名、中文名或型号';input.className='input nb-filter';input.setAttribute('aria-label',input.placeholder);
  const rows=[...grid.querySelectorAll('tbody tr')];const label=document.createElement('span');label.className='nb-results';label.setAttribute('aria-live','polite');
  const box=document.createElement('div');box.className='nb-admin-find';box.append(input,label);
  (grid.querySelector('.admin-card-toolbar')||grid).append(box);
  input.oninput=()=>{let count=0;const s=input.value.trim().toLowerCase();for(const row of rows){row.hidden=!row.querySelector('.admin-product-cell')?.textContent.toLowerCase().includes(s);if(!row.hidden)count++}label.textContent=count+' / '+rows.length};
 }
 for(const f of document.querySelectorAll('.auth-card input[type=password]')){
  const wrap=document.createElement('div');wrap.className='nb-pass';f.before(wrap);wrap.append(f);
  const toggle=document.createElement('button');toggle.type='button';toggle.textContent='Show';toggle.setAttribute('aria-label','Show password');wrap.append(toggle);
  toggle.onclick=()=>{const show=f.type==='password';f.type=show?'text':'password';toggle.textContent=show?'Hide':'Show';toggle.setAttribute('aria-label',toggle.textContent+' password')};
 }
})();
