import {build,paint,STRIDE} from "./models.js";
const {sin,cos,hypot,min,max}=Math;
export function axes(yaw,pitch,roll){
 const a=sin(yaw),b=cos(yaw),c=sin(pitch),d=cos(pitch),e=sin(roll),f=cos(roll);
 // Right-handed world, y-up. Columns for yaw, then pitch, then roll.
 return new Float32Array([b*f-a*c*e,b*e+a*c*f,-a*d,-d*e,d*f,c,a*f+b*c*e,a*e-b*c*f,b*d])
}
const vert=`
attribute vec3 pos,normal,color;
attribute vec2 texcoord;
attribute float sheen;
uniform mat3 basis;
uniform vec2 scale,offset;
uniform float dist;
varying vec3 N,P,local,C;
varying float spec;
varying vec2 uv;
void main(){
 local=pos;P=basis*(pos-vec3(0.,2.69,0.));N=basis*normal;
 C=color;spec=sheen;uv=texcoord;
 float z=dist-P.z;
 gl_Position=vec4(P.xy*scale*dist+offset*z,-P.z*.6,z);
}
`;
const frag=`
precision highp float;
varying vec3 N,P,local,C;
varying float spec;
varying vec2 uv;
uniform vec3 accent;
uniform sampler2D atlas;
uniform float dist;
float rand(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
 vec3 base=C;
 if(uv.y>=0. && uv.x>0. && uv.x<1. && local.z>0.){
  vec4 printCol=texture2D(atlas,uv);
  base=mix(base,printCol.rgb,printCol.a);
 }
 vec3 view=normalize(vec3(0.,0.,dist)-P);
 float grain=rand(gl_FragCoord.xy);
 float fold=sin(28.*local.y+7.*local.x)*sin(local.y*12.+local.z*33.);
 vec3 n=normalize(N+.010*fold*vec3(1.,.3,-.5)+.008*(grain-.5));
 float face=max(0.,dot(view,n));
 vec3 L=normalize(vec3(-.48,.68,.78));
 vec3 H=normalize(L+view);
 float key=dot(n,L)*.5+.5;
 float fill=max(0.,dot(n,normalize(vec3(.87,.2,.31))));
 float up=.5+.5*n.y;
 float value=.26+.49*key+.24*face+.105*up+.06*fill;
 float pleat=sin(local.y*37.+8.0*local.z)*sin(local.x*68.+sin(local.y*13.)*1.6+local.z*39.);
 float thread=0.5+0.5*cos(atan(local.x,local.z)*10.);
 float seam=pow(thread,165.)*smoothstep(.42,.69,length(local.xz));
 float joint=uv.y>=0.? .19*(1.-smoothstep(.0,.145,min(abs(local.y-1.9),abs(local.y-3.38)))) : .0;
 value*=1.+fold*.019+pleat*.009-.086*seam-joint;
 vec3 front=base*(value*vec3(1.015,.987,.99)+vec3(.029,.02,.0)*key);
 float shine=pow(max(0.,dot(H,n)),34.);
 float edge=pow(1.-face,3.);
 float hot=max(dot(normalize(vec3(-.92,.75,-.24)),n),0.);
 float back=max(dot(normalize(vec3(.975,.24,-.28)),n),0.);
 vec3 light=spec*(1.08*shine*vec3(1.,.9,.74)+vec3(.76,.80,1.)*pow(max(0.,dot(n,normalize(vec3(.65,.4,.64)))),50.));
 light+=edge*(.12*vec3(.55,.72,.99)+1.62*hot*vec3(1.,.7,.37)+1.12*back*accent);
 light+=.16*pow(1.-up,2.)*accent*max(0.,1.-local.y*.5);
 float fade=smoothstep(-.12,.24,local.y);
 gl_FragColor=vec4((front+light+vec3(.021*(grain-.5)))*(.58+.42*fade),1.);
}
`;
// Track the projected crown and sole through rotation. The fit limit leaves
// breathing room at the edge of the canvas and keeps the floor glow anchored.
function bounds(v){
 const points=[];
 for(let k=0;k<v.length;k+=STRIDE*3){
  if(v[k+1]<.64||v[k+1]>4.70)points.push(v[k],v[k+1]-2.69,v[k+2])
 }
 return new Float32Array(points)
}
function frame(m,p,ratio){
 const a=m.bounds,M=p.axes,d=p.distance;
 let lo=0,hi=0;
 for(let i=0;i<a.length;i+=3){
  const x=a[i],y=a[i+1],z=a[i+2];
  const Y=(x*M[1]+y*M[4]+z*M[7])*d/(d-(x*M[2]+y*M[5]+z*M[8]));
  if(Y<lo)lo=Y;
  if(Y>hi)hi=Y
 }
 p.zoom=Math.min(p.zoom,.924/(ratio*(hi-lo)));
 p.y=-(hi+lo)*ratio*p.zoom*.5;
 p.floor=-lo;
}
// WebGL 1 for broad support. Each assembled figure is a single indexed draw.
function webgl(canvas,gl,low){
 const prog=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
  const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(prog,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);
 const attrs=[['pos',3,0],['normal',3,3],['color',3,6],['sheen',1,9],['texcoord',2,10]].map(([name,n,i])=>[gl.getAttribLocation(prog,name),n,i]);
 const u={};for(const name of ['basis','scale','offset','dist','accent','atlas'])u[name]=gl.getUniformLocation(prog,name);
 const texture=gl.createTexture();
 gl.bindTexture(gl.TEXTURE_2D,texture);
 for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
 gl.uniform1i(u.atlas,0);
 const models=[];
 function prepare(i){
  if(models[i])return models[i];
  const data=build(i,low);
  if(data.v.length/STRIDE>=65536)throw Error('Index capacity');
  const vertex=gl.createBuffer(),index=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,vertex);gl.bufferData(gl.ARRAY_BUFFER,data.v,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(data.i),gl.STATIC_DRAW);
  if(i===1){
   const art=paint();
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,art)
  }
  return models[i]={vertex,index,count:data.i.length,bounds:bounds(data.v)}
 }
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
 function draw(i,pose,overlay=false){
  const w=canvas.width,h=canvas.height,m=prepare(i),s=min(w/5.56,h/6.02)*pose.zoom;
  gl.viewport(0,0,w,h);gl.clear(overlay?gl.DEPTH_BUFFER_BIT:(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT));
  gl.bindBuffer(gl.ARRAY_BUFFER,m.vertex);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.index);
  for(const [slot,n,offset] of attrs){
   gl.enableVertexAttribArray(slot);gl.vertexAttribPointer(slot,n,gl.FLOAT,false,STRIDE*4,offset*4)
  }
  gl.uniformMatrix3fv(u.basis,false,pose.axes);gl.uniform2f(u.scale,2*s/w,2*s/h);gl.uniform2f(u.offset,2*pose.x,2*pose.y);
  gl.uniform1f(u.dist,pose.distance);gl.uniform3fv(u.accent,pose.tint);
  gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,0)
 }
 return {prepare,draw,frame:(p,ratio)=>frame(prepare(p.i),p,ratio),kind:'webgl'}
}
// Same solid geometry with a lower tessellation and a Z buffer when GPU rendering isn't available.
function software(canvas){
 const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)throw Error('Canvas unavailable');
 const models=[];let depth,image,tex,W,H;
 function prepare(i){
  if(models[i])return models[i];
  const {v,i:indices}=build(i,true);
  if(i===1){const image=paint();tex=image.getContext('2d').getImageData(0,0,image.width,image.height).data}
  return models[i]={v,indices,bounds:bounds(v),screen:new Float32Array(v.length/STRIDE*8)}
 }
 function draw(index,pose,overlay=false){
  const {v,indices,screen:a}=prepare(index),M=pose.axes,w=canvas.width,h=canvas.height;
  if(W!==w||H!==h){
   W=w;H=h;depth=new Float32Array(w*h);image=ctx.createImageData(w,h)
  }
  const pixels=image.data;
  depth.fill(-100);if(!overlay)pixels.fill(0);
  const s=min(w/5.56,h/6.02)*pose.zoom,cx=(.5+pose.x)*w,cy=(.5-pose.y)*h;
  for(let j=0,k=0;j<v.length;j+=STRIDE,k+=8){
   const x=v[j],y=v[j+1]-2.69,z=v[j+2],d=M[2]*x+M[5]*y+M[8]*z;
   const f=pose.distance/(pose.distance-d);
   a[k]=cx+s*(M[0]*x+M[3]*y+M[6]*z)*f;a[k+1]=cy-s*(M[1]*x+M[4]*y+M[7]*z)*f;a[k+2]=d;
   const X=v[j+3],Y=v[j+4],Z=v[j+5],nx=M[0]*X+M[3]*Y+M[6]*Z,ny=M[1]*X+M[4]*Y+M[7]*Z,nz=M[2]*X+M[5]*Y+M[8]*Z;
   const l=.55+.236*(-nx*.45+ny*.62+nz*.72)+.22*max(0,nz)+.11*(ny+1)*.5;
   const edge=(1-min(1,Math.abs(nz)))**3;
   const spec=v[j+9]*320*Math.pow(max(0,-nx*.246+ny*.346+nz*.905),32);
   for(let m=0;m<3;m++)a[k+3+m]=255*v[j+6+m]*l+spec+edge*190*(max(0,-nx+ny*.3)*(1-.27*m)+max(0,nx)*pose.tint[m]);
   a[k+6]=v[j+10];a[k+7]=v[j+11]
  }
  for(let q=0;q<indices.length;q+=3){
   const A=8*indices[q],B=8*indices[q+1],C=8*indices[q+2],x=a[A],y=a[A+1],dx=a[B]-x,dy=a[B+1]-y,ex=a[C]-x,ey=a[C+1]-y;
   const area=dx*ey-dy*ex;
   if(Math.abs(area)<.001)continue;
   const l=max(0,Math.floor(x+min(0,dx,ex))),r=min(w-1,Math.ceil(x+max(0,dx,ex))),top=max(0,Math.floor(y+min(0,dy,ey))),bt=min(h-1,Math.ceil(y+max(0,dy,ey)));
   const textured=index===1&&a[A+7]>=0&&v[indices[q]*STRIDE+2]>.01;
   for(let yy=top;yy<=bt;yy++)for(let xx=l;xx<=r;xx++){
    const u=((xx-x)*ey-(yy-y)*ex)/area,b=(dx*(yy-y)-dy*(xx-x))/area,c=1-u-b;
    if(c<-.00001||u<-.00001||b<-.00001)continue;
    const p=yy*w+xx,D=c*a[A+2]+u*a[B+2]+b*a[C+2];
    if(D<depth[p])continue;
    depth[p]=D;
    let src=-1;
    if(textured){
     const U=c*a[A+6]+u*a[B+6]+b*a[C+6],V=c*a[A+7]+u*a[B+7]+b*a[C+7];
     if(U>=0&&U<1&&V<1)src=4*(Math.floor(V*2304)*768+Math.floor(U*768))
    }
    for(let j=0;j<3;j++){
     const k=3+j,value=c*a[A+k]+u*a[B+k]+b*a[C+k];
     pixels[p*4+j]=src>=0&&tex[src+3]>100?tex[src+j]*.94:value;
    }
    pixels[p*4+3]=255
   }
  }
  ctx.putImageData(image,0,0)
 }
 return {prepare,draw,frame:(p,ratio)=>frame(prepare(p.i),p,ratio),kind:'cpu'}
}
export function createRenderer(c,light){
 let gl;
 try{gl=c.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'low-power'})}catch{}
 return gl?webgl(c,gl,light||gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096):software(c)
}
