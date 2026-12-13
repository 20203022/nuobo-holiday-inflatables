(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)];
function make(tag,cl='',txt=''){const el=document.createElement(tag);el.className=cl;el.textContent=txt;return el}
function button(t,cl='btn btn-outline btn-sm'){const b=make('button',cl,t);b.type='button';return b}
const icons={
 dashboard:'M3 3h7v9H3zM14 3h7v5h-7zM3 16h7v5H3zM14 12h7v9h-7z',
 orders:'M5 3h14v19l-3-2-4 2-4-2-3 2zM9 8h6m-6 4h6m-6 4h3',
 messages:'M3 4h18v14H9l-6 4zM7 9h10m-10 4h6',
 products:'m3 7 9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5',
 users:'M3 21v-2a7 5 0 0 1 14 0v2M14 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M18 4q6 4 0 7m1 4q3 1 3 5',
 time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 settings:'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h4m4 0h10M11 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M11 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 coupons:'M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4zM9 15l6-6M9 9v.3m6 5.7v.3',
 shipping:'M2 17V5h12v12H8m6-9h4l4 5v4h-2M8 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M20 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 pages:'M4 2h11l5 5v15H4zM14 2v6h6M8 12h8m-8 4h5',
 reviews:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',plus:'M12 5v14m-7-7h14',
 date:'M3 5h18v16H3zM8 2v6m8-6v6M3 11h18M8 15h2m4 0h2',
 chart:'M4 20V9m8 11V4m8 16v-6',external:'M14 3h7v7m0-7L10 14m0-9H4v15h15v-6',
 exit:'M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',menu:'M3 6h18M3 12h18M3 18h18',close:'M5 5l14 14M19 5 5 19'
};
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[k]}"/></svg>`;
all('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
const view=document.body.className.slice(5),active=$('.rail .active'),menu=$('#menu'),rail=$('#rail'),main=$('#workspace'),jump=$('#jump');
active?.setAttribute('aria-current','page');
$('#section-name').textContent=active?.textContent.trim()||document.title;
const narrow=matchMedia('(max-width: 960px)');
function drawer(open){
 document.body.classList.toggle('show-nav',open);menu.ariaExpanded=String(open);
 rail.inert=narrow.matches&&!open;main.inert=open;$('.desk-bar').inert=open;
 if(open)$('.close-nav').focus();else if(narrow.matches)menu.focus({preventScroll:true});
}
rail.inert=narrow.matches;
menu.onclick=()=>drawer(true);$('.shade').onclick=$('.close-nav').onclick=()=>drawer(false);
narrow.addEventListener('change',()=>drawer(false));
const field=$('input',jump),jumpNav=$('nav',jump);
for(const link of all('.rail nav a,.admin-page-head a[href$="/new"]')){
 const a=link.cloneNode(true);a.className='';a.removeAttribute('aria-current');jumpNav.append(a);
}
function find(){if(document.body.classList.contains('show-nav'))drawer(false);field.value='';field.oninput();jump.showModal();field.focus()}
field.oninput=()=>{
 all('a',jumpNav).forEach(a=>a.hidden=!a.textContent.includes(field.value.trim()));
 let p=$('p',jumpNav);if(!p){p=make('p','admin-muted','没有找到匹配的功能');jumpNav.append(p)}
 p.hidden=!!$('a:not([hidden])',jumpNav);
};
field.onkeydown=e=>{if(e.key==='Enter')$('a:not([hidden])',jumpNav)?.click()};
$('.find').onclick=find;$('.dismiss').onclick=()=>jump.close();
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&document.body.classList.contains('show-nav'))drawer(false);
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!$('dialog[open]')){e.preventDefault();find()}
});
const terms={NEW:'新线索',CONTACTED:'已联系',QUOTED:'已报价',WON:'已成交',LOST:'未成交',PENDING_PAYMENT:'待付款',PAID:'已付款',SHIPPED:'已发货',CANCELLED:'已取消',DELIVERED:'已送达',REFUNDED:'已退款',CONTACT:'联系表单',CONTACT_MULTI_PRODUCT:'联系 / 报价',PRODUCT_QUOTE:'产品询价',AI_CHAT:'智能客服'};
all('.badge,.data-source:not(:has(span))').forEach(el=>{
 let txt=el.textContent.trim();if(Object.hasOwn(terms,txt)){el.dataset.value=txt;el.textContent=terms[txt]}
});
all('.stat-card:not(a)').forEach((card,i)=>card.insertAdjacentHTML('afterbegin',icon((view==='users'?['users','settings','dashboard','reviews']:['messages','pages','time'])[i])));
if($('.ring')){
 const ring=$('.ring'),total=Number($('b',ring).textContent);
 let sum=0;
 const series=all('.legend strong').map(el=>+el.textContent);
 const extra=make('div','','其他事件');extra.append(make('strong','',Math.max(0,total-series.reduce((s,v)=>s+v,0))));$('.legend').append(extra);
 const stops=series.map((v,i)=>{const start=sum;sum+=total?v*100/total:0;return `var(--c${i}) ${start}% ${sum}%`});
 ring.style.background=`conic-gradient(${stops.join(',')},#e6eeeb ${sum}% 100%)`;
 all('.admin-stock-item strong').forEach(el=>{if(el.textContent.endsWith('%')){el.className='ratio';el.style.setProperty('--value',el.textContent)}});
}
all('table').forEach(table=>{
 const labels=all('th',table).map(th=>th.textContent.trim());
 for(const row of all('tbody tr',table)){
  [...row.cells].forEach((td,i)=>{if(td.colSpan===1)td.dataset.label=labels[i]});
 }
});
const table=$('.admin-main table');
if(table&&['products','users','orders','messages','coupons','reviews'].includes(view)){
 const rows=all('tbody tr',table).filter(r=>r.cells.length>1);
 const toolbar=make('div','query');table.parentNode.before(toolbar);
 const product=view==='products',leads=view==='messages',users=view==='users';
 const filters=[],search=make('input','input'),sort=make('select','select');
 if(!leads){
  const label=make('label','query-input');label.innerHTML=icon('search');
  search.placeholder={products:'搜索中英文名称、型号',users:'搜索姓名、邮箱或电话',orders:'搜索订单号、客户或物流单号',coupons:'搜索优惠码',reviews:'搜索产品、用户或评论'}[view];
  search.type='search';search.setAttribute('aria-label',search.placeholder);
  label.append(search);toolbar.append(label);
 }
 function choice(title,opts,fn){
  const sel=make('select','select');sel.setAttribute('aria-label',title);
  sel.add(new Option(title,''));opts.forEach((s,i)=>sel.add(new Option(s,String(i+1))));
  filters.push(r=>!sel.value||fn(r,+sel.value));toolbar.append(sel);return sel;
 }
 if(product){
  choice('全部分类',['圣诞','万圣节'],(r,n)=>r.dataset.category===(n===1?'CHRISTMAS':'HALLOWEEN'));
  choice('上架状态',['已上架','未上架'],(r,n)=>r.dataset.live===String(n===1));
  choice('全部库存',['低库存（少于 10）','缺货','库存充足'],(r,n)=>n===1?+r.dataset.stock<10:n===2?+r.dataset.stock===0:+r.dataset.stock>=10);
  sort.setAttribute('aria-label','产品排序');
  ['默认排序','库存从低到高','销量从高到低','价格从低到高','价格从高到低'].forEach((v,i)=>sort.add(new Option(v,String(i))));
  toolbar.append(sort);
 }
 if(users){
  choice('全部账号',['管理员','普通用户'],(r,n)=>r.dataset.admin===String(n===1));
  choice('全部状态',['已启用','已停用','邮箱未验证'],(r,n)=>n===3?r.dataset.verified==='false':r.dataset.active===String(n===1));
 }
 if(leads){
  const late=choice('跟进时效',['超过 24 小时未跟进','其余线索'],(r,n)=>r.classList.contains('admin-overdue-row')===(n===1));
  if(location.hash==='#late')late.value='1';
  all('.admin-lead-table td:nth-child(4) a').forEach(a=>a.title=a.textContent);
  const caption=$('.admin-card-toolbar p');
  for(const [val,local] of Object.entries(terms))caption.textContent=caption.textContent.replace(val,local);
  const q=$('.admin-filter-bar input[type=search]');q.setAttribute('aria-label','搜索客户、邮箱、公司或产品');
  all('.admin-filter-bar a').filter(a=>a.pathname==='/admin/messages').forEach(a=>{
   if(q.value){const u=new URL(a.href);u.searchParams.set('q',q.value);a.href=u.href}
  });
 }
 const reset=button(leads?'重置时效':'重置'),total=make('span','matches'),bottom=make('nav','pager'),pageSize=make('select','select'),prev=button('上一页'),next=button('下一页'),status=make('span'),none=make('div','no-results','没有匹配的记录，请调整筛选条件。');
 total.setAttribute('role','status');bottom.setAttribute('aria-label','列表分页');pageSize.setAttribute('aria-label','每页条数');
 [12,24,48,96].forEach(n=>pageSize.add(new Option(`每页 ${n} 条`,n)));
 toolbar.append(reset,total);bottom.append(pageSize,prev,status,next);table.parentNode.after(none,bottom);
 const normalize=t=>t.trim().toLowerCase().replace(/\s+/g,' ');
 const index=new Map(rows.map(row=>[row,normalize([...row.cells].slice(0,-1).map(td=>td.textContent).join(' ')+' '+(row.dataset.track||''))]));
 let page=0;
 const controls=all('input,select',toolbar);
 function update(jump=false){
  const query=normalize(search.value),n=+pageSize.value;
  const result=rows.filter(r=>(!query||index.get(r).includes(query))&&filters.every(fn=>fn(r)));
  if(product){
   const key=['','stock','sales','price','price'][sort.selectedIndex],dir=[1,1,-1,1,-1][sort.selectedIndex];
   if(key)result.sort((a,b)=>dir*(+a.dataset[key]- +b.dataset[key]));
  }
  const pages=Math.max(1,Math.ceil(result.length/n));page=Math.min(pages-1,Math.max(page,0));
  const visible=result.slice(page*n,page*n+n),set=new Set(visible);
  rows.forEach(row=>{
   row.hidden=!set.has(row);
   if(row.dataset.review){const reply=document.getElementById('reply-'+row.dataset.review);if(reply)reply.hidden=row.hidden}
  });
  if(product)visible.forEach(r=>table.tBodies[0].append(r));
  total.textContent=`共 ${result.length} 条`;status.textContent=`${page+1} / ${pages}`;
  prev.disabled=!page;next.disabled=page>=pages-1;
  none.hidden=!!result.length||!rows.length;bottom.hidden=rows.length<=12;toolbar.hidden=!rows.length&&!leads;
  if(jump)toolbar.scrollIntoView({block:'start'});
 }
 toolbar.oninput=pageSize.onchange=()=>{page=0;update()};
 reset.onclick=()=>{controls.forEach(el=>el.tagName==='SELECT'?el.selectedIndex=0:el.value='');page=0;update()};
 prev.onclick=()=>{page--;update(true)};next.onclick=()=>{page++;update(true)};
 if(leads||users){
  const dialog=make('dialog','record');dialog.setAttribute('aria-label',leads?'询盘跟进':'账号管理');
  const bar=make('div','record-head'),title=make('h2'),close=button('','dismiss'),content=make('div','record-body');
  close.innerHTML=icon('close');close.setAttribute('aria-label','关闭详情');close.onclick=()=>dialog.close();
  bar.append(title,close);dialog.append(bar,content);document.body.append(dialog);
  for(const row of rows){
   const last=row.lastElementChild,actions=$('.admin-row-actions',last),open=button(leads?'查看跟进':'管理账号');
   actions.hidden=true;last.append(open);
   if(leads&&row.classList.contains('admin-overdue-row'))row.cells[0].append(make('small','late','已超时'));
   open.onclick=()=>{
    title.textContent=leads?'询盘跟进':'账号管理';content.replaceChildren();
    const cols=leads?[1,3,2,4,5,6]:[1,2,3,4,5];
    for(const col of cols){
     const cell=row.cells[col],line=make('div','record-line'),copy=make('div');
     for(const child of cell.childNodes)copy.append(child.cloneNode(true));
     line.append(make('span','',cell.dataset.label),copy);content.append(line);
    }
    const forms=actions.cloneNode(true);forms.hidden=false;
    const status=$('select[name=status]',forms);
    if(status)status.value=$('select[name=status]',actions).value;
    if(users){const p=$('input[type=password]',forms);if(p)p.setAttribute('aria-label','为当前账号设置新密码')}
    content.append(forms);dialog.showModal();dialog.scrollTop=0;
   };
  }
  dialog.addEventListener('close',()=>content.replaceChildren());
 }
 update();
}
if(view==='reviews'){
 all('tr[data-review]').forEach(row=>{
  const reply=document.getElementById('reply-'+row.dataset.review);
  if(reply)row.after(reply);
 });
}
const editor=$('#productSaveForm');
if(editor){
 let dirty=false;
 const get=name=>editor.elements.namedItem(name);
 function sync(){
  const orig=+get('originalPrice').value,sale=+get('discountPrice').value,stock=+get('stock').value;
  $('#liveName').textContent=get('nameEn').value||'待填写英文名称';$('#liveModel').textContent=get('model').value||'待填写产品型号';
  $('[data-product-summary-price]').textContent='$'+(get('discountPrice').value!==''?sale:orig).toFixed(2);
  $('[data-product-summary-stock]').textContent=stock+' 件';
  $('.summary-rows>div:last-child strong').textContent=get('published').checked?'已上架':'未上架';
 }
 editor.oninput=()=>{sync();dirty=true};editor.addEventListener('submit',()=>dirty=false);sync();
 const file=$('[data-product-image-input]'),previews=$('[data-product-upload-preview]'),drop=$('.image-upload-drop');
 let urls=[];
 file.onchange=()=>{
  dirty=true;urls.forEach(v=>URL.revokeObjectURL(v));urls=[];previews.replaceChildren();
  for(const f of file.files){
   if(!f.type.startsWith('image/'))continue;
   const img=new Image();img.alt=f.name;img.src=URL.createObjectURL(f);urls.push(img.src);previews.append(img);
  }
 };
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};
 drop.ondragleave=()=>drop.classList.remove('over');
 drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');const list=new DataTransfer();
 for(const f of e.dataTransfer.files)if(f.type.startsWith('image/'))list.items.add(f);
 if(list.files.length){file.files=list.files;file.onchange()}};
 window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
}
if($('#pageForm')){
 const form=$('#pageForm');
 form.oninput=()=>window.pendingContent=true;
 form.onsubmit=()=>window.pendingContent=false;
 window.addEventListener('beforeunload',e=>{if(window.pendingContent){e.preventDefault();e.returnValue=''}});
 const keys=['about','faq','privacy','return-policy'],key=$('#pageKey').value;
 if(keys.includes(key))all('.page-tab')[keys.indexOf(key)].click();
}
all('.form-label').forEach((label,i)=>{
 const input=label.nextElementSibling;
 if(input?.matches('input,textarea,select')){if(!input.id)input.id='field-'+i;label.htmlFor=input.id}
});
})();
