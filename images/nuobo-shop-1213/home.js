'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const modal=$('#modal'), panel=$('#panel'), query=$('#query'), height=$('#height');
const icon=id=>`<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const catalog=[];
const items=[];
for(const el of $('#publishedProducts').content.querySelectorAll('[data-id]')){
 const {id,model,size='',kind,name,photo,price,stock}=el.dataset;
 const known=+id<=355 && !photo;
 const height=Number((size.match(/\bH(?:eight)?\s*:\s*([\d.]+)/i)||[])[1]) || null;
 const image=known?'/images/nuobo-v2/products/'+id+'.webp':photo&&/^\/(?:uploads|images)\//.test(photo)?photo:'/images/placeholder.svg';
 items.push({id,model,size,price,stock,category:kind==='CHRISTMAS'?'Christmas':'Halloween',height,name:name||model,image,known});
}
catalog.splice(0,catalog.length,...items);
const product=id=>catalog.find(p=>p.id===String(id));
const photo=p=>!p.known?esc(p.image):`/images/nuobo-v2/products/${p.id}.webp`;
const store='';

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
  b.classList.toggle('is-selected',active);b.textContent=active?'Added to quote':'Add to quote';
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
 ['Holiday','Inflatables','Christmas','Custom Christmas and Halloween displays for retailers, importers and event teams worldwide.','Explore products','/products','/images/nuobo-v2/products/334.webp','Nuobo Candy Cane Santa inflatable'],
 ['Halloween','Inflatables','Halloween','Pumpkin towers, ghosts and oversized characters for outdoor Halloween displays.','Explore Halloween','/category/halloween','/images/nuobo-v2/products/115.webp','Nuobo Stacked Pumpkins inflatable'],
 ['Custom','Inflatables','Custom design','From a first sketch to a retail-ready collection. Develop your own shapes, graphics and packaging with our team.','Custom design','#custom','/images/nuobo-v2/products/315.webp','Candy Cane Snowman']
];
function slide(index){
 theme=(index+scenes.length)%scenes.length;
 const [a,b,t,p,c,link,img,alt]=scenes[theme];
 const hero=$('.hero'),picture=$('#banner');
 $('#first').textContent=a;$('#second').textContent=b;$('#tag').textContent=t;$('#subtitle').textContent=p;
 $('#explore').textContent=c;$('#explore').href=link;
 $('#seasonName').textContent=['Christmas collection','Halloween collection','OEM & ODM'][theme];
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
 $('#collectionTitle').textContent=full?'Product Catalog':'Featured products';
 $('#finder').hidden=!full;
 $$('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===kind));
 const words=query.value.toLowerCase().trim().replace(/(\d)\s*(metres?|meters?|m)\b/g,'$1m').split(/\s+/);
 const matches=catalog.filter(p=>{
  const h=p.height;
  if(kind!=='All'&&kind!==p.category)return false;
  if(!full)return true;
  if(height.value&&!({low:h && h<1.8,mid:h>=1.8&&h<=2.4,high:h>2.4})[height.value])return false;
  const terms=[p.model,p.category,p.name,p.size,`${h}m`,'inflatable'].join(' ').toLowerCase();
  return window.nuoboFind ? window.nuoboFind(p,query.value) : words.every(w=>terms.includes(w));
 });
 const order=kind==='All'?[picks[0],spooky[0],picks[1],picks[2],spooky[1],picks[3],picks[4],spooky[2]]:kind==='Christmas'?picks:spooky;
 const results=full?matches.slice((page-1)*12,page*12):[...new Set([...order.map(product).filter(p=>matches.includes(p)),...matches])].slice(0,8);
 $('#total').textContent=`${matches.length} model${matches.length===1?'':'s'}`;
 const csrf=document.querySelector('meta[name="_csrf"]')?.content||'';
 $('#grid').innerHTML=results.map(p=>`<article class="card product-card">
  <a class="pic card-img-link" href="/product/${p.id}"><img class="card-img" loading="lazy" src="${photo(p)}" alt="${esc(p.name)}"></a>
  <div class="card-body">
   <div class="simple-card-topline"><span class="simple-card-category">${p.category}</span><span>${esc(p.model)}</span></div>
   <a class="card-title" href="/product/${p.id}">${esc(p.name)}</a>
   <dl class="simple-card-specs"><div><dt>Size</dt><dd>${esc(window.nuSize?window.nuSize(p.size):p.size)}</dd></div></dl>
   <div class="simple-card-price"><strong>$${esc(p.price||'')}</strong></div>
   <div class="simple-card-actions"><div class="simple-card-actions-right">
    <button class="add bulk-inquiry-add" type="button" data-add="${p.id}"></button>
    ${+p.stock>0?`<form method="post" action="/cart/add"><input type="hidden" name="_csrf" value="${esc(csrf)}"><input type="hidden" name="productId" value="${p.id}"><input type="hidden" name="quantity" value="1"><button type="submit" title="Add to cart" aria-label="Add ${esc(p.model)} to cart" class="btn btn-gold btn-sm"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 4h3l2.4 12H19l2.5-9H6"/><circle cx="9" cy="20" r="1.15"/><circle cx="18" cy="20" r="1.15"/></svg></button></form>`:''}
   </div></div>
  </div>
 </article>`).join('')||'<div class="empty"><p>No designs match these filters.</p><button class="btn outline" data-action="reset">Reset filters</button></div>';

 const pages=Math.ceil(matches.length/12);
 const start=Math.max(1,Math.min(page-1,pages-2));
 const numbers=Array.from({length:Math.min(3,pages)},(_,i)=>start+i);
 $('#more').innerHTML=!full?`<button class="btn outline" data-action="browse">View all ${kind==='All'?'':kind+' '}products</button>`:
 pages<=1?'':`<button aria-label="Previous page" data-page="${page-1}" ${page===1?'disabled':''}>‹</button>`+
 (start>1?`<button data-page="1">1</button><span>…</span>`:'')+
 numbers.map(n=>`<button data-page="${n}" aria-current="${n===page}">${n}</button>`).join('')+
 (numbers.at(-1)<pages?`<span>…</span><button data-page="${pages}">${pages}</button>`:'')+
 `<button aria-label="Next page" data-page="${page+1}" ${page===pages?'disabled':''}>›</button>`;
 refresh();
}
function jump(target){$(target)?.scrollIntoView({block:'start'})}
function browse(k='All',focus=false){
 if(!focus){location.assign(k==='All'?'/products':'/category/'+k.toLowerCase());return}
 full=true;kind=k;page=1;query.value='';height.value='';
 display();jump('#products');
 if(focus) query.focus({preventScroll:true});
}
function navigate(hash){
 const cats={'#catalog':'All','#christmas':'Christmas','#halloween':'Halloween'};
 if(cats[hash])browse(cats[hash],true);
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
 <a class="link" href="${store}/product/${id}" >View product details</a></div></div>`);
}
function video(){
 show('Nuobo product film',`<video controls autoplay playsinline poster="/images/nuobo-v2/media/workshop-film.webp" src="/videos/nuobo-product-display.mp4"></video><p class="hint" hidden>Video unavailable. <a class="link" href="/videos/nuobo-product-display.mp4" target="_blank" rel="noopener">Open the film on Nuobo</a></p>`, 'video');
 $('video').addEventListener('error',()=>$('.video .hint').hidden=false);
}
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
 if(d.order){if(!has(d.order))toggle(d.order);location.assign("/inquiry")}
 switch(d.action){
 case 'search':menu(false);go('#catalog');query.focus({preventScroll:true});break;
 case 'browse':browse(kind);break;
 case 'reset':browse('All',true);break;
 case 'video':video();break;
 case 'close':modal.close();break;
 case 'quote':location.assign('/inquiry');break;
 case 'custom':location.assign('/inquiry?project=custom');break;
 }
});
query.oninput=height.onchange=()=>{page=1;display()};
window.addEventListener('storage',e=>{if(e.key===key){readBag();refresh();}});
window.addEventListener('pageshow',()=>{readBag();refresh();});
function updateNav(){
 const section=['contact','about','custom','products'].find(id=>$('#'+id).getBoundingClientRect().top<120);
 const current=window.scrollY+innerHeight>=document.documentElement.scrollHeight-3?'contact':section||'home';
 $$('#nav>a,#categoryButton').forEach(b=>b.classList.toggle('current',current==='products'?b.id==='categoryButton':(current==='home'?b.getAttribute('href')==='/':b.hash==='#'+current)));
}
window.addEventListener('scroll',updateNav,{passive:true});
display();
if(location.hash==='#quote')location.replace('/inquiry');else if(location.hash)navigate(location.hash);
updateNav();
