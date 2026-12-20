const $=id=>document.getElementById(id),app=$('app'),stage=$('stage'),fx=$('shine'),full=$('full');
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b)),reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
let x=0,y=0,z=0,tx=0,ty=0,tz=0,last=0,freeze=0,automatic=false,wakeHandle,dirty=true;
let art=$('art');let gl=art.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false});
const tiny=matchMedia('(pointer:coarse)').matches||innerWidth<720;
const imgs=[],waiting=[],low=[],recent=new Set();
const cacheLimit=tiny?6:16;
function retain(i){
 recent.delete(i);recent.add(i);
 while(recent.size>cacheLimit){
 let victim=recent.values().next().value;recent.delete(victim);
 if(imgs[victim]&&imgs[victim].close)imgs[victim].close();
 imgs[victim]=null;
 }
}
const smallFrames=JSON.parse($('previews').textContent);$('previews').remove();
const frames=JSON.parse($('pictures').textContent);
$('pictures').remove();
const bits=Uint8Array.from(atob($('field').textContent),c=>c.charCodeAt(0));
$('field').remove();
let tick=0;
function resize(){
 let w=Math.max(2,Math.min(3840,Math.round(stage.getBoundingClientRect().width*Math.max(1.65,devicePixelRatio)))),h=Math.round(w*1290/2796);
 if(art.width===w&&art.height===h)return;
 art.width=w;art.height=h;fx.width=Math.min(w,1300);fx.height=Math.round(fx.width*1290/2796);if(gl)gl.viewport(0,0,w,h);dirty=true
}
new ResizeObserver(resize).observe(stage);resize();
function load(i){
 if(i<0||i>=frames.length)return;
 if(imgs[i]){retain(i);return imgs[i]}
 if(waiting[i])return waiting[i];
 waiting[i]=(async()=>{
 let a;
 if(typeof createImageBitmap==='function'){
 const raw=atob(frames[i]), bytes=new Uint8Array(raw.length);
 for(let k=0;k<raw.length;k++)bytes[k]=raw.charCodeAt(k);
 try{a=await createImageBitmap(new Blob([bytes],{type:'image/webp'}))}catch{}
 }
 if(!a){a=new Image();a.src='data:image/webp;base64,'+frames[i];await a.decode()}
 imgs[i]=a;retain(i);dirty=true;waiting[i]=null;return a
 })();return waiting[i]
}
function setup(){
 const p=gl.createProgram();
 const vertex='attribute vec2 corner; varying vec2 uv;void main(){gl_Position=vec4(corner,0.,1.);uv=corner*vec2(.5,-.5)+.5;}';
 const frag=`precision highp float;
 varying vec2 uv;
 uniform sampler2D a,b,flow,depths;
 uniform float phase;
 uniform vec4 controls;
 void main(){
 float pos=controls.x,tilt=controls.y,zoom=controls.z,t=controls.w;
 vec2 q=(uv-.5)/(1.045+.39*zoom)+.5;
 q+=vec2(-.008,-.046)*zoom;
 vec2 grid=(q*vec2(70.,32.3)+.5)/vec2(71.,33.);
 vec2 layer=(texture2D(depths,grid).ra*255.-128.)/125.;
 float d=mix(layer.x,layer.y,phase);
 q.y-=tilt*.020*d; q.x-=(pos-.5)*.012*d;
 vec2 v=(texture2D(flow,(q*vec2(70.,32.3)+.5)/vec2(71.,33.)).ra*255.-128.)/(12.*vec2(700.,323.));
 vec4 first=texture2D(a,q-v*t);
 vec4 second=texture2D(b,q+v*(1.-t));
 vec3 delta=abs(first.rgb-second.rgb);
 float dist=max(max(delta.r,delta.g),delta.b);
 float factor=mix(t,smoothstep(.25,.75,t),smoothstep(.055,.23,dist));
 gl_FragColor=mix(first,second,factor);
 }`;
 for(let [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,frag]]){
  let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const attr=gl.getAttribLocation(p,'corner');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
 const un=n=>gl.getUniformLocation(p,n);
 const ua=un('a'),ub=un('b'),uc=un('controls');gl.uniform1i(un('flow'),2);
 gl.uniform1i(un('depths'),3);
 const up=un('phase'),depthPair=new Uint8Array(2*71*33);
 const slots=[null,null,-1];
 for(let k=0;k<4;k++){
 gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 for(let par of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,par,gl.LINEAR);
 for(let par of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,par,gl.CLAMP_TO_EDGE)
 }
 return (i,j,t)=>{
 let s=i%2,r=j%2;
 for(let n of [i,j])if(slots[n%2]!==texture(n)){
 gl.activeTexture(gl.TEXTURE0+n%2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture(n));slots[n%2]=texture(n)
 }
 const base=Math.min(i,frames.length-2),len=71*33*2;
 if(slots[2]!==base){gl.activeTexture(gl.TEXTURE2);gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE_ALPHA,71,33,0,gl.LUMINANCE_ALPHA,gl.UNSIGNED_BYTE,bits.subarray(len*base,(base+1)*len));slots[2]=base;
 gl.activeTexture(gl.TEXTURE3);
 const start=(frames.length-1)*len+base*len/2;
 for(let n=0;n<len/2;n++){
 depthPair[n*2]=bits[start+n];depthPair[n*2+1]=bits[start+n+len/2];
 }
 gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE_ALPHA,71,33,0,gl.LUMINANCE_ALPHA,gl.UNSIGNED_BYTE,depthPair);
 }
 gl.uniform1f(up,i-base+t);
 gl.uniform1i(ua,s);gl.uniform1i(ub,r);gl.uniform4f(uc,(x+1)/2,y,z,t);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
 }
}
function fallback(){
 const c=art.getContext('2d');
 return (i,j,t)=>{
 const w=art.width,h=art.height,scale=1.045+.39*z;
 c.globalAlpha=1;
 for(let k of [i,j]){c.drawImage(texture(k),w*((1-scale)*.5+-.015*z),h*((1-scale)*.5+y*.013+.046*z),w*scale,h*scale);c.globalAlpha=t}
 }
}
let fullPair=false;
function texture(i){return fullPair ? imgs[i] : low[i]}
let render;
try{render=gl?setup():fallback()}catch(e){
 const node=art.cloneNode();art.replaceWith(node);art=node;gl=null;render=fallback();
}
art.addEventListener('webglcontextlost',e=>e.preventDefault());
art.addEventListener('webglcontextrestored',()=>{render=setup();dirty=true});
const c=fx.getContext('2d'),sprite=document.createElement('canvas');sprite.width=sprite.height=100;
const b=sprite.getContext('2d'),grad=b.createRadialGradient(50,50,0,50,50,50);grad.addColorStop(0,'white');grad.addColorStop(.13,'#ffe4f8ef');grad.addColorStop(.43,'#ee9eff59');grad.addColorStop(1,'#c768ff00');b.fillStyle=grad;b.fillRect(0,0,100,100);
let seed=357;
const rand=()=>((seed=seed*16807%2147483647)/2147483647);
const dust=Array.from({length:49},()=>[rand(),rand(),rand(),rand()*6.28]);
function sheen(t){
 c.clearRect(0,0,fx.width,fx.height);
 for(let [u,v,d,p] of dust){
 let a=(u+.016*Math.cos(p+t*.58)+x*(d-.34)*.054)*fx.width,h=(v+.028*Math.sin(t*.47+p)+y*d*.032)*fx.height;
 if(a>.39*fx.width&&a<.61*fx.width&&h<fx.height*.52)continue;
 let r=(.002+.0035*d*d)*fx.width;
 c.globalAlpha=.09+.63*(.5+.5*Math.cos(t*1.6+p))**3;c.drawImage(sprite,a-r,h-r,2*r,2*r);
 if(d>.85){c.drawImage(sprite,a-1.4*r,h-.65,2.8*r,1.3);c.drawImage(sprite,a-.7,h-1.9*r,1.4,3.8*r)}
 }
}
function reset(){if(automatic)auto(false);tx=ty=tz=0;freeze=performance.now()+130}
function center(){if(!automatic)tx=ty=0}

function auto(on){
 automatic=on;
 app.classList.toggle('still',on);if(!on){x=0;y=0;z=tz=0;}
 $('interact').setAttribute('aria-pressed',String(!on));
 $('original').setAttribute('aria-pressed',String(on));
 stage.setAttribute('aria-label',on?'霓光之城静态原图':'移动鼠标探索视角，滚轮缩放，双击复位');
 pointers.clear();
 tx=ty=0;dirty=true;
 if(app.classList.contains('wide'))wake();
}
for(const id of ['original','interact'])$(id).onclick=e=>{auto(id==='original');if(e.detail)$(id).blur()};
