(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const paths={eye:'M2 12Q12-4 22 12 12 28 2 12M15.2 12a3.2 3.2 0 1 1-6.4 0 3.2 3.2 0 1 1 6.4 0',compare:'M3 7h17l-4-4M21 17H4l4 4',close:'M5 5l14 14M19 5 5 19',plus:'M12 5v14M5 12h14',tick:'m4 12 5 5L20 6',height:'M7 3h10M7 21h10M12 6v12M9 9l3-3 3 3m-6 6 3-3',arrow:'M4 12h16m-6-6 6 6-6 6',bag:'M4 7h16l1 14H3zM8 9V6a4 4 0 0 1 8 0v3',up:'M12 20V4m-7 7 7-7 7 7'};
const icon=k=>`<svg class="sx-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`;
const button=(action,name,style='',label='')=>`<button type="button" class="sx-btn ${style}" data-sx="${action}"${label?` aria-label="${esc(label)}"`:''}>${name}</button>`;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const go=el=>el.scrollIntoView({behavior:motion.matches?'instant':'smooth',block:'start'});
const storage=(key,def)=>{try{return localStorage.getItem(key)||def}catch{return def}};
function persist(k,v){try{localStorage.setItem(k,v);return true}catch{return false}}
const store='nuoboBulkInquiryProducts',ck='nuoboCompare-v1',unitKey='nuoboMeasure-v1';
const cleanSku=s=>s.toLowerCase().replace(/[\s_-]+/g,'');
const aliases={xmas:'christmas',snowmen:'snowman',trees:'tree',santas:'santa',arches:'arch',archways:'arch',archway:'arch',ghosts:'ghost',pumpkins:'pumpkin',cats:'cat',witches:'witch',inflatable:'',inflatables:'',decorations:'',decoration:''};
function matcher(raw){
 const sku=cleanSku(raw),q=raw.toLowerCase().trim().replace(/\bsanta\s+claus\b/g,'santa').replace(/\bx-mas\b/g,'christmas');
 const m=!sku.startsWith('qm')&&q.match(/(?:^|[^\p{L}\d.])(\d{1,4}(?:\.\d{1,3})?)\s*[- ]?\s*(feet\b|foot\b|ft\b|['′]|metres?\b|meters?\b|m\b)/iu);
 const words=(m?q.replace(m[0],' '):q).split(/[^\p{L}\p{N}.]+/u).map(w=>Object.hasOwn(aliases,w)?aliases[w]:w).filter(Boolean);
 return p=>{
  if(!m&&sku&&cleanSku(p.model).includes(sku))return true;
  if(sku.startsWith('qm'))return false;
  if(m){
   const amt=+m[1],ft=p.height/.3048;
   if(!p.height||(m[2].startsWith('m')?Math.abs(p.height-amt)>.001:Number.isInteger(amt)?Math.round(ft)!==amt:Math.abs(ft-amt)>.050001))return false;
  }
  const hay=[p.name,p.model,p.category].join(' ').toLowerCase();
  return words.every(w=>hay.includes(w));
 };
}
let last,match;
window.nuoboFind=(p,q)=>{if(last!==q){last=q;match=matcher(q)}return match(p)};
const template=$('#shop-data,#publishedProducts');
const products=new Map();
if(template)for(const node of all('i[data-id]',template.content)){
 const {id,model,size='',kind,name,price,stock,photo}=node.dataset;
 if(!/^\d+$/.test(id))continue;
 const image=+id<=355&&!photo?`/images/nuobo-v2/products/${id}.webp`:/^\/(?:images|uploads)\//.test(photo)?photo:'/images/placeholder.svg';
 products.set(id,{id,model,size,name,price,stock:+stock,category:kind==='CHRISTMAS'?'Christmas':'Halloween',image,height:+size.match(/\bH(?:eight)?\s*:\s*([\d.]+)/i)?.[1]||null});
}
let unit=storage(unitKey,'m')==='ft'?'ft':'m',picks=[],modal,tray,live,detail,quantity,volume,bar,toastTimer;
const addHtml=(el,html)=>el.insertAdjacentHTML('beforeend',html);
function readPicks(){
 try{picks=[...new Set(JSON.parse(storage(ck,'[]')).map(String))].filter(id=>products.has(id)).slice(0,3)}catch{picks=[]}
}
function readBag(){
 const rows=JSON.parse(localStorage.getItem(store)||'[]');
 if(!Array.isArray(rows))throw Error();
 return rows;
}
function count(id){
 try{return +readBag().find(r=>String(r.id)===id)?.quantity||0}catch{return 0}
}
const length=(n,u=unit)=>u==='ft'?`${(n/.3048).toFixed(1)} ft`:`${+n.toFixed(3)} m`;
const height=(p,u=unit)=>p.height?length(p.height,u):'Size on request';
function dimensions(p,u=unit){
 const values=Array.from(p.size.matchAll(/\b([LWH]):\s*([\d.]+)\s*M/gi));
 if(values.length===3)return values.map(m=>length(+m[2],u).split(' ')[0]).join(' × ')+' '+u+' (L × W × H)';
 return p.height?height(p,u)+' tall':p.size||'Size on request';
}
const pic=p=>`<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" decoding="async">`;
function notice(msg,link=false){
 clearTimeout(toastTimer);
 live.innerHTML=esc(msg)+(link?' <a href="/inquiry">View quote →</a>':'');live.hidden=false;
 toastTimer=setTimeout(()=>live.hidden=true,4500);
}
function save(rows,replace=false){
 try{
  const list=readBag();
  for(const [p,n]of rows){
   const old=list.find(r=>String(r.id)===p.id);
   if(!old)list.push({...p,quantity:n});
   else if(replace)Object.assign(old,p,{quantity:n});
  }
  localStorage.setItem(store,JSON.stringify(list));
  window.dispatchEvent(new StorageEvent('storage',{key:store}));
  return true;
 }catch{
  const err='Unable to save. Please enable browser storage.';
  if(modal?.open)$('.sx-message',modal).textContent=err;else notice(err);return false;
 }
}
function setUnit(next){
 unit=next==='ft'?'ft':'m';
 all('[data-sx^="unit:"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sx==='unit:'+unit)));
 all('[data-sx-height]').forEach(el=>el.textContent=height(products.get(el.dataset.sxHeight)));
 all('[data-sx-size]').forEach(el=>el.textContent=dimensions(products.get(el.dataset.sxSize)));
 all('.dimension select option').forEach((o,i)=>o.textContent=(unit==='ft'?['All sizes','< 2 m (≈ 6.6 ft)','2–2.99 m (≈ 6.6–9.8 ft)','3 m+ (≈ 9.8 ft+)']:['All sizes','< 2 m','2–2.99 m','3 m+'])[i]||o.textContent);
 all('#height option').forEach((o,i)=>o.textContent=(unit==='ft'?['All heights','Under 5.9 ft','5.9 to 7.9 ft','Over 7.9 ft']:['All heights','Under 1.8 m','1.8 to 2.4 m','Over 2.4 m'])[i]||o.textContent);
}
const switcher=`<div class="sx-units" role="group" aria-label="Height units">${button('unit:m','m','','Metres')}${button('unit:ft','ft','','Feet')}</div>`;
const compareButton=p=>button('pick:'+p.id,icon('compare')+'<span>Compare</span>','sx-pick','Compare '+p.model);
function cards(){
 all('.product-card:not(.sx-card)').forEach(card=>{
  const link=$('.card-img-link',card),id=link?.pathname.split('/').pop(),p=products.get(id);if(!p)return;
  card.classList.add('sx-card');
  const category=$('.ed-kind',card);
  if(category)category.remove();
  if(p.height)addHtml(link,`<span class="sx-height">${icon('height')}<span data-sx-height="${id}">${height(p)}</span></span>`);
  addHtml(card,button('quick:'+id,icon('eye')+'<span>Quick view</span>','sx-eye','Quick view '+p.name+' '+p.model));
  const specs=$('.simple-card-specs',card);
  const strip=`<div class="sx-strip"><span>${p.category}</span>${compareButton(p)}</div>`;
  if(specs&&p.height)specs.outerHTML=strip;
  else if($('.card-body',card))addHtml($('.card-body',card),strip);
  const b=$('.bulk-inquiry-add',card);
  if(b)b.title='Add one to your quote list';
 });
 updateCompare();
}
let tucked=false;
function updateCompare(){
 for(const el of all('.sx-pick')){
  const active=picks.includes(el.dataset.sx.split(':')[1]);
  el.setAttribute('aria-pressed',String(active));
  $('span',el).textContent=active?'Selected':'Compare';
 }
 tray.hidden=!picks.length;
 document.body.classList.toggle('sx-comparing',!!picks.length);
 tray.classList.toggle('sx-mini',tucked);
 if(tucked){
  tray.innerHTML=button('expand',icon('compare')+' '+picks.length+'/3','sx-main','Expand comparison');
  return;
 }
 tray.innerHTML=button('fold',icon('arrow'),'sx-fold','Minimize comparison')+picks.map(id=>button('pick:'+id,pic(products.get(id))+`<b>×</b>`,'sx-chip','Remove '+products.get(id).model+' from comparison')).join('')+
 button('clear','Clear','sx-clear')+button('compare',`Compare ${picks.length}/3 ${icon('arrow')}`,'sx-main');
}
function toggle(id){
 tucked=false;
 if(picks.includes(id))picks=picks.filter(i=>i!==id);
 else if(picks.length===3){
  const message='Up to 3 designs. Remove one to compare another.';
  if(modal.open)$('.sx-message',modal).textContent=message;else notice(message);return;
 }else picks.push(id);
 persist(ck,JSON.stringify(picks));updateCompare();
}
let previousFocus;
function popup(title,content,actions,style=''){
 if(!modal.open)previousFocus=document.activeElement;
 modal.className='sx-dialog '+style;
 modal.innerHTML=`<div class="sx-head"><strong id="sx-title">${title}</strong>${button('close',icon('close'),'sx-x','Close')}</div><div class="sx-body">${content}</div><p class="sx-message" role="status"></p><div class="sx-footer">${actions}</div>`;
 if(!modal.open)modal.showModal();
 $('.sx-x',modal).focus({preventScroll:true});
 updateCompare();
}
const looks=[['winter','Winter garden',[334,271,289]],['autumn','Halloween porch',[111,115,97]],['entry','Market entrance',[351,355,284]]];
const more=p=>`<a class="sx-link" href="/product/${p.id}">Full details ${icon('arrow')}</a>`;
function quick(id){
 const p=products.get(id);if(!p)return;
 const n=count(id),s=looks.find(a=>a[2].includes(+id));
 popup('Quick view',`<div class="sx-quick"><div class="sx-media">
 <div class="sx-art ${p.category}">${pic(p)}</div>
 ${s?`<div class="sx-views">${button('photo','Product photo')}${button('scene:'+s[0],'In a display')}</div>`:''}</div>
 <div class="sx-copy"><small>${esc(p.model)}</small><h2>${esc(p.name)}</h2>
 <p class="sx-price"><b>${p.price?'$'+esc(p.price):'On request'}</b> Retail · USD</p>
 <dl><dt>Height</dt><dd>${p.height?`${height(p,'m')} / ${height(p,'ft')}`:'On request'}</dd>
 ${p.size.includes('L:')?`<dt>L × W × H</dt><dd>${esc(dimensions(p).split(' (')[0])}</dd>`:''}<dt>Collection</dt><dd>${p.category}</dd><dt>Ready stock</dt><dd>${p.stock} units</dd></dl>
 <p>Enter your full wholesale quantity, even if it exceeds ready stock.</p>
 <div class="sx-row">${compareButton(p)}${more(p)}</div></div></div>`,
 `<label>Qty <input type="number" inputmode="numeric" id="sx-qty" min="1" max="100000" value="${detail?.id===id?quantity.value:n||1}" required></label>${button('quote:'+id,(n?'Update quote':'Add to quote')+icon('arrow'),'sx-main')}`);
 if(s)$('[data-sx="photo"]',modal).setAttribute('aria-pressed','true');
}
function photoMode(file){
 const art=$('.sx-art',modal);
 art.classList.toggle('scene',!!file);
 if(file&&!$('.sx-scene',art))addHtml(art,`<div class="sx-scene"><img src="/images/nuobo-edit-1213/${file}.webp" alt="Illustrated display"><span>AI display concept</span></div>`);
 all('.sx-views button',modal).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sx===(file?'scene:'+file:'photo'))));
}
function compare(){
 if(picks.length<2){notice('Select one more design to compare.');return}
 popup('Compare designs',`<div class="sx-matrix" style="--cols:${picks.length}">${picks.map(id=>{
 const p=products.get(id);
 return `<article><a href="/product/${id}">${pic(p)}<strong>${esc(p.name)}</strong></a><small>${esc(p.model)}</small><p>${p.height?height(p,'m')+' / '+height(p,'ft'):'Size on request'}</p><b>${p.price?'$'+esc(p.price):'On request'}</b><small>Retail · USD</small><div>${p.stock} in stock</div><label>Qty<input type="number" inputmode="numeric" min="1" max="100000" required value="${count(id)||1}" data-sx-line="${id}" aria-label="${esc(p.model)} quantity"></label></article>`;
 }).join('')}</div>`,`<a class="sx-link" href="/inquiry">View quote</a>${button('group',`Add ${picks.length} to quote ${icon('arrow')}`,'sx-main')}`,'sx-table');
}
function valid(input){return input&&input.reportValidity()}
function added(rows){
 if(!save(rows,true))return;
 if(detail&&rows.some(([p])=>p.id===detail.id)){quantity.value=count(detail.id);syncVolume()}
 if(modal.open)modal.close();
 notice(rows.length===1?`${rows[0][0].model} · ${rows[0][1]} units saved`:`${rows.length} designs saved`,true);
}
function syncVolume(){
 if(!quantity)return;
 const q=+quantity.value,over=q>detail.stock,cart=$('[type=submit]',quantity.form),hint=$('.shop-stock');
 if(cart)cart.disabled=over||!quantity.validity.valid;
 hint.hidden=!over;
 hint.textContent=over?`Only ${detail.stock} in stock for the cart. You can request a quote for all ${q}.`:'';
 const n=count(detail.id),same=q===n&&n>0;
 volume.textContent=same?'View quote':n?'Update quote':'Add to quote';
 volume.classList.toggle('is-selected',same);
 volume.removeAttribute('aria-pressed');
 const field=$('input',bar);
 if(field!==document.activeElement)field.value=quantity.value;
 $('button',bar).textContent=volume.textContent;
}
function setupDetail(){
 quantity=$('.detail-qty-input');volume=$('[data-volume]');
 if(!quantity||!volume)return;
 const current=count(detail.id);if(current)quantity.value=current;
 if(!detail.stock)quantity.form.addEventListener('submit',e=>e.preventDefault(),true);
 addHtml($('#ed-detail'),compareButton(detail)+switcher);
 const size=$('.nb-size');
 if(size)size.dataset.sxSize=detail.id;
 addHtml(document.body,`<div class="sx-dock"><a href="/inquiry" aria-label="View quote list">${icon('bag')}</a><label>Qty<input type="number" min="1" max="100000" value="${quantity.value}" inputmode="numeric" required></label>${button('direct','Add to quote','sx-main')}</div>`);
 bar=$('.sx-dock');
 document.body.classList.add('sx-detail-page');
 const field=$('input',bar);
 field.addEventListener('input',()=>{quantity.value=field.value;quantity.dispatchEvent(new Event('input',{bubbles:true}));syncVolume()});
 quantity.addEventListener('input',syncVolume);
 quantity.addEventListener('change',syncVolume);
 $('.detail-qty-controls').addEventListener('click',syncVolume);
 const send=input=>{
  if(!valid(input))return;
  if(count(detail.id)===+input.value){location.assign('/inquiry');return}
  added([[detail,+input.value]]);
 };
 tasks.direct=()=>send(field);
 volume.addEventListener('click',()=>send(quantity));
 quantity.form.addEventListener('submit',e=>{
  if(+quantity.value>detail.stock){e.preventDefault();syncVolume()}
 },true);
 if(current)quantity.dispatchEvent(new Event('change',{bubbles:true}));
 syncVolume();
}
const tasks={
 unit:v=>{setUnit(v);persist(unitKey,v)},quick,pick:toggle,compare,photo:()=>photoMode(),scene:photoMode,
 fold:()=>{tucked=true;updateCompare();$('button',tray).focus({preventScroll:true})},
 expand:()=>{tucked=false;updateCompare();$('button',tray).focus({preventScroll:true})},
 clear:()=>{tucked=false;picks=[];persist(ck,'[]');updateCompare()},
 close:()=>modal.close(),
 group:()=>{const inputs=all('[data-sx-line]',modal);if(inputs.length&&inputs.every(valid))added(inputs.map(el=>[products.get(el.dataset.sxLine),+el.value]))},
 quote:id=>{const field=$('#sx-qty');if(valid(field))added([[products.get(id),+field.value]])},
 top:()=>window.scrollTo({top:0,behavior:motion.matches?'instant':'smooth'})
};
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-sx]');if(!b)return;
 const [k,v]=b.dataset.sx.split(':');if(Object.hasOwn(tasks,k))tasks[k](v);
});
function setupSuggest(){
 const input=$('.simple-catalog-search input[name=q]');if(!input)return;
 const wrap=input.parentElement;wrap.classList.add('sx-search');
 const placeholder=()=>{input.placeholder=innerWidth<560?'Name, SKU, ft':'Name, model or height'};
 placeholder();window.addEventListener('resize',placeholder);
 addHtml(wrap,'<div class="sx-options" id="sx-options" role="listbox" aria-label="Matching products" hidden></div>');
 const box=$('#sx-options');
 input.setAttribute('role','combobox');input.setAttribute('aria-autocomplete','list');input.setAttribute('aria-controls',box.id);
 let timer,ctrl,active=-1,stamp=0;
 function close(){
  stamp++;clearTimeout(timer);ctrl?.abort();active=-1;
  box.hidden=true;box.replaceChildren();input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');
 }
 close();
 input.addEventListener('input',()=>{
  close();
  const q=input.value.trim(),key=stamp;if(q.length<2)return;
  timer=setTimeout(async()=>{
   ctrl=new AbortController();
   try{
    const res=await fetch('/api/search-suggestions?q='+encodeURIComponent(q),{signal:ctrl.signal});
    if(!res.ok)return;
    const data=await res.json();
    if(stamp!==key||document.activeElement!==input)return;
    const results=data.map(v=>products.get(String(v.id))).filter(Boolean);
    box.innerHTML=results.map((p,i)=>`<a aria-label="${esc(p.name)} · ${esc(p.model)} · ${height(p)}" role="option" aria-selected="false" id="sx-opt-${i}" href="/product/${p.id}">${pic(p)}<span><b>${esc(p.name)}</b><small>${esc(p.model)} · ${height(p)}</small></span></a>`).join('');
    box.hidden=!results.length;input.setAttribute('aria-expanded',String(!!results.length));
   }catch{}
  },180);
 });
 input.addEventListener('keydown',e=>{
  if(box.hidden)return;
  const links=all('a',box);
  if(e.key==='Escape'){close();return}
  if(e.key==='Enter'&&active>=0){e.preventDefault();links[active].click();return}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  e.preventDefault();
  active=(active<0&&e.key==='ArrowUp')?links.length-1:(active+(e.key==='ArrowDown'?1:-1)+links.length)%links.length;
  links.forEach((a,i)=>a.setAttribute('aria-selected',String(active===i)));
  input.setAttribute('aria-activedescendant',links[active].id);links[active].scrollIntoView({block:'nearest'});
 });
 input.addEventListener('blur',e=>{if(!wrap.contains(e.relatedTarget))setTimeout(()=>{if(!wrap.contains(document.activeElement))close()},150)});
 document.addEventListener('pointerdown',e=>{if(!wrap.contains(e.target))close()});
 wrap.addEventListener('focusout',e=>{if(e.relatedTarget&&!wrap.contains(e.relatedTarget))close()});
 const applied=$('.nb-applied');
 if(applied&&/\d\s*[- ]?\s*(feet\b|ft\b|foot\b|['′])/i.test(input.value)){
  addHtml(applied,'<span>Height is rounded to the nearest foot for whole-foot searches.</span>');
 }
}
function polish(){
 document.body.classList.add('sx-ready');
 const top=document.createElement('button');
 top.className='sx-top';top.dataset.sx='top';top.type='button';top.setAttribute('aria-label','Back to top');top.innerHTML=icon('up');top.hidden=true;document.body.append(top);
 const scroll=()=>{const hide=window.scrollY<Math.max(740,innerHeight*1.05);if(hide!==top.hidden)top.hidden=hide};
 window.addEventListener('scroll',scroll,{passive:true});scroll();
 if(!motion.matches&&window.IntersectionObserver){
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(!e.isIntersecting)return;
   observer.unobserve(e.target);
   if(!motion.matches)e.target.animate([{opacity:.55,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:340,easing:'ease-out'});
  }),{rootMargin:'0px 0px 25px 0px'});
  all('.ed-box,.hb-card,.ed-metrics,.nu-facility,.about-stat,.about-capability-card,.contact-point,.home-media-photos figure,.detail-related-section,#ed-stage,.cart-summary-card,.inquiry-form-card').forEach(el=>observer.observe(el));
 }
}
function init(){
 polish();
 if(!template)return;
 readPicks();
 addHtml(document.body,`<aside class="sx-tray" aria-label="Compare selected products" hidden></aside><dialog class="sx-dialog" aria-labelledby="sx-title"></dialog><div class="sx-live" role="status" hidden></div>`);
 tray=$('.sx-tray');modal=$('.sx-dialog');live=$('.sx-live');
 modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
 modal.addEventListener('close',()=>previousFocus?.isConnected&&previousFocus.focus({preventScroll:true}));
 const heading=$('#ed-saved')?$('.ed-content>.ed-heading'):$('#products .row>div:first-child,.catalog-heading');
 if(heading)addHtml(heading,switcher);
 detail=products.get($('#ed-detail')?.dataset.item);
 if(detail)setupDetail();
 cards();setUnit(unit);setupSuggest();
 if($('#grid'))new MutationObserver(cards).observe($('#grid'),{childList:true});
 window.addEventListener('storage',e=>{
  if(e.key===ck||e.key===null){readPicks();updateCompare();if(modal.open&&modal.classList.contains('sx-table'))modal.close()}
  if(e.key===unitKey)setUnit(storage(unitKey,'m'));
  if(e.key===store&&detail&&quantity)syncVolume();
 });
 window.addEventListener('pageshow',e=>{
  if(e.persisted){readPicks();updateCompare();setUnit(storage(unitKey,'m'));if(detail)syncVolume()}
 });
}
if(document.readyState==='loading'||document.readyState==='interactive')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
