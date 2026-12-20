const fs=require('fs'),read=n=>fs.readFileSync(n,'utf8'),write=(n,s)=>fs.writeFileSync('hd/'+n,s);
let c=read('core.js')
.replace('const imgs=[],waiting=[],ages=[],mobileWidth=1280;',`const imgs=[],waiting=[],low=[],recent=new Set();
const cacheLimit=tiny?7:19;
function retain(i){
 recent.delete(i);recent.add(i);
 while(recent.size>cacheLimit){
 let victim=recent.values().next().value;recent.delete(victim);
 if(imgs[victim]&&imgs[victim].close)imgs[victim].close();
 imgs[victim]=null;
 }
}`)
.replace('Math.min(1920,Math.round(stage.clientWidth*devicePixelRatio))','Math.min(3840,Math.round(stage.getBoundingClientRect().width*Math.max(1.5,devicePixelRatio)))')
.replace("if(imgs[i])return imgs[i];","if(imgs[i]){retain(i);return imgs[i]}")
.replace(/ let a=new Image\(\);a.src=.*?return a\n/s,` let a;
 if(typeof createImageBitmap==='function'){
 const raw=atob(frames[i]), bytes=new Uint8Array(raw.length);
 for(let k=0;k<raw.length;k++)bytes[k]=raw.charCodeAt(k);
 try{a=await createImageBitmap(new Blob([bytes],{type:'image/webp'}))}catch{}
 }
 if(!a){a=new Image();a.src='data:image/webp;base64,'+frames[i];await a.decode()}
 imgs[i]=a;retain(i);dirty=true;waiting[i]=null;return a
`)
.replace('const slots=[-1,-1,-1];','const slots=[null,null,-1];')
.replace('slots[n%2]!==n','slots[n%2]!==texture(n)').replace('gl.UNSIGNED_BYTE,imgs[n]);slots[n%2]=n','gl.UNSIGNED_BYTE,texture(n));slots[n%2]=texture(n)')
.replace('c.drawImage(imgs[k],','c.drawImage(texture(k),')
.replace('gl_FragColor=mix(texture2D(a,q-v*t),texture2D(b,q+v*(1.-t)),t);',`vec4 first=texture2D(a,q-v*t);
 vec4 second=texture2D(b,q+v*(1.-t));
 vec3 delta=abs(first.rgb-second.rgb);
 float dist=max(max(delta.r,delta.g),delta.b);
 float factor=mix(t,smoothstep(.25,.75,t),smoothstep(.055,.23,dist));
 gl_FragColor=mix(first,second,factor);`)
.replace('const frames=JSON.parse',`const smallFrames=JSON.parse($('previews').textContent);$('previews').remove();
const frames=JSON.parse`)
.replace('let render=gl?setup():fallback();',`let fullPair=false;
function texture(i){return fullPair ? imgs[i] : low[i]}
let render=gl?setup():fallback();`)
.replace("app.classList.toggle('still',on);","app.classList.toggle('still',on);if(!on){x=0;y=0;}")
write('core.js',c);
let e=`let previousIndex=26,focusIndex=26,active=0,priority=0;
function requestDetail(i,j,direction){
 let key=i*100+j;
 if(key===priority&&imgs[i]&&imgs[j])return;
 priority=key;
 let order=[i,j];
 for(let r=1;r<=(tiny?1:4);r++){
  if(direction<0)order.push(i-r,j+r);else order.push(j+r,i-r);
 }
 for(const n of order){
  if(n<0||n>53)continue;
  if(imgs[n]){retain(n);continue}
  if(waiting[n])continue;
  if(active>=(tiny?2:3))break;
  active++;
  load(n).catch(()=>{waiting[n]=null}).finally(()=>{active--;dirty=true});
 }
}
function draw(now){
 const dt=Math.min(.075,(now-last)/1000);last=now;
 if(!automatic){
 const k=1-Math.exp(-dt*11),err=Math.max(Math.abs(tx-x),Math.abs(ty-y),Math.abs(tz-z));
 if(err>.00008||dirty){
 x+=k*(tx-x);y+=k*(ty-y);z+=k*(tz-z);
 if(err<.0002){x=tx;y=ty;z=tz}
 const u=(1+x)*.5;
 const track=53*(u+.035*Math.sin(2*Math.PI*u))-2*u*(1-u);
 const target=Math.max(0,Math.min(53,track));
 const settle=1-Math.min(1,Math.abs(tx-x)*125);
 let v=target+(Math.round(target)-target)*settle*settle*(3-2*settle);
 let i=Math.min(52,Math.floor(v)),j=i+1,t=v-i;
 if(t<=.0001){j=i;t=0}else if(t>.9999){i=j;t=0}
 requestDetail(i,j,v-previousIndex);previousIndex=v;focusIndex=i;
 fullPair=!!(imgs[i]&&imgs[j]);
 if(!fullPair&&(!low[i]||!low[j])){
 let nearest=26;
 for(let l=0;l<54;l++)if((imgs[l]||low[l])&&Math.abs(v-l)<Math.abs(v-nearest))nearest=l;
 i=j=nearest;t=0;fullPair=!!imgs[i]
 }
 render(i,j,t);dirty=false
 }
 if(!reduced&&now-tick>32){sheen(now/1000);tick=now}
 }
 requestAnimationFrame(draw)
}
async function init(){
 await Promise.all([26,27,25].map(load));
 resize();draw(performance.now());$('status').hidden=true;
 const queue=Array.from({length:54},(_,i)=>i);
 async function job(){while(queue.length){
 queue.sort((a,b)=>Math.abs(a-focusIndex)-Math.abs(b-focusIndex));
 let i=queue.shift(),a=new Image();a.src='data:image/webp;base64,'+smallFrames[i];await a.decode();low[i]=a;dirty=true
 }}
 await Promise.all([job(),job(),job()]);
}
init().catch(e=>{console.error(e);$('status').hidden=false;$('status').textContent='载入失败，请用 Chrome 或 Safari 打开此文件。'})`;
write('end.js',e);
let s=read('assemble.js')
.replace("read('core.js')","read('hd/core.js')").replace("read('end.js')","read('hd/end.js')")
.replace("bin('f'+(326+i)","bin('hd/enhanced'+(326+i)")
.replace("let html=head+","let html=head.replaceAll('2.5D 互动影像','2.5D 高清互动影像')+'<script type=\"application/json\" id=\"previews\">'+JSON.stringify(Array.from({length:54},(_,i)=>bin('hd/prev'+(326+i)+'.webp')))+'</script>'+")
.replace("金伞流光_录屏互动版.html","金伞流光_高清互动版.html");
write('assemble.js',s)
