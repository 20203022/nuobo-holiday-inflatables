(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)];
const paths={
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 heart:'M12 21 3.5 12A5.6 5.6 0 0 1 12 4.8 5.6 5.6 0 0 1 20.5 12Z',
 user:'M4 21v-2a8 6 0 0 1 16 0v2M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 box:'m3 7 9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5',
 mail:'M2 5h20v14H2zM2 6l10 8 10-8',cart:'M2 4h3l2.4 12H19l2.5-9H6M9 19v1m9-1v1',
 pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 shield:'M12 2 3.5 5v6q1 8 8.5 11 7.5-3 8.5-11V5zM8 12l3 3 5-6',
 phone:'M3 3h5l2 5-3 2q2 5 7 7l2-3 5 2v5Q4 22 3 3Z',
 list:'M5 6H3m6 0h12M5 12H3m6 0h12M5 18H3m6 0h12',
 world:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-10 10 0 20 10-10 0-20',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3v.3',
 pen:'m3 21 1-5L17 3l4 4L8 20zM14 6l4 4',
 factory:'M3 21V4h4v9l7-5v5l7-5v13zM7 17h1m4 0h1m4 0h1',
 tree:'M12 2l6 8h-3l6 8H3l6-8H6zM12 18v4',
 star:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',
 award:'M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0M8 15l-1 7 5-3 5 3-1-7',
 ruler:'M8 2h8v20H8zM8 6h4m-4 4h2m-2 4h4m-4 4h2'
};
const icon=k=>`<svg class="ed-svg" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`;
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
all('[data-glyph]').forEach(i=>i.innerHTML=icon(i.dataset.glyph));
all('.ed-icons').forEach(group=>[...group.children].forEach((node,i)=>node.insertAdjacentHTML('afterbegin',icon(group.dataset.icons.split(',')[i]))));
const bag='nuoboBulkInquiryProducts';
function read(){return JSON.parse(localStorage.getItem(bag)||'[]').filter(p=>p&&/^\d+$/.test(p.id))}
function draft(){if($('#ed-draft'))try{$('#ed-draft').textContent=read().length}catch{}}
draft();window.addEventListener('storage',draft);
if($('.ed-clock')){
 const clock=()=>$('.ed-clock time').textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',weekday:'short',hour:'2-digit',minute:'2-digit'}).format(new Date());
 clock();setInterval(clock,30000);
 const order=new URLSearchParams(location.search).get('order');
 if(order&&/^[a-zA-Z0-9-]{1,50}$/.test(order)&&!$('#contactMessage').value)$('#contactMessage').value='Payment question for order '+order+'\\n';
 const request=new URLSearchParams(location.search).get('request');
 if(/^\d{1,18}$/.test(request)&&!$('#contactMessage').value)$('#contactMessage').value='Regarding request #'+request+'\n';
}
all('.process-body details').forEach((el,i)=>{
 const label=['Pattern & sample','Cutting & sewing','Inflation check'][i];
 $('summary',el).insertAdjacentHTML('afterbegin',`<span class="ed-num">0${i+1}</span>`);
 el.addEventListener('toggle',()=>{if(el.open)$('#ed-caption').textContent=`0${i+1} / 03　${label}`});
});
for(const group of all('#faq>div:last-child,.nu-answers')){
 all('summary',group).forEach((el,i)=>el.insertAdjacentHTML('afterbegin',icon((group.classList.contains('nu-answers')?['list','pen','help','tree','box','time','cart','mail']:['box','list','help','world'])[i]||'help')));
}
const theme=$('.ed-themes');
if(theme){
 const season=theme.dataset.season?.toLowerCase(),x=[['Santa',334],['Snowman',289],['Tree',271],['Reindeer',348]],h=[['Pumpkin',115],['Ghost',110],['Cat',111]],q=$('.lookup input');
 const terms=[...(season==='halloween'?[]:x),['Arch',season==='halloween'?108:355],...(season==='christmas'?[]:h)];
 theme.innerHTML=terms.map(([word,id])=>`<button type="button" data-word="${word}" aria-pressed="${q.value.toLowerCase()===word.toLowerCase()}"><img alt="" src="/images/nuobo-v2/products/${id}.webp">${word}</button>`).join('');
 theme.onclick=e=>{const b=e.target.closest('[data-word]');if(b){q.value=b.ariaPressed==='true'?'':b.dataset.word;q.form.requestSubmit()}};
}
const labels=['A winter welcome','Pumpkins at dusk','Christmas market'];
const scenes=[
 ['winter','Winter garden',[334,271,289],[[21,62],[52,50],[82,68]],'Frame a taller tree with Santa and a snowman. The two candy canes tie the display together.'],
 ['autumn','Halloween porch',[111,115,97],[[24,64],[50,50],[81,66]],'Set the pumpkin stack in the center and place the two shorter characters on either side.'],
 ['entry','Market entrance',[351,355,284],[[13,58],[51,17],[86,64]],'Pair a nutcracker and a gingerbread man with the arch to mark the entrance to a festive market.']
];
const catalog=$('#publishedProducts');
if(catalog&&$('#ed-stage')){
 const items=new Map(all('[data-id]',catalog.content).map(el=>[+el.dataset.id,el.dataset]));
 const tabs=$('#ed-tabs'),stage=$('#ed-stage');
 const show=i=>{
  const [file,,ids,coords,copy]=scenes[i];
  all('button',tabs).forEach(b=>b.ariaPressed=String(+b.dataset.look===i));
  stage.innerHTML=`<div class="ed-look"><img src="/images/nuobo-edit-1213/${file}.webp" alt="${labels[i]} display concept" loading="lazy"><small>AI display concept</small>${ids.map((id,j)=>`<a style="left:${coords[j][0]}%;top:${coords[j][1]}%" href="/product/${id}" aria-label="${esc(items.get(id).name)}">${j+1}</a>`).join('')}</div>
  <div class="ed-lineup"><h3>${labels[i]}</h3><p>${copy}</p>${ids.map((id,j)=>{const p=items.get(id);return `<a href="/product/${id}"><img alt="" loading="lazy" src="/images/nuobo-v2/products/${id}.webp"><span><b>${j+1}. ${esc(p.name)}</b><small>${esc(p.model)} · ${esc(window.nuSize(p.size))}</small></span>↗</a>`}).join('')}<div><button type="button" class="btn btn-gold" id="ed-set">Add set to quote</button><a href="/inquiry">View quote →</a></div><span role="status"></span></div>`;
  const pins=all('.ed-look a',stage),rows=all('.ed-lineup>a',stage);
  [pins,rows].forEach(nodes=>nodes.forEach((node,k)=>['mouseenter','mouseleave','focus','blur'].forEach(ev=>node.addEventListener(ev,()=>[pins[k],rows[k]].forEach(n=>n.classList.toggle('ed-lit',['mouseenter','focus'].includes(ev)))))));
  $('#ed-set').onclick=()=>{
   try{
    const a=read();for(const id of ids)if(!a.some(row=>String(row.id)===String(id))){
     const p=items.get(id);a.push({id:p.id,name:p.name,model:p.model,size:p.size,image:'/images/nuobo-v2/products/'+id+'.webp',category:p.kind==='CHRISTMAS'?'Christmas':'Halloween',quantity:1});
    }
    localStorage.setItem(bag,JSON.stringify(a));window.dispatchEvent(new StorageEvent('storage',{key:bag}));
    $('#ed-set').textContent='✓ Set in quote';
   }catch{$('[role=status]',stage).textContent='Enable browser storage to add this set.'}
  };
 };
 scenes.forEach(([,title,ids],i)=>{
  if(!ids.every(id=>items.has(id)))return;
  tabs.insertAdjacentHTML('beforeend',`<button type="button" data-look="${i}">${title}</button>`);tabs.lastChild.onclick=()=>show(i);
 });
 if(tabs.firstChild)show(+tabs.firstChild.dataset.look);
 else $('#collections h2').textContent='Collections';
}
const rail=$('.ed-rail nav');
if(rail){
 const select=document.createElement('select');select.setAttribute('aria-label','Buyer center navigation');
 for(const a of all('a',rail))select.add(new Option(a.textContent,a.pathname,false,a.hasAttribute('aria-current')));
 select.onchange=()=>location.assign(select.value);rail.after(select);
}
all('.ed-content .form-group').forEach((el,i)=>{
 const field=$('input',el),label=$('label',el);
 if(field&&label&&!label.htmlFor){if(!field.id)field.id='ed-input-'+i;label.htmlFor=field.id}
});
const signed=!!$('a[aria-label="Buyer account"]'),detail=$('#ed-detail');
const heart=id=>`<button class="ed-heart" type="button" data-save="${id}" aria-pressed="false" aria-label="Save to favorites">${icon('heart')}</button>`;
if(detail)detail.innerHTML=heart(detail.dataset.item)+'<a href="/account/saved">My favorites ↗</a>';
let saved=new Set(),busy=false,loaded=!signed;
const paint=()=>all('.ed-heart').forEach(el=>{
 const yes=saved.has(el.dataset.save),label=yes?'Remove from favorites':'Save to favorites';
 el.ariaPressed=String(yes);el.disabled=busy||!loaded;el.title=label;
 el.setAttribute('aria-label',label+' · '+(el.closest('article')?.querySelector('.card-title')?.textContent||$('.detail-name')?.textContent||''));
 if(detail?.contains(el))el.innerHTML=icon('heart')+(yes?'Saved':'Save design');
});
function decorate(){
 for(const c of all('.product-card:not(.ed-card)')){
  const id=$('a.card-img-link',c)?.pathname.split('/').pop(),type=$('.simple-card-category',c)?.textContent;
  if(!/^\d+$/.test(id)||!type)continue;
  c.classList.add('ed-card',type==='Halloween'?'ed-spice':'ed-pine');
  c.insertAdjacentHTML('beforeend',heart(id));
  $('a.card-img-link',c).insertAdjacentHTML('beforeend',`<span class="ed-kind">${esc(type)}</span>`);
  if([127,143,147,169,20,268,274,275,278,28,283,286,29,294,295,296,302,303,316,338,34,341,78,97].includes(+id))c.classList.add('ed-night');
  const size=$('.simple-card-specs dd',c);
  if(size){const m=size.textContent.match(/^([\d.]+) m tall$/);if(m)size.textContent=m[1]+' m / '+(+m[1]*3.28084).toFixed(1)+' ft';size.insertAdjacentHTML('afterbegin',icon('ruler'))}
 }
 paint();
}
decorate();
if($('#grid'))new MutationObserver(decorate).observe($('#grid'),{childList:true});
let timeout;
function notice(msg,login=false){
 let t=$('#ed-notice');if(!t){t=document.createElement('div');t.id='ed-notice';t.role='status';document.body.append(t)}
 t.innerHTML=esc(msg)+(login?' <a href="/login">Sign in →</a>':'');t.hidden=false;
 clearTimeout(timeout);timeout=setTimeout(()=>t.hidden=true,5000);
}
async function sync(id){
 if(busy)return;
 busy=true;paint();
 const wanted=!saved.has(id);
 try{
  const opts=id?{method:'POST',body:new URLSearchParams({wanted,_csrf:$('meta[name="_csrf"]').content})}:{};
  const r=await fetch('/account/saved/'+(id||'ids'),{...opts,cache:'no-store',headers:{Accept:'application/json'}});
  if(!r.ok||r.redirected)throw Error();
  saved=new Set((await r.json()).map(String));loaded=true;
  if(id){
   notice(wanted?'Saved to favorites':'Removed from favorites');
   if($('#ed-saved')&&!wanted){
    $(`[data-save="${id}"]`)?.closest('article,p')?.remove();
    $('#ed-empty').hidden=!!$('#ed-saved [data-save]');
   }
  }
 }catch{notice('Could not update favorites. Check your sign-in.',true);if(!id)loaded=true}
 finally{busy=false;paint()}
}
if(signed&&($('.ed-heart')||$('#grid')||$('#ed-saved'))){sync();window.addEventListener('pageshow',e=>{if(e.persisted)sync()})}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-save]');if(!b)return;
 if(!signed){notice('Sign in to keep your favorites.',true);return}
 sync(b.dataset.save);
});
if($('#ed-confirm')){
 const confirm=$('#ed-confirm'),password=$('[name="newPassword"]'),f=password.form;
 f.oninput=()=>confirm.setCustomValidity(confirm.value!==password.value?'The passwords do not match.':'');
 $('#ed-reveal').onchange=e=>all('[autocomplete$="-password"]',f).forEach(p=>p.type=e.target.checked?'text':'password');
}
if($('#ed-tools')){
 const rows=all('.order-card-link').map(a=>({a,fields:['.order-no','.order-date','.order-status','.order-total'].map(s=>$(s,a).textContent.trim()).concat(a.dataset.carrier||'',a.dataset.track||'')}));
 const filter=$('#ed-filter'),status=$('#ed-status'),download=$('#ed-export');
 for(const name of new Set(rows.map(r=>r.fields[2])))status.add(new Option(name,name));
 function apply(){
  let count=0;for(const {a,fields:f} of rows){
   a.hidden=!!((status.value&&status.value!==f[2])||!(f[0]+' '+f[5]).toLowerCase().includes(filter.value.toLowerCase().trim()));
   if(!a.hidden)count++;
  }
  $('.account-count-pill').textContent=count+(count===1?' order':' orders');download.disabled=!count;$('#ed-no-results').hidden=count>0;
 }
 filter.oninput=status.onchange=apply;
 download.onclick=()=>{
  const csv=[['Order','Date','Status','Total (USD)','Carrier','Tracking number'],...rows.filter(r=>!r.a.hidden).map(r=>r.fields)];
  const text=csv.map(row=>row.map(v=>'"'+(/^\s*[=+@-]/.test(v)?"'":"")+v.replaceAll('"','""')+'"').join(',')).join('\r\n');
  const a=document.createElement('a');a.download='Nuobo-orders.csv';a.href=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
 };
}
})();
