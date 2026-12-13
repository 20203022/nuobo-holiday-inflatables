import {createRenderer,axes} from '/images/nuobo-orbit-261213/renderer.js';
const {abs,min,max,sin,cos,PI,pow}=Math;
const range=(n,a=0,b=1)=>max(a,min(b,n));
const smooth=(a,b,v)=>{const t=range((v-a)/(b-a));return t*t*(3-2*t)};
const on=(el,name,fn)=>el.addEventListener(name,fn,{passive:true});
const track=document.querySelector('.showcase'),screen=track.querySelector('.hero'),art=screen.querySelector('.artwork');
const product=art.querySelector('.sculpture'),ground=art.querySelector('.ground-light'),spark=art.querySelector('.silk-light');
const base=ground.getContext('2d'),front=spark.getContext('2d'),pref=matchMedia('(prefers-reduced-motion: reduce)');
const palettes=[[1,.16,.06],[1,.4,.05],[.20,.58,1]],light=['245,25,14','255,109,9','63,158,255'];
let render,frame=0,prev=-1,requested=true,drag=null,manual=0,dragAngle=0,unit=1,target=0,value=0,active=0,canRun=false,ready=false,still=false;
let width=0,height=0,clock=0,lastDraw=0,tiltX=0,tiltY=0,controlX=0,controlY=0,lastBase='',autoUI=-1;
const toName=i=>['Candy Cane Santa','Stacked Pumpkins','Candy Cane Snowman'][i];
const restore=art.querySelector('.turn-reset'),bar=screen.querySelector('.sequence-line');
function layout(){
 if(!render)return;
 width=product.clientWidth;height=product.clientHeight;
 const soft=render.kind==='cpu';
 const density=min(devicePixelRatio||1,soft?1.15:1.85,(soft?590:1350)/max(1,height,width));
 for(const canvas of [ground,product,spark]){
  const d=canvas===product?density:min(devicePixelRatio||1,1.55);
  canvas.width=max(1,Math.round(width*d));canvas.height=max(1,Math.round(height*d));
  if(canvas!==product)canvas.getContext('2d').setTransform(d,0,0,d,0,0)
 }
 lastBase='';unit=max(1,(track.offsetHeight-screen.offsetHeight)/2.86);
 readPosition(true);
}
function readPosition(sync=false){
 const rect=track.getBoundingClientRect(),top=-rect.top;
 canRun=rect.bottom>0&&top<rect.height&&!document.hidden&&!pref.matches;
 if(!canRun)return;
 target=range(top/unit,0,2.86);
 if(sync||abs(value-target)>1.15)value=target;
 const exit=Math.max(0,screen.offsetHeight-rect.bottom);
 track.style.setProperty('--travel',range(exit/screen.offsetHeight).toFixed(4));
 if(ready&&sync===false&&drag===null&&Math.abs(target-value)>.035){
  dragAngle=0;restore.hidden=true
 }
 wake()
}
function wake(){
 requested=true;
 if(!frame&&canRun)frame=requestAnimationFrame(animate)
}
function choose(i){
 const top=track.getBoundingClientRect().top+scrollY;
 dragAngle=0;restore.hidden=true;controlX=controlY=0;
 // A direct scene selection positions the native document at a front view.
 window.scrollTo({top:top+i*unit,behavior:'instant'});
 target=i;
 if(abs(value-i)>.2)value=max(0,i-.114);
 readPosition();wake()
}
function label(i){
 active=i;
 if(+screen.dataset.theme!==i && window.nuoboStage)window.nuoboStage.show(i);
 const name='3D preview of '+toName(i)+'. Drag or use the left and right keys to rotate.';
 art.setAttribute('aria-label',name);
}
function pose(i,v,t){
 const t0=range(v-i),center=(i>0? .045:0),entry=i>0?smooth(i-.22,i,v):1;
 const exit=i<2?smooth(.78,1,t0):0;
 const u=range((t0-center)/(.88-center));
 const orbit=1.8*u+3.04*smooth(.32,.76,u)+1.45*smooth(.66,.995,u);
 const yaw=(i===0?.155:i===1?-.085:.12)+orbit-1.34*(1-entry)+manual+tiltX;
 const wave=sin(u*PI);
 const zoom=.921+.236*sin(2*PI*u)*wave-.056*wave-.675*exit-.675*(1-entry);
 const pitch=.012+.066*sin(TAU*u)+tiltY;
 const roll=-.023+.041*sin(TAU*u)-.11*(1-entry)+.125*exit;
 return {i,axes:axes(yaw,pitch,roll),yaw,pitch,roll,zoom,
   x:.735*(pow(1-entry,1.42)-pow(exit,1.42)),y:-.002+.001*wave,
   distance:12.5-1.5*wave,tint:palettes[i],hue:light[i],strength:entry*(1-exit)};
}
const TAU=PI*2;
function lightBase(poses){
 const key=poses.map(p=>[p.i,p.x.toFixed(3),p.zoom.toFixed(3),p.y.toFixed(3),p.yaw.toFixed(2)]).join('|');
 if(key===lastBase)return;
 lastBase=key;base.clearRect(0,0,width,height);
 for(const p of poses){
  const s=min(width/5.56,height/6.02)*p.zoom, cx=(.5+p.x)*width,cy=(.5-p.y)*height, floor=cy+p.floor*s;
  base.save();base.globalAlpha=p.strength;
  function glow(x,y,w,h,strength,col){
   base.save();base.translate(x,y);base.scale(w,h);
   const g=base.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,'rgba('+col+','+strength+')');g.addColorStop(.37,'rgba('+col+','+(strength*.43)+')');g.addColorStop(1,'rgba('+col+',0)');
   base.fillStyle=g;base.fillRect(-1,-1,2,2);base.restore();
  }
  const tone=p.i===1?'95,53,20':'41,78,92';
  glow(cx+s*.12,floor+.016*s,2.05*s,.23*s,.32,tone);
  glow(cx,floor,1.25*s,.078*s,.62,tone);
  if(!p.i){
   glow(cx-.53*s,floor,.59*s,.075*s,.38,tone);
   glow(cx+.53*s,floor,.59*s,.075*s,.38,tone)
  }
  arc(base,p,0,true);base.restore()
 }
}
// The rear part of the light trail is composited below the solid mesh.
function arc(ctx,p,t,behind){
 const s=min(width/5.56,height/6.02)*p.zoom, cx=(.5+p.x)*width, cy=(.5-p.y)*height;
 const dx=p.i===1?1.99:2.17;
 const alpha=(behind ? .6 : .8)*p.strength;
 const sweep=p.yaw*.16;ctx.save();ctx.globalCompositeOperation='source-over';
 function point(v,offset=0){
  const theta=v*PI,z=sin(theta),k=1+.07*z;
  return [cx+s*(dx*cos(theta)*k+.04*offset),cy+s*(.89-1.05*v+.043*z+.195*cos(theta+sweep)+.041*offset*sin(1.8*theta+.37))]
 }
 const points=(offset)=>{
  ctx.beginPath();for(let l=0;l<=68;l++){const v=behind?1+.57*l/68:-.48+1.48*l/68;const [a,b]=point(v,offset);
   if(l)ctx.lineTo(a,b);else ctx.moveTo(a,b)
  }
 };
 const gradient=(rgb,opacity)=>{
  const grad=ctx.createLinearGradient(cx-dx*s,0,cx+dx*s,0);
  for(const [v,a]of [[0,.88],[.19,.44],[.49,.17],[.85,.71],[1,.90]])grad.addColorStop(v,'rgba('+rgb+','+a*alpha*opacity+')');
  return grad;
 };
 points(0);
 for(const [w,a]of [[.22,.045],[.12,.1],[.076,.17],[.037,.55],[.017,.98]]){
  ctx.strokeStyle=gradient('255,233,166',a);ctx.lineWidth=max(.6,w*s);ctx.stroke()
 }
 ctx.lineWidth=max(.66,.011*s);ctx.strokeStyle=gradient('255,255,245',.94);ctx.stroke();
 for(const line of [-1.3,.82]){
  points(line);ctx.strokeStyle=gradient(line>0?'255,253,223':'255,223,148',.69);ctx.lineWidth=.7;ctx.stroke();
 }
 const f=behind?1.08:(.115+.07*sin(t*.88+sweep));
 const [u,v]=point(f);
 const g=ctx.createRadialGradient(u,v,0,u,v,.19*s);
 g.addColorStop(0,'#fffbe3');g.addColorStop(.12,'#ffbb6e');g.addColorStop(.43,'rgba(255,222,148,.44)');g.addColorStop(1,'rgba(255,236,184,0)');
 ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(u-.19*s,v-.19*s,.38*s,.38*s);
 ctx.restore()
}
function tick(t){
 const idx=value<.89?0:value<1.89?1:2;
 if(idx!==active||!ready||+screen.dataset.theme!==idx)label(idx);
 const a=min(2,Math.floor(value)),d=value-a;
 const poses=[pose(a,value,t)];
 if(d>.78&&a<2)poses.push(pose(a+1,value,t));
 const fraction=Math.min(1,value/2.86);
 bar.style.transform='scaleX('+fraction.toFixed(4)+')';
 if(autoUI!==idx){
  autoUI=idx;
  screen.style.setProperty('--accent-glow',light[idx]);
 }
 for(const p of poses)render.frame(p,min(width/5.56,height/6.02)/height);
 lightBase(poses);front.clearRect(0,0,width,height);
 poses.forEach((p,k)=>{render.draw(p.i,p,k>0);arc(front,p,t,false)});
 if(!ready){art.classList.add('shown');ready=true}
}
function animate(now){
 frame=0;
 if(!canRun)return;
 const dt=prev<0?16:Math.min(60,now-prev);prev=now;
 const ease=1-Math.exp(-dt/74);
 value+=(target-value)*ease;tiltX+=(controlX-tiltX)*ease;tiltY+=(controlY-tiltY)*ease;
 manual+=(dragAngle-manual)*(drag ? .78 : ease);
 const moving=abs(value-target)+abs(tiltX-controlX)+abs(tiltY-controlY)+abs(manual-dragAngle)>.00045;
 if(!moving){value=target;manual=dragAngle;tiltX=controlX;tiltY=controlY}
 const wait=render.kind==='cpu'?33:0;
 if((moving||requested||!ready)&&now-lastDraw>=wait){
  requested=false;lastDraw=now;clock=now/1000;
  try{tick(clock)}catch(err){fallback();return}
 }
 if(moving||requested||!ready)frame=requestAnimationFrame(animate);
}
function fallback(){
 canRun=false;ready=false;track.classList.remove('spatial');art.classList.remove('shown','dragging');
 art.removeAttribute('tabindex');art.removeAttribute('role');art.removeAttribute('aria-label');restore.hidden=true;
 track.style.removeProperty('--travel');window.nuoboOrbit=null;
 if(window.nuoboStage)window.nuoboStage.show(active);
}
function reset(){dragAngle=0;controlX=controlY=0;restore.hidden=true;wake()}
function enable(){
 if(pref.matches||!render){fallback();return}
 window.nuoboOrbit={select:choose};
 art.setAttribute('tabindex','0');art.setAttribute('role','group');
 track.classList.add('spatial');layout()
}
function pressed(e){
 if(!canRun||e.button!==0||e.target.closest('button'))return;
 drag={id:e.pointerId,x:e.clientX,start:manual};
 art.setPointerCapture(e.pointerId);art.classList.add('dragging');
}
function point(e){
 if(!canRun)return;
 if(drag&&drag.id===e.pointerId){
  dragAngle=drag.start+TAU*(e.clientX-drag.x)/max(width*.84,220);
  restore.hidden=false;controlX=controlY=0;wake()
 }else if(e.pointerType==='mouse'&&!drag){
  const rect=art.getBoundingClientRect();
  controlX=((e.clientX-rect.x)/rect.width-.5)*.36;
  controlY=((e.clientY-rect.y)/rect.height-.5)*.15;wake()
 }
}
function end(e){
 if(drag?.id!==e.pointerId)return;
 drag=null;art.classList.remove('dragging')
}
try{
 render=createRenderer(product,matchMedia('(max-width: 740px)').matches||navigator.hardwareConcurrency<=4);
 product.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
 product.addEventListener('webglcontextrestored',()=>{render=createRenderer(product,true);enable()});
 on(art,'pointerdown',pressed);on(art,'pointermove',point);
 on(art,'lostpointercapture',end);on(art,'pointercancel',end);on(art,'pointerup',end);
 on(art,'pointerleave',()=>{controlX=controlY=0;wake()});
 art.addEventListener('keydown',e=>{
  if(!canRun||e.target!==art)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();dragAngle+=(e.key==='ArrowLeft'?-1:1)*PI/6;restore.hidden=false;wake()
  }else if(e.key==='Home'||e.key==='Escape'){e.preventDefault();reset()}
 });
 restore.addEventListener('click',reset);art.addEventListener('dblclick',reset);
 on(window,'scroll',()=>{if(track.classList.contains('spatial'))readPosition()});
 on(window,'resize',()=>{if(track.classList.contains('spatial'))layout()});
 on(window,'pageshow',()=>{if(track.classList.contains('spatial'))layout()});
 on(document,'visibilitychange',()=>{if(track.classList.contains('spatial'))readPosition()});
 on(pref,'change',enable);enable();
 // A direct product or section link must survive the extra height of the showcase.
 if(location.hash && scrollY<2 && window.nuoboStage){
  const key=location.hash.slice(1);
  const node=document.getElementById(['catalog','christmas','halloween'].includes(key)?'products':key);
  if(node&&node.closest('main')&&!node.closest('.showcase'))node.scrollIntoView({behavior:'instant'});
 }
 const preload=i=>{if(i>2||!render)return;const job=()=>{if(!pref.matches)render.prepare(i);preload(i+1)};
  if('requestIdleCallback' in window)requestIdleCallback(job,{timeout:1500});else setTimeout(job,450)
 };
 preload(1)
}catch{fallback()}
