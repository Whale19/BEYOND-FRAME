const $=id=>document.getElementById(id),app=$('app'),stage=$('stage'),art=$('art'),fx=$('shine'),full=$('full');
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b)),reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
let x=0,y=0,z=0,tx=0,ty=0,tz=0,last=0,freeze=0,automatic=false,wakeHandle,dirty=true;
let gl=art.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false});
const tiny=matchMedia('(pointer:coarse)').matches||innerWidth<720;
const imgs=[],waiting=[],low=[],recent=new Set();
const cacheLimit=tiny?7:19;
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
 let w=Math.max(2,Math.min(3840,Math.round(stage.getBoundingClientRect().width*Math.max(1.5,devicePixelRatio)))),h=Math.round(w*1290/2796);
 if(art.width===w&&art.height===h)return;
 art.width=w;art.height=h;fx.width=Math.min(w,1300);fx.height=Math.round(fx.width*1290/2796);if(gl)gl.viewport(0,0,w,h);dirty=true
}
new ResizeObserver(resize).observe(stage);resize();
function load(i){
 if(i<0||i>53)return;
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
 uniform sampler2D a,b,flow;
 uniform vec4 controls;
 float ell(vec2 p,vec2 c,vec2 size){vec2 v=(p-c)/size;return exp(-dot(v,v));}
 void main(){
 float pos=controls.x,tilt=controls.y,zoom=controls.z,t=controls.w;
 vec2 q=(uv-.5)/(1.048+.285*zoom)+.5;
 q.y-=.046*zoom;
 float face=ell(q,vec2(.43+.031*pos,.313),vec2(.147,.21));
 float cloth=ell(q,vec2(.406+.041*pos,.571),vec2(.258,.41));
 float sash=ell(q,vec2(.224+.037*pos,.619),vec2(.145,.182));
 float lamp=ell(q,vec2(.8,.559),vec2(.145,.282));
 float depth=clamp(max(face*.98,cloth)+sash*.82+lamp*1.24,0.,1.56);
 q.y-=tilt*(.025*depth-.016);
 q.x-=(pos-.5)*2.*(.0045*depth-.0015);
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
 const slots=[null,null,-1];
 for(let k=0;k<3;k++){
 gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 for(let par of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,par,gl.LINEAR);
 for(let par of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,par,gl.CLAMP_TO_EDGE)
 }
 return (i,j,t)=>{
 let s=i%2,r=j%2;
 for(let n of [i,j])if(slots[n%2]!==texture(n)){
 gl.activeTexture(gl.TEXTURE0+n%2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture(n));slots[n%2]=texture(n)
 }
 const base=Math.min(i,52),len=71*33*2;
 if(slots[2]!==base){gl.activeTexture(gl.TEXTURE2);gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE_ALPHA,71,33,0,gl.LUMINANCE_ALPHA,gl.UNSIGNED_BYTE,bits.subarray(len*base,(base+1)*len));slots[2]=base}
 gl.uniform1i(ua,s);gl.uniform1i(ub,r);gl.uniform4f(uc,(x+1)/2,y,z,t);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
 }
}
function fallback(){
 const c=art.getContext('2d');
 return (i,j,t)=>{
 const w=art.width,h=art.height,scale=1.048+.285*z;
 c.globalAlpha=1;
 for(let k of [i,j]){c.drawImage(texture(k),w*((1-scale)*.5+x*.007),h*((1-scale)*.5+y*.02+.039*z),w*scale,h*scale);c.globalAlpha=t}
 }
}
let fullPair=false;
function texture(i){return fullPair ? imgs[i] : low[i]}
let render=gl?setup():fallback();
art.addEventListener('webglcontextlost',e=>e.preventDefault());
art.addEventListener('webglcontextrestored',()=>{render=setup();dirty=true});
const c=fx.getContext('2d'),sprite=document.createElement('canvas');sprite.width=sprite.height=100;
const b=sprite.getContext('2d'),grad=b.createRadialGradient(50,50,0,50,50,50);grad.addColorStop(0,'white');grad.addColorStop(.13,'#ffdd89ce');grad.addColorStop(.43,'#ff9f3230');grad.addColorStop(1,'#ff740000');b.fillStyle=grad;b.fillRect(0,0,100,100);
let seed=357;
const rand=()=>((seed=seed*16807%2147483647)/2147483647);
const dust=Array.from({length:86},()=>[rand(),rand(),rand(),rand()*6.28]);
function sheen(t){
 c.clearRect(0,0,fx.width,fx.height);
 for(let [u,v,d,p] of dust){
 let a=(u+.022*Math.cos(p+t*.64)+x*d*.043)*fx.width,h=(v+.041*Math.sin(p+t*.77)+y*d*.033)*fx.height;
 if(a>.345*fx.width&&a<.59*fx.width&&h<fx.height*.48)continue;
 let r=(.0026+.004*d*d)*fx.width;
 c.globalAlpha=.04+.68*(.5+.5*Math.cos(t*2.3+p))**3;c.drawImage(sprite,a-r,h-r,2*r,2*r);
 if(d>.93){c.drawImage(sprite,a-2.5*r,h-.7,5*r,1.4);c.drawImage(sprite,a-.7,h-1.6*r,1.4,3.2*r)}
 }
}
function reset(){if(automatic)auto(false);tx=ty=tz=0;freeze=performance.now()+130}
function center(){if(!automatic)tx=ty=0}

function auto(on){
 automatic=on;
 app.classList.toggle('still',on);if(!on){x=0;y=0;}
 $('interact').setAttribute('aria-pressed',String(!on));
 $('original').setAttribute('aria-pressed',String(on));
 stage.setAttribute('aria-label',on?'金伞流光静态原图':'移动鼠标探索视角，滚轮缩放，双击复位');
 pointers.clear();
 tx=ty=0;dirty=true;
 if(app.classList.contains('wide'))wake();
}
for(const id of ['original','interact'])$(id).onclick=e=>{auto(id==='original');if(e.detail)$(id).blur()};
