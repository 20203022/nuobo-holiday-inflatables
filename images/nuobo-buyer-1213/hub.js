(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)];
const root=$('#buyer-hub'),admin=$('#care-hub'),page=location.pathname.split('/').pop(),params=new URLSearchParams(location.search);
const esc=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const bag='nuoboBulkInquiryProducts',csrf=$('meta[name="_csrf"]')?.content;
const labels={NEW:['Received','新线索'],CONTACTED:['Contacted','已联系'],QUOTED:['Quoted','已报价'],WON:['Completed','已成交'],LOST:['Closed','未成交'],OPEN:['Open','待处理'],IN_PROGRESS:['In progress','处理中'],RESOLVED:['Resolved','已解决'],CLOSED:['Closed','已关闭'],PENDING_PAYMENT:['Pending payment'],PAID:['Paid'],SHIPPED:['Shipped'],CANCELLED:['Cancelled'],DELIVERED:['Delivered'],REFUNDED:['Refunded']};
const status=t=>Object.hasOwn(labels,t)?labels[t][admin?1:0]||labels[t][0]:admin?'待确认':'Under review';
const state=t=>`<span class="hb-tag ${['NEW','OPEN','PENDING_PAYMENT'].includes(t)?'hb-warm':''}">${status(t)}</span>`;
const head=(title,sub,more='')=>`<div class="hb-head"><div><h1>${esc(title)}</h1><p>${esc(sub)}</p></div>${more}</div>`;
const btn=(what,title,main=false)=>`<button type="button" data-hb="${what}" class="hb-btn${main?' hb-main':''}">${title}</button>`;
const empty=(title,body='',url='',cta='')=>`<div class="hb-empty"><h2>${title}</h2><p>${body}</p>${url?`<a href="${url}" class="hb-btn hb-main">${cta}</a>`:''}</div>`;
const forms=f=>Object.fromEntries(new FormData(f));
const key=t=>`${t.kind}-${t.id}`;
let feed=[],catalog=null,book=[],timer;
const path='/account/hub/';
async function api(url,values){
 const response=await fetch(url.startsWith('/')?url:path+url,{cache:'no-store',headers:{Accept:'application/json'},...(values?{method:'POST',body:new URLSearchParams({...values,_csrf:csrf})}:{})});
 if(response.redirected||response.status===403)throw Error(admin?'登录已过期，请重新登录。':'Session expired. Sign in again.');
 if(response.status===409)throw Error('This list changed on another device. Reload before saving.');
 if(!response.ok)throw Error(admin?'未能保存，请检查所填内容后重试。':'Could not complete this request. Check the details and try again.');
 return response.json();
}
function notify(msg,error=false){
 let el=$('#hb-flash');
 if(!el){el=document.createElement('div');el.id='hb-flash';el.role='status';document.body.append(el)}
 el.textContent=msg;el.hidden=false;el.classList.toggle('failed',error);clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,error?7500:3500);
}
async function run(fn,button){
 if(button?.disabled)return;
 if(button)button.disabled=true;
 try{await fn()}catch(e){notify(e.message,true)}finally{if(button)button.disabled=false}
}
const tasks={};
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-hb]');if(!b)return;
 const [fn,id]=b.dataset.hb.split(':');
 if(Object.hasOwn(tasks,fn))run(()=>tasks[fn](id,b),b);
});
document.addEventListener('submit',e=>{
 const f=e.target;
 if(f.getAttribute('action')==='/logout'){
  try{sessionStorage.removeItem('nuoboQuoteDraft-v1')}catch{}
 }
 if(!f.dataset.hbForm)return;
 e.preventDefault();run(()=>tasks[f.dataset.hbForm](forms(f),f),e.submitter);
});
if($('.hub-top')||admin)window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
function tally(){
 const n=feed.filter(t=>!t.read).length;
 all('[data-unread]').forEach(b=>{b.textContent=n;b.hidden=!n});
}
function mark(t){return api('read',{key:t}).then(data=>{feed=data;tally()})}
function quoteItems(){
 try{const a=JSON.parse(localStorage.getItem(bag)||'[]');if(Array.isArray(a))return a.filter(v=>v&&/^\d+$/.test(v.id))}catch{}
 throw Error('Quote storage unavailable. Check browser settings.');
}
const decode=lines=>lines?lines.split(',').map(line=>{const [id,n]=line.split(':');return {id:+id,quantity:+n}}):[];
async function products(){if(!catalog)catalog=new Map((await api('catalog')).map(p=>[+p.id,p]));return catalog}
function photo(p){return /^\/(?:images|uploads)\//.test(p?.image)?p.image:'/images/placeholder.svg'}
async function reQuote(rows){
 await products();
 const valid=rows.filter(r=>catalog.has(+r.id));
 if(!valid.length)throw Error('These products are no longer listed. Please contact sales.');
 if(valid.length<rows.length&&!confirm('Some products are no longer listed. Continue with available items?'))return;
 const old=quoteItems(),map=new Map(old.map(p=>[+p.id,p]));
 if(valid.some(r=>map.has(+r.id)&&+map.get(+r.id).quantity!==r.quantity)&&!confirm('Use these quantities for matching models? Your other quote items will stay in the draft.'))return;
 for(const r of valid){const p=catalog.get(+r.id);map.set(p.id,{...p,id:String(p.id),quantity:Math.max(1,Math.min(100000,r.quantity))})}
 localStorage.setItem(bag,JSON.stringify([...map.values()]));
 location.assign('/inquiry');
}
const addressFields=[['label','Label','organization',60],['name','Recipient','name'],['phone','Phone','tel'],['country','Country / region','country-name'],['address','Street and building','street-address'],['city','City','address-level2'],['state','State / province','address-level1'],['zip','Postal code','postal-code']];
function addresses(){
 root.innerHTML=head('Address book','Use a saved address for checkout and delivery.',btn('editAddress','+ Add address',true))+`<div id="hb-editor"></div><div class="hb-cards">`+
 (book.length?book.map(a=>`<article class="hb-card"><div class="hub-row"><h2>${esc(a.label)}</h2>${a.main?'<span class="hb-tag">Default</span>':''}</div>
 <p><b>${esc(a.name)}</b><br>${esc(a.phone)}</p><p>${esc(a.address)}<br>${esc([a.city,a.state,a.zip,a.country].filter(Boolean).join(', '))}</p>
 <div class="hub-row">${btn('editAddress:'+a.id,'Edit')}${a.main?'':btn('default:'+a.id,'Set default')}${btn('removeAddress:'+a.id,'Delete')}</div></article>`).join(''):empty('Add your first address','Save your recipient and delivery details here.'))+'</div>';
}
tasks.editAddress=id=>{
 const a=book.find(t=>t.id===+id)||{};
 $('#hb-editor').innerHTML=`<form class="hb-card hb-form" data-hb-form="address"><h2>${id?'Edit address':'New address'}</h2><input type="hidden" name="id" value="${a.id??-1}">
 <div class="hb-fields">${addressFields.map(([k,name,aut,max])=>`<label>${name}${['state','zip'].includes(k)?' (optional)':''}<input name="${k}" autocomplete="${k==='label'?'off':aut}" value="${esc(a[k])}" maxlength="${max||255}" ${['state','zip'].includes(k)?'':'required'}></label>`).join('')}</div>
 <div class="hub-row"><button class="hb-btn hb-main">Save address</button>${btn('cancelAddress','Cancel')}</div></form>`;
 $('#hb-editor input[name=label]').focus();
};
tasks.cancelAddress=()=>$('#hb-editor').replaceChildren();
async function updateBook(args){
 book=await api('address',args);addresses();notify('Address book updated');
}
tasks.address=d=>updateBook({...d,action:'save'});
tasks.default=id=>updateBook({id,action:'default'});
tasks.removeAddress=id=>confirm('Delete this saved address? Existing orders will not change.')&&updateBook({id,action:'delete'});
async function applyBook(){
 book=await api('addresses');
 const el=$('#use-book'),quote=$('#quote-address');
 if(quote)quote.onclick=()=>{
  const a=book[0];if(!a)return location.assign('/account/addresses');
  if(['Name','Phone','Country'].some(k=>$('#inquiry'+k).value)&&!confirm('Replace the current recipient, phone and country with the default address?'))return;
  for(const [f,v] of [['Name',a.name],['Phone',a.phone],['Country',a.country]]){
   const input=$('#inquiry'+f);input.value=v||'';input.dispatchEvent(new Event('input',{bubbles:true}));
  }notify('Recipient, phone and country filled in');
 };
 if(!el||!book.length)return;
 const pay=!!$('#checkoutForm');
 el.innerHTML=`<label class="hb-form">Saved address<select id="hb-select"><option value="">${pay?'Enter a new address':'Keep current delivery details'}</option>${book.map((a,i)=>`<option value="${i}">${esc(a.label)} · ${esc(a.name)} · ${esc(a.city)}${a.main?' (default)':''}</option>`).join('')}</select></label>`;
 const sel=$('#hb-select');
 function fill(){
  const a=sel.value===''?{}:book[+sel.value];
  for(const [k] of addressFields.slice(1)){
   const part=k[0].toUpperCase()+k.slice(1),input=pay?$('#ship'+part):$(`[name="shipping${part}"]`);
   if(input)input.value=a[k]||'';
  }
 }
 const inputs=pay?[]:all('input[name^=shipping]').map(el=>[el,el.value]);
 sel.onchange=()=>{if(!pay&&sel.value==='')inputs.forEach(([i,v])=>i.value=v);else fill()};
 if(pay&&!$('#shipName').value){sel.value='0';fill()}
}
let lists=[],saved=[],editing=null,dirty=false;
function listsHome(){
 editing=null;dirty=false;
 root.innerHTML=head('Buying lists','Keep models and quantities together for your next order.',btn('editList','+ New list',true))+
 `<div class="hub-row hb-light">${btn('import:saved','Start from favorites')}${btn('import:draft','Start from quote items')}</div>`+
 (lists.length?lists.map(l=>{
 const rows=decode(l.lines);
 return `<article class="hb-card hb-project"><div class="hub-row"><h2>${esc(l.title)}</h2><span>${rows.length} models · ${rows.reduce((s,p)=>s+p.quantity,0)} units</span></div>
 <div class="hb-pics">${rows.slice(0,5).map(r=>{const p=catalog.get(r.id);return p?`<a href="/product/${r.id}"><img src="${esc(photo(p))}" alt="${esc(p.name)}"><small>× ${r.quantity}</small></a>`:'<span>Unlisted</span>'}).join('')}</div>
 <div class="hub-row">${btn('listQuote:'+l.id,'Add to quote',true)}${btn('editList:'+l.id,'Edit list')}${btn('deleteList:'+l.id,'Delete')}</div></article>`;
 }).join(''):empty('Plan your next order','Add products from your favorites, your current quote draft or the catalog.'));
}
function merge(lines){
 let count=0;
 for(const r of lines){
  if(catalog.has(+r.id)&&!editing.rows.some(x=>x.id===+r.id)){
   editing.rows.push({id:+r.id,quantity:Math.min(100000,Math.max(1,parseInt(r.quantity)||1))});count++;
  }
 }
 if(count)dirty=true;
 return count;
}
function listRows(){
 const body=$('#hb-lines');
 body.innerHTML=editing.rows.map(r=>{
  const p=catalog.get(r.id);
  return `<div class="hb-product"><img src="${esc(photo(p))}" alt=""><div><b>${esc(p?.name||'Product no longer available')}</b><small>${esc(p?.model||'Remove this model before saving')}</small></div><input type="number" required min="1" max="100000" value="${r.quantity}" aria-label="Quantity for ${esc(p?.model||r.id)}" data-qty="${r.id}">${btn('drop:'+r.id,'Remove')}</div>`;
 }).join('')||'<p>Add a model below or import your saved designs.</p>';
}
tasks.editList=id=>{
 const l=lists.find(l=>l.id===+id);
 editing={id:l?.id||0,revision:l?.revision||0,rows:decode(l?.lines)};
 root.innerHTML=head(l?'Edit list':'New buying list','Your saved lists are available on any device after sign-in.')+`<form data-hb-form="saveList" class="hb-card hb-form"><label>List name<input name="title" placeholder="e.g. Winter storefront" maxlength="90" required value="${esc(l?.title)}"></label>
 <div class="hub-row">${btn('merge:saved','Add favorites')}${btn('merge:draft','Add quote items')}</div>
 <div id="hb-lines"></div>
 <label>Find products<input type="search" id="find-model" placeholder="Enter a product name or model"></label><div id="hb-suggestions"></div>
 <div class="hub-row"><button class="hb-btn hb-main">Save list</button>${btn('cancelEdit','Cancel')}</div></form>`;
 const q=$('#find-model');
 function display(){
  const word=q.value.trim().toLowerCase();
  const matching=[...catalog.values()].filter(p=>!editing.rows.some(r=>r.id===p.id)&&`${p.model} ${p.name}`.toLowerCase().includes(word));
  $('#hb-suggestions').innerHTML=matching.slice(0,6).map(p=>`<button type="button" data-hb="pick:${p.id}"><img src="${esc(photo(p))}" alt=""><span>${esc(p.name)}<small>${esc(p.model)}</small></span>＋</button>`).join('')||'<p>No other matching designs.</p>';
 }
 q.oninput=display;
 q.onkeydown=e=>{if(e.key==='Enter')e.preventDefault()};
 q.form.oninput=e=>{
  if(e.target===q)return;
  dirty=true;
  if(e.target.dataset.qty)editing.rows.find(r=>r.id===+e.target.dataset.qty).quantity=e.target.value;
 };
 listRows();display();
};
tasks.merge=source=>{
 const n=merge(source==='saved'?saved.map(id=>({id,quantity:1})):quoteItems());
 listRows();$('#find-model').oninput();notify(n?`${n} models added. Save your list to keep them.`:'No new available models to add.');
};
tasks.import=source=>{tasks.editList();tasks.merge(source)};
tasks.pick=id=>{merge([{id,quantity:1}]);listRows();$('#find-model').oninput()};
tasks.drop=id=>{dirty=true;editing.rows=editing.rows.filter(r=>r.id!==+id);listRows();$('#find-model').oninput()};
tasks.cancelEdit=()=>{if(!dirty||confirm('Discard unsaved changes?'))listsHome()};
tasks.saveList=async d=>{
 if(!editing.rows.length||editing.rows.some(r=>!catalog.has(r.id)))throw Error('Include at least one model and remove any unlisted products.');
 const lines=editing.rows.map(r=>r.id+':'+Number(r.quantity)).join(',');
 lists=(await api('list',{id:editing.id,revision:editing.revision,title:d.title.trim(),lines})).lists;
 listsHome();notify('List saved');
};
tasks.deleteList=async id=>{
 if(!confirm('Delete this buying list?'))return;
 lists=(await api('list',{id,revision:lists.find(l=>l.id===+id).revision,remove:true})).lists;
 listsHome();
};
tasks.listQuote=id=>reQuote(decode(lists.find(l=>l.id===+id).lines));
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
const subject=t=>t.kind==='order'?'Order '+t.title:t.kind==='service'?`${t.title} · ${t.order}`:(t.title||'Sales inquiry');
const eventLink=t=>t.kind==='order'?`/account/tracking?order=${t.id}`:`/account/${t.kind==='service'?'service':'inquiries'}?thread=${t.id}`;
function notices(home=false){
 const shown=home?feed.filter(t=>!t.read).slice(0,3):feed;
 const list=shown.map(t=>`<div class="hb-note${t.read?'':' fresh'}"><a href="${eventLink(t)}"><small>${t.kind==='order'?'Order update':t.kind==='service'?'After-sales':'Inquiry'} · ${esc(t.updated)}</small><b>${esc(subject(t))}</b><span>${esc(t.posts?.at(-1)?.staff?t.posts.at(-1).text:status(t.state))}</span></a>${t.read?'':btn('read:'+t.notice,'Mark read')}</div>`).join('');
 if(home){
  $('#hub-latest').innerHTML=shown.length?`<div class="hb-card"><div class="hub-row"><h2>Unread updates</h2><a href="/account/notifications">View all →</a></div>${list}</div>`:'';
 }else root.innerHTML=head('Notifications','The latest status or reply for each order and request.',feed.some(t=>!t.read)?btn('read:all','Mark all read'):'')+
 (list?`<div class="hb-card">${list}</div>`:empty('No updates yet','Order, inquiry and service updates will appear here.'));
}
tasks.read=async id=>{await mark(id);notices(!root)};
function tracks(){
 const records=feed.filter(t=>t.kind==='order').sort((a,b)=>Number(b.id===+params.get('order'))-Number(a.id===+params.get('order')));
 root.innerHTML=head('Order tracking','Status and shipment details provided by Nuobo.',`<a href="/account/orders" class="hb-btn">All orders</a>`)+
 (records.length?records.map(t=>`<article class="hb-card"><div class="hub-row"><h2><a href="/account/orders/${t.id}">${esc(t.title)} ↗</a></h2>${state(t.state)}</div>
 <div class="hb-steps">${(t.cancelled||t.state==='CANCELLED'?['date','cancelled']:['date','paid','shipped','delivered']).map((s,i)=>`<div class="${t[s]||(s==='paid'&&['PAID','SHIPPED','DELIVERED'].includes(t.state))||(s==='shipped'&&['SHIPPED','DELIVERED'].includes(t.state))||s.toUpperCase()===t.state?'done':''}"><b>${s==='date'?'Placed':s[0].toUpperCase()+s.slice(1)}</b><small>${esc(t[s]||'—')}</small></div>`).join('')}</div>
 ${t.tracking?`<div class="hb-track"><span>${esc(t.carrier)} <b>${esc(t.tracking)}</b></span>${btn('copy:'+t.id,'Copy number')}</div>`:!['CANCELLED','REFUNDED','DELIVERED'].includes(t.state)?'<p>A tracking number has not been added yet.</p>':''}
 <div class="hub-row">${t.lines?btn('orderQuote:'+t.id,'Request a new quote'):''}<a href="/account/service?order=${t.id}">Order support →</a></div></article>`).join(''):empty('No orders to track','Shipment details appear after you place an order.','/products','Browse products'));
}
tasks.copy=async id=>{await navigator.clipboard.writeText(feed.find(t=>t.kind==='order'&&t.id===+id).tracking);notify('Tracking number copied')};
tasks.orderQuote=id=>reQuote(decode(feed.find(t=>t.kind==='order'&&t.id===+id).lines));
tasks.repeatQuote=id=>reQuote(decode(feed.find(t=>t.kind==='quote'&&t.id===+id).lines));
const reasonLabel={'Delivery issue':'物流问题','Damaged item':'商品破损','Missing items':'缺少商品','Return request':'退货申请','Product help':'产品使用','Other':'其他'};
function conversation(t,open=false){
 const support=t.kind==='service';
 const states=support?['OPEN','IN_PROGRESS','RESOLVED','CLOSED']:['CONTACTED','QUOTED','WON','LOST','NEW'];
 const label=admin?(support?`${reasonLabel[t.title]||'售后'} · ${t.order}`:t.title||'产品咨询'):subject(t);
 const form=`<form class="hb-form" data-hb-form="post"><input type="hidden" name="kind" value="${t.kind}"><input type="hidden" name="id" value="${t.id}">${admin?`<label>处理状态<select name="state">${states.map(s=>`<option value="${s}" ${s===(t.state==='NEW'?'CONTACTED':t.state==='OPEN'?'IN_PROGRESS':t.state)?'selected':''}>${status(s)}</option>`).join('')}</select></label>`:''}
 <label>${admin?'回复买家（对方可见）':'Follow up'}<textarea required maxlength="4000" name="text" rows="3" placeholder="${admin?'请勿填写内部备注，建议使用买家的语言回复。':'Write a message to Nuobo…'}"></textarea></label>
 <button class="hb-btn hb-main">${admin?'发送站内回复':'Send message'}</button></form>`;
 const bubble=(staff,text,date)=>`<div class="hb-bubble${staff?' staff':''}"><small>${staff?'Nuobo':admin?'买家':'You'} · ${esc(date)}</small><p>${esc(text)}</p></div>`;
 return `<details class="hb-thread" id="${key(t)}" ${open?'open':''}><summary><span><small>${admin?esc(t.customer)+' · ':''}${support?(admin?'售后':'Case'):(admin?'询盘':'Inquiry')} #${t.id} · ${esc(t.updated)} ${admin&&t.waiting?' · 待回复':''}</small><b>${esc(label)}</b></span>${state(t.state)}</summary>
 <div class="hb-transcript">${support?`<a href="${admin?'/admin':'/account'}/orders/${t.orderId}">${admin?'查看订单':'View order'} ↗</a>`:!admin&&t.lines?btn('repeatQuote:'+t.id,'Add these items to a new quote'):''}
 ${bubble(false,t.body,t.date)}${t.posts.map(p=>bubble(p.staff,p.text,p.date)).join('')}${form}</div></details>`;
}
function requests(selected){
 const support=page==='service',tickets=feed.filter(t=>t.kind===(support?'service':'quote')),orders=feed.filter(t=>t.kind==='order');
 root.innerHTML=head(support?'After-sales support':'My inquiries',support?'Request help with an order and follow the conversation here.':'Requests sent while signed in and replies from Nuobo.',support?(orders.length?btn('newCase','+ New request',true):''):'<a class="hb-btn hb-main" href="/inquiry">New inquiry</a>')+
 (support?'<div id="case-target"></div>':'')+
 (tickets.length?`<div class="hb-card hb-threads">${tickets.map(t=>conversation(t,t.id===+selected)).join('')}</div>`:
 support?empty('No support requests yet',orders.length?'Choose an order to start a request.':'For questions without an order, please contact our team.','/contact','Contact sales'):empty('No inquiries yet','Select models to request prices and lead times.','/products','Browse products'));
 all('.hb-thread',root).forEach(el=>el.ontoggle=()=>{
  const t=feed.find(t=>key(t)===el.id);
  if(el.open&&t&&!t.read)run(()=>mark(t.notice));
 });
 if(selected)$('#'+(support?'service':'quote')+'-'+Number(selected))?.scrollIntoView({block:'nearest'});
}
tasks.newCase=()=>{
 $('#case-target').innerHTML=`<form class="hb-card hb-form" data-hb-form="create"><h2>New request</h2>
 <div class="hb-fields"><label>Order<select required name="orderId"><option value="">Choose an order</option>${feed.filter(t=>t.kind==='order').map(t=>`<option value="${t.id}" ${t.id===+params.get('order')?'selected':''}>${esc(t.title)} · ${status(t.state)}</option>`).join('')}</select></label>
 <label>Topic<select required name="reason">${Object.keys(reasonLabel).map(k=>`<option>${k}</option>`).join('')}</select></label></div>
 <label>What happened?<textarea name="text" maxlength="4000" rows="4" placeholder="Describe the issue, model and quantity affected." required></textarea></label>
 <p>This sends a request to Nuobo for review. Returns require approval.</p>
 <div class="hub-row"><button class="hb-btn hb-main">Submit request</button>${btn('cancelCase','Cancel')}</div></form>`;
 $('#case-target select').focus();
};
tasks.cancelCase=()=>$('#case-target').replaceChildren();
tasks.create=async d=>{
 const old=new Set(feed.filter(t=>t.kind==='service').map(t=>t.id));
 feed=await api('service',d);tally();requests(feed.find(t=>t.kind==='service'&&!old.has(t.id))?.id);notify('Your request was sent');
};
tasks.post=async(d,form)=>{
 if(!d.text.trim())throw Error(admin?'请填写消息。':'Enter a message.');
 if(admin){
  const item=feed.find(t=>t.kind===d.kind&&t.id===+d.id);
  feed=await api('/admin/buyer-care/reply',d);
  const el=form.closest('details');el.outerHTML=conversation(feed.find(t=>key(t)===key(item)),true);
  careTotals();notify('已发送站内回复');
 }else{
  feed=await api('reply',d);tally();
  form.closest('details').outerHTML=conversation(feed.find(t=>t.kind===d.kind&&t.id===+d.id),true);
  notify('Message sent');
 }
};
function careTotals(){
 const badge=$('.care-count');if(badge)badge.textContent=feed.filter(t=>t.waiting).length;
 $('#care-count').textContent=`共 ${feed.length} 条会话 · ${feed.filter(t=>t.waiting).length} 条待回复`;
}
function care(){
 admin.innerHTML=`<div class="admin-card"><div class="hb-head"><div><h2>买家会话</h2><p id="care-count"></p></div><div class="hub-row"><input class="input" id="care-q" type="search" aria-label="搜索会话" placeholder="买家、商品、订单号"><select class="select" id="care-kind" aria-label="筛选类型"><option value="">全部会话</option><option value="waiting">待回复</option><option value="service">售后工单</option><option value="quote">询盘追问</option></select></div></div><div id="care-items"></div></div>`;
 careTotals();
 $('#care-items').innerHTML=feed.map(t=>conversation(t)).join('')+'<p id="care-empty" hidden>暂无匹配会话</p>';
 function filter(){
  const q=$('#care-q').value.trim().toLowerCase(),kind=$('#care-kind').value;
  let count=0;
  feed.forEach(t=>{
   const show=(!kind||kind===t.kind||(kind==='waiting'&&t.waiting))&&[t.customer,t.title,t.order,t.body,t.id,reasonLabel[t.title]].join(' ').toLowerCase().includes(q);
   $('#'+key(t)).hidden=!show;if(show)count++;
  });$('#care-empty').hidden=count!==0;
 }
 $('#care-q').oninput=filter;$('#care-kind').onchange=filter;filter();
}
async function start(){
 if(admin){feed=await api('/admin/buyer-care/threads');care();return}
 if($('#use-book')||$('#quote-address'))await applyBook();
 if(!$('.hub-top'))return;
 const href=location.pathname;
 if(root){
  all('.ed-rail nav a').forEach(a=>{if(a.pathname===href)a.setAttribute('aria-current','page')});
  const select=$('.ed-rail select');if(select)select.value=href;
  document.title=($('.ed-rail [aria-current]')?.textContent||'Buyer center')+' | Nuobo';
 }
 feed=await api('feed');tally();
 if($('#hub-latest'))notices(true);
 if($('#hub-order')){
  const id=$('#hub-order').dataset.oid,t=feed.find(t=>t.kind==='order'&&t.id===+id);
  $('[data-repeat]').hidden=!t?.lines;
  $('[data-repeat]').dataset.hb='orderQuote:'+id;
  $('[data-print]').onclick=()=>window.print();
 }
 if(!root)return;
 switch(page){
  case 'addresses':book=await api('addresses');addresses();break;
  case 'lists':{
   const result=await api('lists');lists=result.lists;saved=result.saved;await products();listsHome();
   if(['saved','draft'].includes(params.get('from')))tasks.import(params.get('from'));
   break;
  }
  case 'tracking':{
   tracks();const t=feed.find(t=>t.kind==='order'&&t.id===+params.get('order'));
   if(t&&!t.read)await mark(t.notice);break;
  }
  case 'inquiries':case 'service':
   requests(+params.get('thread'));
   if(page==='service'&&params.get('order')&&feed.some(t=>t.kind==='order'&&t.id===+params.get('order')))tasks.newCase();
   break;
  case 'notifications':notices();break;
 }
}
start().catch(e=>{
 const target=$('.hub-loading')||admin;
 if(target){target.textContent=e.message;const reload=btn('retry',admin?'重试':'Retry');target.insertAdjacentHTML('beforeend',reload);tasks.retry=()=>location.reload()}
 else notify(e.message,true);
});
})();
