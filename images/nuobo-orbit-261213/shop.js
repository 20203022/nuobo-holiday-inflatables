'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const modal=$('#modal'), panel=$('#panel'), query=$('#query'), height=$('#height');
const icon=id=>`<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const catalog=[];
const items=[];
for(const el of $('#publishedProducts').content.querySelectorAll('[data-id]')){
 const {id,model,size='',kind,name,photo}=el.dataset;
 const known=+id<=355 && !photo;
 const height=Number((size.match(/\bH(?:eight)?\s*:\s*([\d.]+)/i)||[])[1]) || null;
 const image=known?'/images/nuobo-v2/products/'+id+'.webp':photo&&/^\/(?:uploads|images)\//.test(photo)?photo:'/images/placeholder.svg';
 items.push({id,model,size,category:kind==='CHRISTMAS'?'Christmas':'Halloween',height,name:name||model,image,known});
}
catalog.splice(0,catalog.length,...items);
const product=id=>catalog.find(p=>p.id===String(id));
const photo=p=>!p.known?esc(p.image):`/images/nuobo-v2/products/${p.id}.webp`;
const store='', email='wind1112@foxmail.com';
const embedded=document.documentElement.dataset.integration==='nuobo';
const key='nuoboBulkInquiryProducts';
let selected=[], theme=0, kind='All', full=false, page=1, toastTimer;
const sizes=p=>p.size.startsWith('Height')?`${p.height} m tall`:p.size.replaceAll('M',' m').replaceAll(':', ' ');
function quantity(n){return Math.min(100000,Math.max(1,parseInt(n,10)||1))}
function readBag(){
 try{
  const rows=JSON.parse(localStorage.getItem(key)||'[]');
  selected=rows.filter(p=>p&&product(p.id)).map(p=>({...product(p.id),quantity:quantity(p.quantity)}));
 }catch{selected=[]}
}
readBag();
function notify(text){
 clearTimeout(toastTimer);
 $('#toast').textContent=text;
 toastTimer=setTimeout(()=>$('#toast').textContent='',2400);
}
const has=id=>selected.some(p=>p.id===id);
function refresh(){
 $('#count').textContent=selected.length;$('#count').hidden=!selected.length;
 $$('.add').forEach(b=>{
  const active=has(b.dataset.add);
  b.setAttribute('aria-pressed',active);
  b.setAttribute('aria-label',`${active?'Remove':'Add'} ${product(b.dataset.add).model} ${active?'from':'to'} inquiry`);
  b.innerHTML=icon(active?'check':'plus');
 })
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(selected))}catch{notify('Storage unavailable. Keep this page open.')}
 refresh();
}
function toggle(id){
 const p=product(id);
 if(has(id)){selected=selected.filter(item=>item.id!==id);notify(`${p.model} removed`)}
 else{selected.push({...p,quantity:1});notify(`${p.model} added to inquiry`)}
 save();
}
const scenes=[
 ['Holiday','Inflatables','Christmas','Christmas and Halloween inflatables, designed and manufactured for brands and retailers worldwide.','Explore Products','#catalog','/images/nuobo-global-v5/santa.webp','Campaign illustration based on the Nuobo Candy Cane Santa inflatable'],
 ['Halloween','Inflatables','Halloween','Pumpkin towers, ghosts and oversized characters for outdoor Halloween displays.','Explore Halloween','#halloween','/images/nuobo-global-v5/pumpkins.webp','Campaign illustration based on the Nuobo Stacked Pumpkins inflatable'],
 ['Custom','Inflatables','Custom design','From a first sketch to a retail-ready collection. Develop your own shapes, graphics and packaging with our team.','Explore Customization','#custom','/images/nuobo-signature-261213/studio.webp','Illustration of a custom holiday decoration being sewn']
];
function slide(index){
 theme=(index+scenes.length)%scenes.length;
 const [a,b,t,p,c,link,img,alt]=scenes[theme];
 const hero=$('.hero'),picture=$('#banner');
 $('#first').textContent=a;$('#second').textContent=b;$('#tag').textContent=t;$('#subtitle').textContent=p;
 $('#explore').textContent=c;$('#explore').href=link;
 hero.dataset.theme=theme;if(!window.nuoboOrbit)picture.src=img;picture.alt=alt;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  $('.copy').animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:480,easing:'ease-out'});
  if(!window.nuoboOrbit)picture.animate([{opacity:0},{opacity:1}],{duration:560});
 }
 $$('[data-slide]').forEach((el,i)=>el.setAttribute('aria-pressed',i===theme));
}
$('#xcount').textContent=catalog.filter(p=>p.category==='Christmas').length+' designs';
$('#hcount').textContent=catalog.filter(p=>p.category==='Halloween').length+' designs';
window.nuoboStage={show:slide,current:()=>theme};
const picks=[334,289,354,347,313,297,351,322,350,326,348,333];
const spooky=[115,108,111,114,85,105,71,70];
function display(){
 $('#collectionTitle').textContent=full?'Product Catalog':'Featured Designs';
 $('#finder').hidden=!full;
 $$('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===kind));
 const words=query.value.toLowerCase().trim().replace(/(\d)\s*(metres?|meters?|m)\b/g,'$1m').split(/\s+/);
 const matches=catalog.filter(p=>{
  const h=p.height;
  if(kind!=='All'&&kind!==p.category)return false;
  if(!full)return true;
  if(height.value&&!({low:h && h<1.8,mid:h>=1.8&&h<=2.4,high:h>2.4})[height.value])return false;
  const terms=[p.model,p.category,p.name,p.size,`${h}m`,'inflatable'].join(' ').toLowerCase();
  return words.every(w=>terms.includes(w));
 });
 const order=kind==='All'?[picks[0],spooky[0],picks[1],picks[2],spooky[1],picks[3],picks[4],spooky[2]]:kind==='Christmas'?picks:spooky;
 const results=full?matches.slice((page-1)*12,page*12):[...new Set([...order.map(product).filter(p=>matches.includes(p)),...matches])].slice(0,8);
 $('#total').textContent=`${matches.length} model${matches.length===1?'':'s'}`;
 $('#grid').innerHTML=results.map(p=>`<article class="card">
 <button class="open-product" data-product="${p.id}"><span class="pic"><img src="${photo(p)}" loading="lazy" alt="${p.category} inflatable"></span><strong>${esc(p.name)}</strong><span class="meta">${esc(p.model)} · ${p.height?p.height+' m':'Ask for size'}</span></button>
 <button class="icon add" data-add="${p.id}"></button></article>`).join('')||`<div class="empty"><p>No models match these filters.</p><button class="btn outline" data-action="reset">Reset Filters</button></div>`;
 const pages=Math.ceil(matches.length/12);
 const start=Math.max(1,Math.min(page-1,pages-2));
 const numbers=Array.from({length:Math.min(3,pages)},(_,i)=>start+i);
 $('#more').innerHTML=!full?`<button class="btn outline" data-action="browse">View All ${kind==='All'?'':kind+' '}Products</button>`:
 pages<=1?'':`<button aria-label="Previous page" data-page="${page-1}" ${page===1?'disabled':''}>‹</button>`+
 (start>1?`<button data-page="1">1</button><span>…</span>`:'')+
 numbers.map(n=>`<button data-page="${n}" aria-current="${n===page}">${n}</button>`).join('')+
 (numbers.at(-1)<pages?`<span>…</span><button data-page="${pages}">${pages}</button>`:'')+
 `<button aria-label="Next page" data-page="${page+1}" ${page===pages?'disabled':''}>›</button>`;
 refresh();
}
function jump(target){$(target)?.scrollIntoView({block:'start'})}
function browse(k='All',focus=false){
 full=true;kind=k;page=1;query.value='';height.value='';
 display();jump('#products');
 if(focus) query.focus({preventScroll:true});
}
function navigate(hash){
 const cats={'#catalog':'All','#christmas':'Christmas','#halloween':'Halloween'};
 if(cats[hash])browse(cats[hash]);
 else if(hash==='#products')jump('#products');
 else if(['#home','#collections','#global','#custom','#about','#contact','#faq',''].includes(hash)){
  if(!hash||hash==='#home'){kind='All';full=false;page=1;display();slide(0)}
  jump(hash||'#home');
 }
}
function go(hash){
 if(location.hash!==hash)history.pushState({},'',hash);
 navigate(hash);
}
window.addEventListener('popstate',()=>navigate(location.hash));
function show(title,html,type=''){
 $('#modalTitle').textContent=title;
 modal.className=type;panel.innerHTML=html;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;$('.modal-top button').focus({preventScroll:true});
}
modal.addEventListener('close',()=>{panel.innerHTML=''});
modal.addEventListener('click',e=>{
 if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}
});
function detail(id){
 const p=product(id);
 show(p.name,`<div class="item-detail"><div class="pic"><img src="${photo(p)}" alt="${esc(p.name)}"></div><div>
 <div class="eyebrow">${p.category}</div><h3 style="margin-top:14px">${esc(p.model)}</h3>
 <p>${p.height?esc(sizes(p))+' · '+(p.height*3.28084).toFixed(1)+' ft tall':esc(p.size||'Size on request')}</p>
 <p>Ask about wholesale pricing, minimum quantity and lead time for your market.</p>
 <button class="btn red" data-order="${id}">${has(id)?'Review Inquiry':'Add to Inquiry'}</button><br>
 <a class="link" href="${store}/product/${id}" target="_blank" rel="noopener">View full product details</a></div></div>`);
}
function video(){
 show('Nuobo product film',`<video controls autoplay playsinline poster="/images/nuobo-v2/media/workshop-film.webp" src="/videos/nuobo-product-display.mp4"></video><p class="hint" hidden>Video unavailable. <a class="link" href="/videos/nuobo-product-display.mp4" target="_blank" rel="noopener">Open the film on Nuobo</a></p>`, 'video');
 $('video').addEventListener('error',()=>$('.video .hint').hidden=false);
}
function renderItems(){
 $('#items').innerHTML=selected.map(p=>`<div class="item"><img src="${photo(p)}" alt=""><div><strong>${esc(p.name)}</strong><span class="meta">${esc(p.model)}</span></div>
 <div class="quantity"><button type="button" data-adjust="-1" data-id="${p.id}" aria-label="Decrease ${esc(p.model)}">−</button>
 <input type="number" min="1" max="100000" data-qty="${p.id}" aria-label="${esc(p.model)} quantity" value="${p.quantity}">
 <button type="button" data-adjust="1" data-id="${p.id}" aria-label="Increase ${esc(p.model)}">+</button></div>
 <button class="icon" data-remove="${p.id}" aria-label="Remove ${esc(p.model)}">${icon('close')}</button></div>`).join('');
 $('#addmore').textContent=selected.length?'Add More Products':'Browse Products';
 $('#export').hidden=!selected.length;
 if($('#note'))$('#note').required=!selected.length;
 $('#feedback').textContent='';
 if($('#draft'))$('#draft').hidden=true;
}
let draft={},customDraft=false;
function quote(custom=customDraft){
 customDraft=custom;
 show(custom?'Custom project inquiry':'Request a Quote',
 `<p class="hint">Choose a quantity for each design or describe a custom project.</p>
 <div id="items"></div><div class="selection"><button id="addmore" data-action="more" class="link"></button><button id="export" class="link" data-action="export">Download CSV</button></div>
 <form class="form" id="quoteForm"><label>Your name<input autocomplete="name" name="buyer" required maxlength="90"></label>
 <label>Business email<input autocomplete="email" name="email" type="email" required maxlength="150"></label>
 <label>Company (optional)<input autocomplete="organization" name="company" maxlength="150"></label>
 <label>Destination<input autocomplete="country-name" name="market" placeholder="City, country" required maxlength="150"></label>
 <label class="wide">Project details<textarea id="note" name="note" rows="3" maxlength="3000" placeholder="${custom?'Describe your design, dimensions, quantity and packaging.':'Delivery date, quantity, plug type or custom requests'}"></textarea></label>
 <p class="wide">Send your model list and contact details directly to Nuobo sales.</p>
 <button class="btn red" type="submit">Send Inquiry</button><button class="btn outline" type="button" data-action="copy">Copy Inquiry</button>
 <p role="status" class="wide" id="feedback"></p><textarea id="draft" class="wide" aria-label="Inquiry text" rows="6" hidden readonly></textarea>
 ${embedded?'<a href="/inquiry" class="link wide" id="serverQuote">Use the store form with selected models</a>':'<a class="link wide" target="_blank" rel="noopener" href="/contact">Open Nuobo contact form to paste your inquiry</a>'}</form>`);
 renderItems();
 const form=$('#quoteForm');
 for(const key of Object.keys(draft))if(form.elements.namedItem(key))form.elements.namedItem(key).value=draft[key];
 const text=()=>{
  const info=Object.fromEntries(new FormData(form));
  return ['Hello Nuobo,','Please quote pricing, minimum quantities and lead times for the following request.',...selected.map(p=>`${p.model} | ${p.name} | ${p.quantity} pcs`),info.note.trim(),`Destination: ${info.market}`,info.company,info.buyer,info.email].filter(Boolean).join('\n');
 };
 const fallback=(body,msg)=>{
  $('#feedback').textContent=msg;
  $('#draft').hidden=false;$('#draft').value=body;$('#draft').select();
 };
 form.addEventListener('submit',e=>{
  e.preventDefault();
  const body=text();
  const csrf=document.querySelector('meta[name="_csrf"]').content;
  const parameter=document.querySelector('meta[name="_csrf_parameter"]').content;
  if(!csrf || !parameter) return fallback(body,'Reload this page to reconnect to the store, or copy your request to the contact form.');
  const post=document.createElement('form');
  post.action='/contact';
  post.method='post';
  const add=(name,value)=>{
    const field=document.createElement('input');
    field.type='hidden';field.name=name;field.value=value;
    post.append(field);
  };
  add(parameter,csrf);
  const data=new FormData(form);
  add('name',data.get('buyer'));add('email',data.get('email'));
  add('country',data.get('market'));add('company',data.get('company'));
  add('message',data.get('note').trim()||'Please quote pricing, minimum quantities and lead times.');
  add('productInquiry',String(selected.length>0));
  add('returnToInquiry',String(selected.length>0));
  for(const p of selected){add('productIds',p.id);add('productQuantities',p.quantity)}
  document.body.append(post);
  form.querySelector('[type=submit]').disabled=true;
  draft={};customDraft=false;post.submit();
 });
 form.querySelector('[data-action=copy]').onclick=async()=>{
  const body=text();
  try{await navigator.clipboard.writeText(body);$('#feedback').textContent='Inquiry copied. Paste it into your email or the contact form.'}
  catch{fallback(body,'Select and copy the inquiry below.')}
 };
 form.oninput=()=>{draft=Object.fromEntries(new FormData(form));$('#draft').hidden=true;$('#feedback').textContent=''};
}
function csv(){
 const rows=[['Model','Design','Holiday','Size','Quantity'],...selected.map(p=>[p.model,p.name,p.category,p.size,p.quantity])];
 const data=rows.map(row=>row.map(cell=>'"'+String(cell).replace(/^[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n');
 const url=URL.createObjectURL(new Blob(['\ufeff'+data],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='Nuobo-inquiry.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function updateQty(id,n){
 const item=selected.find(p=>p.id===id);
 if(!item)return;
 item.quantity=quantity(n);save();
 const input=$(`[data-qty="${id}"]`);
 if(input)input.value=item.quantity;
 $('#draft').hidden=true;$('#feedback').textContent='';
}
document.addEventListener('change',e=>{
 const id=e.target.dataset.qty;if(id)updateQty(id,e.target.value);
});
function menu(open){
 $('#nav').classList.toggle('visible',open);
 $('#menu').setAttribute('aria-expanded',open);
}
function categories(open){
 $('#categories').hidden=!open;
 $('#categoryButton').setAttribute('aria-expanded',open);
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){categories(false);menu(false)}});
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a');
 if(!e.target.closest('.nb-drop')||el?.matches('a'))categories(false);
 if(!e.target.closest('header')||el?.matches('a'))menu(false);
 if(!el)return;
 if(el.id==='menu')return menu(!$('#nav').classList.contains('visible'));
 if(el.id==='categoryButton')return categories($('#categories').hidden);
 if(el.matches('a[href^="#"]')){
  e.preventDefault();go(el.hash);return;
 }
 const d=el.dataset;
 if(d.action && el.matches('a'))e.preventDefault();
 if(d.slide!==undefined){if(window.nuoboOrbit)window.nuoboOrbit.select(+d.slide);else slide(+d.slide)}
 if(d.step)slide(theme+Number(d.step));
 if(d.kind){kind=d.kind;page=1;display()}
 if(d.page){page=+d.page;display();jump('#products')}
 if(d.product)detail(d.product);
 if(d.add)toggle(d.add);
 if(d.order){if(!has(d.order))toggle(d.order);quote()}
 if(d.adjust)updateQty(d.id,selected.find(p=>p.id===d.id).quantity+Number(d.adjust));
 if(d.remove){toggle(d.remove);renderItems()}
 switch(d.action){
 case 'search':menu(false);go('#catalog');query.focus({preventScroll:true});break;
 case 'browse':go(kind==='All'?'#catalog':'#'+kind.toLowerCase());break;
 case 'reset':browse();break;
 case 'video':video();break;
 case 'close':modal.close();break;
 case 'quote':menu(false);quote();break;
 case 'custom':quote(true);break;
 case 'more':modal.close();if(full)jump('#products');else go('#catalog');break;
 case 'export':csv();break;
 }
});
query.oninput=height.onchange=()=>{page=1;display()};
window.addEventListener('storage',e=>{if(e.key===key){readBag();refresh();if($('#items'))renderItems()}});
window.addEventListener('pageshow',()=>{readBag();refresh();if($('#items')){renderItems();$('#quoteForm [type=submit]').disabled=false}});
function updateNav(){
 const section=['contact','about','custom','products'].find(id=>$('#'+id).getBoundingClientRect().top<120);
 const current=window.scrollY+innerHeight>=document.documentElement.scrollHeight-3?'contact':section||'home';
 $$('#nav>a,#categoryButton').forEach(b=>b.classList.toggle('current',current==='products'?b.id==='categoryButton':(current==='home'?b.getAttribute('href')==='/':b.hash==='#'+current)));
}
window.addEventListener('scroll',updateNav,{passive:true});
display();
if(location.hash==='#quote')quote();else if(location.hash)navigate(location.hash);
updateNav();
