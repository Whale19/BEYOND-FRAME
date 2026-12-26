const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(x,a))
async function get(path){
 const r=await fetch(path);if(!r.ok)throw Error('无法加载 '+path);return r
}
export async function bitmap(path){
 const i=new Image();i.src=path;await i.decode();return i
}
export async function sequence(path,mid){
 const text=await (await get(path+'index.html')).text()
 const table=JSON.parse(text.match(/viewMap=(\{[^\n]*?\});/)[1])
 const knots=JSON.parse(text.match(/knots=(\[[^\]]+\])/)?.[1]||'null')
 const field=Uint8Array.from(atob(text.match(/id="field">([^<]+)/)[1]),c=>c.charCodeAt(0))
 const length=Object.keys(table).filter(k=>k.startsWith('p')).length
 const groups=new Map(),cache=new Map(),pending=new Set()
 let wanted=mid,dir=1,hd=true,limit=matchMedia('(pointer:coarse)').matches?5:11
 async function load(key){
  if(pending.has(key)||cache.has(key)||!table[key])return
  pending.add(key)
  const [url,from,to]=table[key]
  try{
   if(!groups.has(url))groups.set(url,get(path+url).then(r=>r.arrayBuffer()))
   const bytes=await groups.get(url)
   const blob=new Blob([new Uint8Array(bytes,from,to-from)],{type:key[0]=='p'?'image/webp':'image/avif'})
   const obj=URL.createObjectURL(blob)
   try{
    cache.set(key,await bitmap(obj))
    const list=[...cache.keys()].filter(k=>k[0]=='f')
    if(list.length>limit)cache.delete(list.sort((a,b)=>Math.abs(+b.slice(1)-wanted)-Math.abs(+a.slice(1)-wanted))[0])
   }finally{URL.revokeObjectURL(obj)}
  }catch(e){groups.delete(url);if(key[0]=='f')hd=false;else console.warn(e)}
  finally{pending.delete(key)}
 }
 let queue=Array.from({length},(_,i)=>i).sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid))
 async function preload(){while(queue.length)await load('p'+queue.shift())}
 function phase(x){
  if(knots){
   let i=0;while(i<length-2&&x>knots[i+1])i++
   return i+clamp((x-knots[i])/(knots[i+1]-knots[i]))
  }
  let u=(1+x)*.5
  if(mid===24){let p=u<=.5?52*u:26+(u-.5)*48;return p<=10?p:p<13?10+(p-10)/3:p-2}
  if(mid===29)u=1-u
  return 53*(u+(mid===29?.041:.035)*Math.sin(2*Math.PI*u))+(mid===29?10:-2)*u*(1-u)
 }
 for(let j=0;j<2;j++)preload()
 return x=>{
  const t=clamp(phase(x),0,length-1),i=Math.min(length-2,Math.floor(t))
  if(Math.abs(t-wanted)>.01)dir=Math.sign(t-wanted)
  wanted=t
  for(let k of [i,i+1,i+dir*2,i+dir*3]){
   if(!cache.has('p'+k)&&pending.size<6)load('p'+k)
   if(hd&&pending.size<5)load('f'+k)
  }
  const high=cache.has('f'+i)&&cache.has('f'+(i+1)),prefix=high?'f':'p'
  let a=cache.get(prefix+i),b=cache.get(prefix+(i+1))
  if(!a||!b)return null
  return {a,b,i,t:t-i,high,flow:field.subarray(i*4686,(i+1)*4686)}
 }
}
export async function engine(canvas,original,map,bg){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true})
 if(!gl)throw Error('浏览器未启用 WebGL，请开启硬件加速或使用经典版')
 const p=gl.createProgram(),fs=await (await get('fragment.glsl')).text()
 for(const [type,src] of [[gl.VERTEX_SHADER,'attribute vec2 pos; varying vec2 uv; void main(){uv=pos*vec2(.5,-.5)+.5;gl_Position=vec4(pos,0.,1.);}'],[gl.FRAGMENT_SHADER,fs]]){
  const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  gl.attachShader(p,sh)
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
 gl.useProgram(p)
 const u=name=>gl.getUniformLocation(p,name)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW)
 const a=gl.getAttribLocation(p,'pos');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0)
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,1)
 const slots=[],names=['picture','fields','backplate','imgA','imgB','flow']
 function send(i,v){
  if(slots[i]===v)return
  gl.activeTexture(gl.TEXTURE0+i)
  if(!slots[i]){
   gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.uniform1i(u(names[i]),i)
   for(let key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR)
   for(let key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE)
  }
  if(i===5)gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE_ALPHA,71,33,0,gl.LUMINANCE_ALPHA,gl.UNSIGNED_BYTE,v)
  else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,v)
  slots[i]=v
 }
 ;[original,map,bg,map,map,new Uint8Array(4686)].forEach((v,i)=>send(i,v))
 let prev=-1
 const loc=Object.fromEntries('pose optics mouse light plane view subject region layers clock poster blend'.split(' ').map(n=>[n,u(n)]))
 return (data,pair)=>{
  if(pair){send(3,pair.a);send(4,pair.b);if(prev!==pair.i){send(5,pair.flow);prev=pair.i}}
  data.blend=pair?pair.t:-1
  for(const [k,v] of Object.entries(data)){
   if(typeof v==='number')gl.uniform1f(loc[k],v)
   else if(v.length===3)gl.uniform3fv(loc[k],v)
   else gl.uniform4fv(loc[k],v)
  }
  gl.viewport(0,0,canvas.width,canvas.height)
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
 }
}
