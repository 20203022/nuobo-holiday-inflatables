// Nuobo parametric product studies. Dimensions are visual ratios, not patterns for production.
export const PI=Math.PI, TAU=2*PI, STRIDE=12;
const {sin,cos,abs,sqrt,pow,hypot,max,min}=Math;
const W=[.978,.95,.92],R=[.934,.026,.068],G=[.018,.55,.325],B=[.044,.047,.059],K=[.055,.023,.03],F=[1,.802,.66],O=[1,.473,.036],Y=[1,.716,.235];
const times=(c,v)=>[c[0]*v,c[1]*v,c[2]*v];
const power=(a,b)=>Math.sign(a)*pow(abs(a),b);
const curve=(path,t)=>{
 const s=min(.99999999,max(0,t))*(path.length-1),i=Math.floor(s),f=s-i;
 const a=path[max(0,i-1)],b=path[i],c=path[i+1],d=path[min(path.length-1,i+2)];
 return b.map((v,k)=>v+.5*f*(c[k]-a[k]+f*(2*a[k]-5*v+4*c[k]-d[k]+f*(-a[k]+3*v-3*c[k]+d[k]))));
};
function meshFactory(low){
 const vertices=[],indices=[];
 function skin(n,m,at,color,gloss=.12,stamp=-1){
  n=max(6,Math.round(n*(low ? .54 : 1)));m=max(4,Math.round(m*(low ? .55 : 1)));
  const offset=vertices.length/STRIDE,stack=[];
  for(let j=0;j<=m;j++)for(let i=0;i<n;i++)stack.push(at((i/n-.5)*TAU,j/m));
  for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
   const h=j*n+i,p=stack[h],l=stack[j*n+(i+n-1)%n],r=stack[j*n+(i+1)%n],b=stack[max(0,j-1)*n+i],t=stack[min(m,j+1)*n+i];
   const ax=r[0]-l[0],ay=r[1]-l[1],az=r[2]-l[2],bx=t[0]-b[0],by=t[1]-b[1],bz=t[2]-b[2];
   let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;
   const d=hypot(x,y,z)||1,al=(i/n-.5)*TAU, v=j/m;
   const col=typeof color==='function'?color(al,v,p):color;
   vertices.push(p[0],p[1],p[2],x/d,y/d,z/d,col[0],col[1],col[2],gloss,stamp<0?-1:al/2.45+.5,stamp<0?-1:(stamp+(1-v))/3);
   if(j<m){
    const a=offset+h,c=offset+j*n+(i+1)%n;
    indices.push(a,c,a+n,a+n,c,c+n)
   }
  }
 }
 // A sweep follows a curved spine with independent radial/depth profiles.
 function tube(path,col,n=40,m=32,gloss=.115,crease=.004){
  let prev,A,nx,ny;
  skin(n,m,(a,t)=>{
   if(prev!==t){
    const B=curve(path,t-.0004),C=curve(path,t+.0004),d=hypot(C[0]-B[0],C[1]-B[1])||1;
    nx=(C[1]-B[1])/d;ny=(B[0]-C[0])/d;prev=t;A=curve(path,t)
   }
   const fold=1+crease*(sin(17*a+12*t)*cos(14*t)+sin(9*a-7*t)+sin(33*a-20*t)*.4);
   const X=max(.0005,A[3])*fold*sin(a);
   return [A[0]+nx*X,A[1]+ny*X,A[2]+max(.0005,A[4]??A[3])*fold*cos(a)]
  },col,gloss)
 }
 function oval(x,y,z,w,h,l,col,n=36,m=22,s=1,angle=0,gloss=.115){
  const c=cos(angle),d=sin(angle);
  skin(n,m,(a,t)=>{
   const elevation=(t-.5)*(PI-.001),scale=power(cos(elevation),s);
   const X=w*power(sin(a),s)*scale,Y=h*power(sin(elevation),s);
   return [x+c*X-d*Y,y+d*X+c*Y,z+l*scale*power(cos(a),s)]
  },col,gloss)
 }
 const bind=(x,y,z,w,h,l,col,s=.5,g=.13)=>oval(x,y,z,w,h,l,col,52,20,s,0,g);
 function pipe(pts,r,c,n=14,k=22){
  tube(pts.map(([x,y,z,scale])=>[x,y,z,r*(scale??1)]),c,n,k,.11,0);
 }
 function lathe(ys,c,n=68,m=42,rough=.004,gloss=.14){
  tube(ys.map(([y,w,l,xc=0,zc=0])=>[xc,y,zc,w,l??w]),c,n,m,gloss,rough)
 }
 function cane(x,y,z,scale=1){
  const p=[[0,-.84,.005],[0,-.822,.067],[0,-.772,.099],[0,-.60,.103],[0,-.30,.102],[0,.02,.102],[0,.28,.102],[0,.47,.101],[-.05,.598,.101],[-.18,.66,.101],[-.302,.617,.101],[-.37,.51,.1],[-.39,.4,.093],[-.395,.36,.065],[-.395,.346,.001]];
  tube(p.map(([u,v,r])=>[x+(u-v*.16)*scale,y+(v+u*.16)*scale,z,r*scale]),
   (a,t)=>cos(a+TAU*(8*t+1.4*sin(5.38*t-1.67)))>.18?W:R,48,190,.16,.002)
 }
 function hands(snow){
  for(const sign of [-1,1]){
   const X=p=>sign*p;
   const h=snow ? -.14 : 0;
   const path=[[.43,3.35,.01,.204],[.67,3.45,.018,.32],[1,3.45,.045,.293],[1.30,3.54,.06,.28],[1.52,3.72,.082,.268],[1.66,3.89,.125,.248],[1.67,3.922,.136,.18]];
   tube(path.map(([x,y,z,r])=>[X(x),y+h,z,r]),(a,v)=>times(snow?W:R,.77+.23*min(1,v*3)),48,46,.13,.009);
   oval(X(1.61),3.83+h,.12,.278,.126,.276,snow?[.68,.75,.85]:W,44,14,.55,-sign*.66);
   oval(X(1.79),4.064+h,.15,.254,.346,.231,snow?R:G,44,26,.81,-sign*.66);
   oval(X(1.575),4.10+h,.222,.121,.211,.136,snow?R:G,28,16,.92,sign*.25);
  }
  cane(1.97,4.14+hShift(snow),.34,1.02);
 }
 function hShift(snow){return snow ? -.14 : 0}
 function santa(){
  // Black boots and double soles
  for(const s of [-1,1]){
   const boot=[[.006,.028,.05,.57,.19],[.04,.514,.70,.57,.19],[.136,.545,.76,.57,.19],[.375,.517,.7,.558,.17],[.56,.43,.54,.48,.083],[.76,.374,.426,.385,0],[1.04,.372,.402,.36,0],[1.2,.22,.24,.35,0]];
   lathe(boot.map(([y,w,d,x,z])=>[y,w,d,x*s,z]),B,54,42,.01,.19);
   oval(.556*s,.067,.199,.552,.07,.755,[.042,.037,.05],46,14,.74)
  }
  // Coat is one continuous inflated form. Placket, cuffs and belt follow its curvature.
  lathe([[.76,.1,.1],[.82,.60,.451],[.99,.75,.62],[1.28,.878,.735],[1.61,.956,.82],[1.83,.979,.854],[2.15,.979,.85],[2.43,.954,.831],[2.8,.902,.77],[3.21,.824,.69],[3.54,.78,.655],[3.685,.61,.555],[3.78,.14,.13]],
    (a,t,p)=>times(abs(a)<.153&&p[1]>1.69?W:R,1-.15*pow(abs(t-.5)*2,5)),96,76,.008,.14);
  lathe([[1.57,.938,.783],[1.604,.984,.85],[1.668,1.004,.87],[1.846,1.01,.89],[1.905,1.005,.886],[1.935,.965,.83]],W,80,20,.004);
  lathe([[2.04,.94,.804],[2.069,1.005,.889],[2.16,1.012,.893],[2.30,1.005,.889],[2.375,.996,.878],[2.406,.935,.819]],B,80,18,.004,.2);
  bind(0,2.23,.883,.256,.195,.043,Y,.24,.52);
  bind(0,2.23,.928,.164,.112,.012,B,.26,.1);
  for(const [y,z]of[[2.79,.781],[3.27,.682]])oval(0,y,z,.099,.104,.057,B,24,14);
  hands(false);
  // Soft printed face and sculpted layered white beard
  oval(0,4.035,0,.697,.676,.62,[.97,.938,.903],68,44);
  oval(0,4.344,.085,.596,.546,.567,F,64,40,.91);
  lathe([[3.43,.025,.032,0,.49],[3.53,.32,.225,0,.445],[3.736,.623,.42,0,.32],[3.975,.759,.511,0,.235],[4.11,.678,.46,0,.186],[4.20,.48,.35,0,.128]],
    (a,t)=>times(W,.83+.17*sin(PI*t)),80,40,.006);
  for(const s of [-1,1]){
   oval(s*.517,4.028,.366,.233,.268,.211,W,30,18,1,s*.29);
   oval(s*.368,4.186,.527,.1,.056,.03,[1,.42,.34],22,12);
   pipe([[s*.104,4.289,.648,.48],[s*.153,4.344,.642,1.15],[s*.218,4.355,.622,1.22],[s*.277,4.324,.606,.9],[s*.30,4.295,.583,.3]],.022,K);
   pipe([[s*.104,4.446,.647,.64],[s*.175,4.482,.626,1],[s*.25,4.476,.60,.8],[s*.304,4.44,.576,.1]],.042,[1,.95,.876]);
   tube([[s*.03,4.095,.717,.036],[s*.133,4.067,.727,.114],[s*.264,4.069,.689,.13],[s*.4,4.114,.616,.093],[s*.502,4.19,.514,.005]],W,34,26,.13,.004)
  }
  oval(0,3.972,.747,.119,.049,.04,[.48,.065,.065],32,18);
  oval(0,4.178,.704,.147,.132,.142,[1,.59,.37],42,26);
  // Bent fabric cap
  tube([[0,4.56,0,.50,.496],[0,4.711,0,.604,.536],[-.036,4.922,0,.552,.472],[-.18,5.126,.01,.405,.374],[-.45,5.252,.019,.252,.246],[-.715,5.243,.04,.159,.16],[-.96,5.094,.087,.081,.096],[-1.01,4.947,.118,.032,.035]],R,70,54,.15,.008);
  bind(0,4.658,0,.647,.132,.59,W,.59);
  oval(-1.01,4.915,.116,.202,.214,.203,W,34,24)
 }
 function pumpkin(){
  const settings=[[1,1.254,1.07,.886,2],[2.57,1.074,.96,.843,1],[4.092,.899,.829,.786,0]];
  for(const [y,w,h,dep,stamp]of settings){
   skin(110,68,(a,t)=>{
    const v=t*2-1, f=pow(max(.000001,1-v*v),.48);
    const rib=1-.031*pow(.5+.5*cos(10*a+.1),4)*f+.003*sin(24*a+12*t)*sin(7*t);
    return [w*f*rib*sin(a),y+h*v,dep*f*rib*cos(a)]
   },(a,t)=>times(O,1-.25*pow(abs(2*t-1),4)-.047*pow(.5+.5*cos(10*a+.1),4)),.133,stamp);
  }
  for(const s of [-1,1]){
   tube([[s*.58,3.05,.11,.263],[s*.912,3.27,.007,.221],[s*1.124,3.53,-.11,.126],[s*1.24,3.746,-.162,.004]],(a,t)=>abs(a)>.9&&abs(a)<1.62?R:K,36,26);
   tube([[s*.42,4.514,-.027,.297],[s*.524,4.722,-.02,.234],[s*.626,4.912,-.007,.114],[s*.688,4.984,0,.004]],(a,t)=>abs(a)<.95&&t<.86?[1,.77,.51]:O,38,26);
  }
  tube([[0,4.792,0,.278],[0,4.997,0,.216],[-.067,5.215,.028,.17],[-.165,5.378,.008,.126],[-.214,5.425,0,.024]],G,48,32,.16,.012);
  bind(0,4.873,0,.31,.129,.306,[.025,.637,.36],.69)
 }
 function snowman(){
  skin(90,54,(a,t)=>{
   const v=(t-.5)*(PI-.002),f=power(cos(v),.84)*(1+.006*sin(12*a));
   return [1.197*f*sin(a),1.25+1.235*power(sin(v),.84),1.025*f*cos(a)]
  },(a,t)=>[.205+.526*t,.565+.322*t,.993],.165);
  oval(0,2.665,0,.91,1.04,.795,[.868,.925,.989],76,50);
  hands(true);
  for(const [y,z]of [[2.27,.777],[2.74,.801],[3.14,.721]])oval(0,y,z,.09,.094,.046,B,24,12);
  bind(0,3.495,0,.727,.18,.694,R,.65);
  tube([[-.33,2.251,.719,.159,.045],[-.31,2.44,.775,.16,.06],[-.372,2.974,.755,.142,.064],[-.38,3.34,.617,.146,.091],[-.375,3.49,.58,.117,.092]],
    (a,t)=>t>.05&&t<.12||t>.18&&t<.218?W:R,32,48);
  oval(0,4.045,0,.661,.64,.63,[.935,.955,1],68,42);
  for(const s of [-1,1]){
   oval(s*.211,4.19,.58,.057,.085,.041,B,24,18);
   oval(s*.192,4.215,.616,.014,.019,.01,W,12,8);
   oval(s*.405,4.056,.492,.084,.106,.036,[1,.55,.54],26,16)
  }
  pipe([[-.393,4.047,.515],[-.293,3.887,.556],[-.147,3.789,.574],[0,3.762,.578],[.147,3.789,.574],[.293,3.887,.556],[.393,4.047,.515]],.0195,B,12,40);
  oval(0,4.056,.716,.1,.099,.193,[1,.392,.06],30,20);
  bind(0,4.934,0,.593,.471,.561,B,.34,.21);
  bind(0,4.673,.006,.599,.065,.57,R,.21);
  bind(0,4.549,0,.824,.079,.817,B,.55,.18);
  for(const s of [-1,1])oval(-.294+s*.073,4.821,.546,.064,.15,.031,G,26,16,1,-s*.81);
  for(let i=0;i<3;i++)oval(-.307+.051*(i-1),4.743+(i===1?.038:0),.565,.049,.05,.05,R,18,12)
 }
 return function build(index){
  [santa,pumpkin,snowman][index]();
  return {v:new Float32Array(vertices),i:new Uint32Array(indices)}
 }
}
export function build(index,low){return meshFactory(low)(index)}



// Draw the three screen-printed pumpkin faces as a texture atlas, wrapped around the lobes.
export function paint(){
 const c=document.createElement('canvas');c.width=768;c.height=2304;
 const g=c.getContext('2d');g.scale(.768,.768);
 const ink='#140d16',red='#b31b1b',cream='#ffd199';
 function oval(x,y,w,h,color,angle=0){g.beginPath();g.ellipse(x,y,w,h,angle,0,TAU);g.fillStyle=color;g.fill()}
 function line(d,col,w=9){g.lineCap='round';g.strokeStyle=col;g.lineWidth=w;g.stroke(new Path2D(d))}
 function shape(d,col){g.fillStyle=col;g.fill(new Path2D(d))}
 function both(draw){for(const sign of [1,-1]){g.save();if(sign<0){g.translate(1000,0);g.scale(-1,1)}draw();g.restore()}}
 function stitches(x,y,z){g.save();g.translate(x,y);g.rotate(z);line('M0 -64V64',ink,5);for(let i=-2;i<=2;i++)line('M-22 '+i*23+'l48 -5',ink,5);g.restore()}
 both(()=>{
  shape('M179 395Q230 205 400 166L413 355Z',red);
  shape('M210 377Q250 248 386 201L395 352Z',ink);
  oval(320,343,37,33,red);
  shape('M500 472C444 630 245 645 115 433Q107 699 287 790Q377 849 458 753Q474 728 500 734Z',red);
  shape('M501 471C444 607 230 616 112 421Q160 704 291 756Q379 816 454 721Q474 694 503 704Z',ink);
  shape('M245 534Q247 639 300 688L300 557Z',cream);
  shape('M375 742Q402 708 417 617Q373 668 375 742',cream);
  stitches(143,455,-.52)
 });
 shape('M500 469Q356 369 500 371Q644 369 500 469Z',ink);
 line('M500 450v56',ink,11);
 g.translate(0,1000);
 both(()=>{
  shape('M56 363Q97 156 285 146C462 156 491 474 350 562Q355 655 317 651Q294 645 303 577Q220 534 217 686Q179 767 168 576Q147 497 119 587Q95 620 89 494Z',red);
  oval(273,359,196,206,ink,-.23);
  for(let k=0;k<7;k++){
    const a=k*TAU/7;
    oval(273+sin(a)*115,357-cos(a)*115,47,82,red,a);
    oval(273+sin(a)*115,357-cos(a)*115,41,73,cream,a)
  }
  oval(273,357,44,50,red);oval(273,357,34,38,cream);oval(273,357,15,19,red);
  stitches(151,158,-.4);stitches(222,763,-.1)
 });
 shape('M500 495L553 568 500 695 447 568Z',ink);
 for(let i=0;i<3;i++)line('M'+(440+10*i)+' '+(130+i*22)+'q'+(60-10*i)+' -13 '+(120-i*20)+' 0',ink,6);
 g.translate(0,1000);
 both(()=>{
  oval(273,449,187,160,ink,-.19);oval(303,432,36,44,'#b71222');
  line('M503 397Q442 219 255 215M493 398Q413 372 399 390M112 471Q70 393 74 300M164 584Q116 645 245 775',ink,11);
  stitches(128,289,.49);
  shape('M481 547Q328 686 479 650Z',ink);
  shape('M501 873Q231 870 190 784Q258 688 331 714Q407 738 500 718Z',ink);
  shape('M501 840Q288 840 253 770Q300 719 362 751Q443 776 501 750Z',cream);
  for(let x=337;x<500;x+=63)line('M'+x+' 779l6 56',ink,11)
 });
 line('M500 792v77',ink,12);
 return c
}
