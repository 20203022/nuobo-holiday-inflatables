(()=>{
'use strict';
const find=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const intro=find('.showcase'),top=find('.nb-top'),contact=find('.message');
const clamp=x=>Math.max(0,Math.min(1,x));
let pending=false;
function scrollState(){
 pending=false;
 const y=scrollY;
 top?.classList.toggle('docked',y>48);
 if(!intro)return;
 const r=clamp(y/(intro.offsetHeight*.84));
 if(!intro.classList.contains('spatial'))intro.style.setProperty('--travel',motion.matches?0:r.toFixed(4));
 contact?.classList.toggle('short',y>90);
 contact?.classList.toggle('gone',find('.nb-foot').getBoundingClientRect().top<innerHeight-36);
}
addEventListener('scroll',()=>{if(!pending){requestAnimationFrame(scrollState);pending=true}},{passive:true});
addEventListener('resize',scrollState);scrollState();
if('IntersectionObserver' in window&&!motion.matches){
 const reveal=new IntersectionObserver(rows=>rows.forEach(({target,isIntersecting})=>{
  if(isIntersecting){target.classList.remove('air-wait');reveal.unobserve(target)}
 }),{threshold:.05,rootMargin:'0px 0px 8% 0px'});
 all('.section-row,.range,.world-inside,.collection .row,.process-layout,.film-text,.brand-film img,.faq>div').forEach(el=>{
  if(el.getBoundingClientRect().top>innerHeight){el.classList.add('air-wait');reveal.observe(el)}
 });
}
if(!intro)return;
let currentProcess=0;
const steps=all('.process-body details');
const frames=[['/images/nuobo-signature-261213/studio.webp','Illustration of a custom design being sewn'],['/images/company/factory-sewing.png','Sewing the panels of an inflatable'],['/images/nuobo-v2/media/real-scale-tree-workshop.jpg','A full-size tree inflatable in the workshop']];
steps.forEach((el,i)=>el.addEventListener('toggle',()=>{
 if(!el.open || currentProcess===i)return;
 currentProcess=i;
 steps.forEach((s,k)=>{if(k!==i)s.open=false});
 const t=find('#processImage');
 t.src=frames[i][0];t.alt=frames[i][1];
 if(!motion.matches)t.animate([{opacity:.4},{opacity:1}],{duration:480});
}));
let startX=0,startY=0;
const art=find('.artwork');
art.addEventListener('touchstart',e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY},{passive:true});
art.addEventListener('touchend',e=>{
 if(intro.classList.contains('spatial'))return;
 const d=e.changedTouches[0].clientX-startX,v=e.changedTouches[0].clientY-startY;
 if(Math.abs(d)>55&&Math.abs(d)>Math.abs(v)*1.5){
 const focus=all('[data-slide]'),idx=focus.findIndex(e=>e.getAttribute('aria-pressed')==='true');
 focus[(idx+(d<0?1:2))%3].click();
 }
},{passive:true});
const hero=find('.hero'),activeDots=all('[data-slide]');
hero.addEventListener('keydown',event=>{
 if(!['ArrowLeft','ArrowRight'].includes(event.key)||!event.target.matches('[data-slide]'))return;
 const dest=activeDots[(activeDots.indexOf(event.target)+(event.key==='ArrowLeft'?2:1))%3];dest.focus({preventScroll:true});dest.click()
});
const particles=find('#embers'), globe=find('#world'), sparks=particles.getContext('2d'),ctx=globe.getContext('2d');
const specks=Array.from({length:62},()=>({x:Math.random(),y:Math.random(),r:.4+Math.random()*1.3,v:Math.random()*.025+.009}));
function fit(c){
 const d=Math.min(1.65,devicePixelRatio||1),w=Math.max(1,c.clientWidth),h=Math.max(1,c.clientHeight);
 c.width=Math.round(w*d);c.height=Math.round(h*d);
 c.getContext('2d')?.setTransform(d,0,0,d,0,0);return [w,h]
}
let psize=fit(particles),gsize=fit(globe);
function glints(t){
 const [w,h]=psize;
 sparks.clearRect(0,0,w,h);if(hero.dataset.theme==='2')return;
 for(const f of specks){
 const phase=(1+f.y-t*f.v%1)%1, x=(f.x+.028*Math.sin(t*.65+f.x*80))*w;
 const val=clamp((Math.abs(x/w-.5)-.17)*3.4)*Math.sin(phase*Math.PI)*(.48+.44*Math.sin(t*1.5+f.y*20));
 if(val<.03)continue;
 sparks.fillStyle='rgba(255,255,250,'+val.toFixed(2)+')';sparks.beginPath();sparks.arc(x,h*phase,f.r,0,Math.PI*2);sparks.fill()
 }
}
const rad=Math.PI/180,city=[29.3,120.1],markets=[[38,-108,186,36],[50,10,61,33],[7,107,105,13],[25,48,77,23]];
let dots=[],lon=66,lat=32,region=1,activeHero=true,activeMap=false,raf=0,clock=0,last=0,updated=true;
const unit=([a,b])=>[Math.cos(a*rad)*Math.cos(b*rad),Math.sin(a*rad),Math.cos(a*rad)*Math.sin(b*rad)];
const routes=markets.map(m=>{
 const a=unit(city),b=unit(m),angle=Math.acos(a.reduce((s,k,i)=>s+k*b[i],0));
 return Array.from({length:81},(_,i)=>{
  const f=i/80,scalar=(1+Math.sin(Math.PI*f)*(.07+angle*.06))/Math.sin(angle);
  return a.map((n,j)=>scalar*(Math.sin((1-f)*angle)*n+Math.sin(f*angle)*b[j]))
 })
});
function earth(t){
 const [w,h]=gsize,ox=w*.5,oy=h*.51,R=Math.min(w,h)*.406;
 const a=lon*rad,b=lat*rad,sa=Math.sin(a),ca=Math.cos(a),sb=Math.sin(b),cb=Math.cos(b);
 const project=([x,y,z])=>[ox+R*(z*ca-x*sa),oy-R*(y*cb-(x*ca+z*sa)*sb),y*sb+(x*ca+z*sa)*cb];
 ctx.clearRect(0,0,w,h);
 const ocean=ctx.createRadialGradient(ox-R*.31,oy-R*.42,R*.08,ox,oy,R);
 ocean.addColorStop(0,'#ffffff');ocean.addColorStop(.62,'#f1faf8');ocean.addColorStop(.91,'#d8efeb');ocean.addColorStop(1,'#badedc');
 ctx.save();ctx.shadowBlur=R*.09;ctx.shadowColor='rgba(23,87,87,.13)';ctx.shadowOffsetY=R*.028;
 ctx.beginPath();ctx.arc(ox,oy,R,0,Math.PI*2);ctx.fillStyle=ocean;ctx.fill();ctx.restore();
 ctx.strokeStyle='#ffffff';ctx.lineWidth=1.15;ctx.stroke();
 const line=(points,color,width)=>{
 ctx.beginPath();let pen=false;for(const d of points){
  const [x,y,z]=project(d);if(z<0){pen=false;continue}
  if(pen)ctx.lineTo(x,y);else ctx.moveTo(x,y);pen=true;
 }
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
 };
 for(const arc of gridLines)line(arc,'#38757132',.72);
 ctx.fillStyle='#176467';
 for(const dot of dots){
 const [x,y,z]=project(dot);if(z<=0)continue;
 ctx.globalAlpha=.32+.55*z;const s=(.92+.80*z)*Math.max(.9,R/210);ctx.fillRect(x,y,s,s)
 }
 ctx.globalAlpha=1;
 routes.forEach((r,i)=>{
  line(r,i===region?'#bb632d':'#45888c88',i===region?2.15:1.2);
  const p=project(r[Math.floor((t*.25+i*.34)%1*80)]);
  if(p[2]>0){ctx.beginPath();ctx.arc(p[0],p[1],2.6,0,7);ctx.fillStyle='#c87735';ctx.fill()}
 });
 function pin(m,label){
  const [x,y,z]=project(unit(m));if(z<=0)return;
  ctx.beginPath();ctx.arc(x,y,9+Math.sin(t*3)*2,0,7);ctx.fillStyle='#e3994e40';ctx.fill();
  ctx.beginPath();ctx.arc(x,y,4.4,0,7);ctx.fillStyle='#c66b2f';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=1.1;ctx.stroke();
  ctx.font='600 '+(w<450?12:14)+'px Jakarta, Arial';ctx.textAlign=x>ox?'right':'left';ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeStyle='#effaf9';ctx.strokeText(label,x+(x>ox?-13:13),y-13);ctx.fillStyle='#103e42';ctx.fillText(label,x+(x>ox?-13:13),y-13);
 }
 pin(city,'Yiwu');pin(markets[region],marketsUI[region].textContent);
}
const gridLines=[];
for(let x=0;x<180;x+=20)gridLines.push(Array.from({length:91},(_,i)=>unit([i*4,x])));
for(let y=-80;y<=80;y+=20)gridLines.push(Array.from({length:91},(_,i)=>unit([y,i*4])));
const marketsUI=all('[data-region]');
function loop(now){
 raf=0;
 if(document.hidden||(!activeMap&&!activeHero&&!updated))return;
 if(updated||now-last>=40){
 const dt=Math.min(.09,(now-last)/1000);last=now;clock+=motion.matches?0:dt;
 if(sparks&&activeHero)glints(clock);
 if(ctx&&activeMap&&dots.length){
 const goal=markets[region],dx=((goal[2]-lon+540)%360)-180;
 lon+=dx*(motion.matches?1:Math.min(1,dt*4.8));lat+=(goal[3]-lat)*(motion.matches?1:Math.min(1,dt*4.8));earth(clock);
 }
 updated=false;
 }
 if(!motion.matches&&(activeHero||activeMap))raf=requestAnimationFrame(loop);
}
function wake(){updated=true;if(!raf)raf=requestAnimationFrame(loop)}
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(rows=>{for(const r of rows){
 if(r.target===hero)activeHero=r.isIntersecting;else activeMap=r.isIntersecting
 }wake()});
 observer.observe(hero);observer.observe(globe);
}else activeMap=true;
let requested=false;
async function loadEarth(){
 if(requested)return;requested=true;
 try{
  const r=await fetch('/images/globe/land-points.json');if(!r.ok||!ctx)throw Error();
  dots=(await r.json()).map(unit);wake();
 }catch{globe.hidden=true;globe.nextElementSibling.hidden=false;find('.market-pick').hidden=true}
}
marketsUI.forEach((b,i)=>b.addEventListener('click',()=>{
 region=i;marketsUI.forEach((u,k)=>u.setAttribute('aria-pressed',i===k));wake()
}));
addEventListener('resize',()=>{psize=fit(particles);gsize=fit(globe);wake()});
document.addEventListener('visibilitychange',wake);motion.addEventListener?.('change',wake);
if('IntersectionObserver' in window){
 const pre=new IntersectionObserver(rows=>{if(rows.some(v=>v.isIntersecting)){loadEarth();pre.disconnect()}},{rootMargin:'750px'});pre.observe(globe)
}else loadEarth();
wake();
})();
