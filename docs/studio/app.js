import {bitmap,sequence,engine} from './engine.js'
import {particles} from './fx.js'
const $=s=>document.getElementById(s), clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), now=()=>performance.now()/1000
const books=[
 ['ice','冰雪星幕',24,'#93e5ff',[.567,.35,.059,.13],[.396,.394,.117,.12],'冰晶随指尖散开，发辫与披风轻摆。'],
 ['orbit','星轨幻影',19,'#f4c899',[.596,.233,.052,.127],[.188,.761,.172,.175],'靠近左下方的卡牌，触发翻转的星屑与轨迹。'],
 ['ink','水墨清音',26,'#8defd4',[.43,.355,.052,.139],[.705,.597,.228,.11],'掠过飘带与长发，唤起墨晕和金蝶。'],
 ['gold','金伞流光',26,'#ffc76f',[.43,.311,.05,.12],[.286,.364,.137,.157],'发梢轻动，追光划过衣袖，金箔随之飘落。'],
 ['neon','霓光之城',29,'#ffb6df',[.48,.32,.054,.126],[.591,.429,.087,.17],'在城市上空画出霓虹光迹，发尾随风起伏。']
]
const params=new URLSearchParams(location.search)
const idx=Math.max(0,books.findIndex(b=>b[0]===params.get('p')))
const [id,title,mid,tint,face,hair,theme]=books[idx],path='../'+id+'/'
document.title=title+' · BEYOND FRAME'
$('classic').href=path;$('title').textContent=title;$('count').textContent='0'+(idx+1)+' / 05'
$('theme').textContent=theme+' 静置后回到原画，轻触重新唤醒。'
document.documentElement.style.setProperty('--t',tint)
for(const [slug,name] of books){
 const a=document.createElement('a')
 a.href='?p='+slug;a.className=slug===id?'on':''
 a.innerHTML='<img alt="" src="../'+slug+'/thumb.webp">'+name
 $('films').append(a)
}
const on=(el,b)=>el.setAttribute('aria-pressed',String(!!b))
const pick=(group,v)=>Array.from($(group).children).forEach((el,i)=>on(el,i===v))
const bind=(group,fn)=>Array.from($(group).children).forEach((el,i)=>el.onclick=()=>fn(i))
let notice
function toast(t){$('toast').textContent=t;clearTimeout(notice);notice=setTimeout(()=>$('toast').textContent='',3200)}
const canvas=$('art'),stage=$('stage'),effects=$('effects'),fx=particles(effects,id,tint)
let mode=0,lab=0,still=false,mask=false,side=false,angle=-36,space=.75,split=.5,layers=[1,1,1],auto=0
let x=0,y=0,z=0,tx=0,ty=0,tz=0,mx=.5,my=.5,focus=.55,active=0,stamp=0,last=-30,touch=-30,wave=-30
let cfg={},tog={},tilt=false,cal=null,gyrowait,gyroX=0,gyroY=0
let track=[],state='idle',start=0,playhead=0,exporting=false,held=null
let draw,pairFor,depth,ready=false,chosen=1
const sliders=[
 ['strength','深度强度',0,150,90],['range','运镜幅度',0,100,85],['focus','焦点距离',0,100,55],['blur','虚化强度',0,100,25],['inertia','惯性',0,100,48],['near','前景',0,150,106],['far','背景',0,150,72],['zoom','推近',0,100,0],['lamp','补光',0,100,64]
]
function wake(){if(now()-last>10)wave=now();last=now();if(state==='idle'&&held){held=null;ui()}}
function ui(){
 for(const [k,label] of sliders){
  const v=Math.round(cfg[k]*100)
  $(k).value=v;$(k+'Val').textContent=v+'%'
 }
 for(const k in tog)on($(k),tog[k])
 pick('looks',chosen);pick('focusModes',auto)
}
function reset(){
 if(mode===1&&lab===0){angle=-36;space=.75;layers=[1,1,1];mask=false;planeUI()}
 tx=ty=tz=mx=my=0;mx=my=.5;cal=null;gyroX=gyroY=0;cfg.zoom=0;still=false;on($('original'),false);wake();ui()
}
for(const [k,label,min,max,val] of sliders){
 cfg[k]=val/100
 const row=document.createElement('label')
 row.innerHTML='<span>'+label+'</span><input id="'+k+'" type="range" min="'+min+'" max="'+max+'"><output id="'+k+'Val"></output>'
 $('sliders').append(row)
 $(k).oninput=()=>{cfg[k]=+$(k).value/100;if(k==='zoom')tz=cfg.zoom;if(k==='focus')auto=2;chosen=-1;wake();ui()}
}
function look(i){
 still=false;on($('original'),false)
 chosen=i
 const values=[[0,0,55,0,0,0,0,0,0],[88,84,55,23,52,109,70,0,63],[116,100,55,16,50,125,90,6,82],[125,95,62,70,35,128,42,4,85]][i]
 sliders.forEach(([k],j)=>cfg[k]=values[j]/100)
 tog={frame:i>0,light:i>0,dust:i>0,breathe:i>0};tz=cfg.zoom;auto=0
 wake();ui()
}
for(let k of ['frame','light','breathe','dust'])$(k).onclick=()=>{tog[k]=!tog[k];chosen=-1;wake();ui()}
bind('looks',look);bind('focusModes',v=>{auto=v;wake();ui()})
$('defaults').onclick=()=>{look(1);reset()};$('reset').onclick=reset
$('original').onclick=()=>{still=!still;on($('original'),still);wake()}
function inspect(i){
 if(mode===1&&i===0&&lab!==0&&space===0){space=.75;planeUI()}
 lab=i;pick('inspect',i);$('explode').hidden=i!==0;$('compare').hidden=i!==7
 $('desc').textContent=[
 '拖动画面旋转。蓝色为背景，青色为人物，金色为前景。'+(id==='ice'?'结合手工分层。':'按深度与构图估算。'),
 '高清原画。','模型归一化相对深度，未做分区修正。','人物面部减弱位移，前景加强。',
 '青圈标出人工复核区域，橙红表示修正幅度。无实测深度，颜色不代表测量误差。',
 '原始图驱动的单图视差，拖动改变视点。','修正图驱动的单图视差，拖动改变视点。',
 '左侧为 AI 预测，右侧为修正结果。拖动画面同步改变视点。'][i]
 tx=ty=tz=x=y=z=0;still=false;on($('original'),false);wake()
}
function setMode(i){
 if(state!=='idle')return toast('请先结束录制或回放')
 mode=i;pick('modes',i)
 ;['live','lab','create'].forEach((s,n)=>$(s).hidden=i!==n)
 $('camera').hidden=i===1;$('original').hidden=i===1
 $('hint').textContent=['滑动探索 · 滚轮 / 双指缩放 · 双击回中','拖动观察空间关系 · 亮近暗远','滑动运镜 · 双指推近 · 下方选择对焦方式'][i]
 if(mode===1)inspect(lab)
 else{reset();if(mode===2&&chosen===0)look(1)}
}
bind('modes',setMode);bind('inspect',inspect)
bind('plane',i=>{layers[i]=1-layers[i];on($('plane').children[i],layers[i])})
function planeUI(){
 layers.forEach((v,i)=>on($('plane').children[i],v))
 on($('mask'),mask);$('gap').value=space*100;$('angle').value=angle
 $('merge').textContent=space?'合成':'重新展开'
}
$('mask').onclick=()=>{mask=!mask;planeUI()}
$('merge').onclick=()=>{space=space?0:.75;mask=false;layers=[1,1,1];planeUI()}
$('angle').oninput=e=>angle=+e.target.value
$('gap').oninput=e=>{space=+e.target.value/100;planeUI()}
$('split').oninput=e=>split=+e.target.value/100
$('pair').onclick=()=>{side=!side;$('pair').textContent=side?'对照视差':'对照深度图';on($('pair'),side)}
function save(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('saveMap').onclick=e=>{e.preventDefault();canvas.toBlob(b=>save(b,title+'-'+$('inspect').children[lab].textContent+'.png'))}
function wide(v){
 document.body.classList.toggle('wide',v);$('wide').textContent=v?'退出':'全屏'
 if(v)document.documentElement.requestFullscreen?.().catch(()=>{})
 else if(document.fullscreenElement)document.exitFullscreen()
}
$('wide').onclick=()=>wide(!document.body.classList.contains('wide'))
document.onfullscreenchange=()=>{if(!document.fullscreenElement)wide(false)}
document.onkeydown=e=>{if(e.key==='Escape')wide(false)}
function depthAt(a,b){
 if(!depth)return .5
 return depth[(Math.floor(clamp(b)*515)*1120+Math.floor(clamp(a)*1119))*4+1]/255
}
let pointers=new Map(),baseD,baseZ,tap=-1,down,hold
const dist=()=>{let [a,b]=[...pointers.values()];return Math.hypot(b.clientX-a.clientX,b.clientY-a.clientY)}
function point(e){
 if(state==='play'||still)return
 const r=canvas.getBoundingClientRect()
 mx=clamp((e.clientX-r.left)/r.width);my=clamp((e.clientY-r.top)/r.height)
 if(now()-last>10)wave=now()
 stamp++;wake()
 if(mode===1&&lab===0){
  if(pointers.size){angle=clamp(down.angle+(mx-down.u)*140,-67,67);planeUI()}
  return
 }
 tx=mx*2-1;ty=my*2-1
}
canvas.onpointerdown=e=>{
 if(state==='play')return
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)
 if(pointers.size===2){baseD=dist();baseZ=tz;clearTimeout(hold);return}
 touch=now();if(active<.5)wave=touch
 if(sounding&&ctx&&amb){
  const accent=ctx.createBufferSource(),gain2=ctx.createGain(),st=ctx.currentTime
  accent.buffer=amb.buffer;accent.playbackRate.value=.88+Math.random()*.5
  gain2.gain.setValueAtTime(0,st);gain2.gain.linearRampToValueAtTime(.9,st+.03);gain2.gain.exponentialRampToValueAtTime(.001,st+.6)
  accent.connect(gain2);gain2.connect(pan);accent.start(st,1+Math.random()*5,.69)
 }
 down={angle,u:clamp((e.clientX-canvas.getBoundingClientRect().left)/canvas.clientWidth),x:e.clientX,y:e.clientY}
 point(e)
 if(mode!==1&&!still){
  if(auto===1){cfg.focus=depthAt(mx,my);ui()}
  if(auto===0&&mode===0)hold=setTimeout(()=>{auto=1;cfg.focus=depthAt(mx,my);ui();toast('已锁定焦点')},550)
 }
}
canvas.onpointermove=e=>{
 if(!pointers.has(e.pointerId)&&e.pointerType!=='mouse')return
 if(pointers.has(e.pointerId))pointers.set(e.pointerId,e)
 if(down&&Math.hypot(down.x-e.clientX,down.y-e.clientY)>10)clearTimeout(hold)
 if(pointers.size===2){tz=cfg.zoom=clamp(baseZ+(dist()-baseD)/canvas.clientWidth*2);wake();ui()}
 else point(e)
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 if(!pointers.delete(e.pointerId))return
 clearTimeout(hold)
 if(now()-touch<.25&&now()-tap<.31&&pointers.size===0)reset()
 tap=pointers.size===0?now():-1
 if(!pointers.size&&e.pointerType!=='mouse'&&mode===0)tx=ty=0
}
canvas.onpointerleave=()=>{if(!pointers.size&&mode===0)tx=ty=0}
canvas.onwheel=e=>{if(mode===1||state==='play')return;e.preventDefault();tz=cfg.zoom=clamp(tz-e.deltaY*.001);wake();ui()}
canvas.ondblclick=reset
function orientation(e){
 if(!tilt||e.gamma==null||e.beta==null||state==='play')return
 clearTimeout(gyrowait)
 if(!cal)cal=[e.gamma,e.beta]
 let a=(screen.orientation?.angle??window.orientation??0)*Math.PI/180
 let dx=(e.gamma-cal[0])/20,dy=(e.beta-cal[1])/20
 gyroX=clamp(dx*Math.cos(a)+dy*Math.sin(a),-1,1);gyroY=clamp(dy*Math.cos(a)-dx*Math.sin(a),-1,1)
 if(Math.abs(gyroX)+Math.abs(gyroY)>.08)wake()
}
function offTilt(){clearTimeout(gyrowait);window.removeEventListener('deviceorientation',orientation);tilt=false;gyroX=gyroY=0;on($('gyro'),false)}
$('gyro').onclick=async()=>{
 if(tilt)return offTilt()
 try{
  if(!isSecureContext||!window.DeviceOrientationEvent)throw Error()
  if(DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')throw Error()
  tilt=true;cal=null;window.addEventListener('deviceorientation',orientation);on($('gyro'),true);toast('保持手机平稳，轻倾探索。回中可重新校准')
  gyrowait=setTimeout(()=>{offTilt();toast('未检测到姿态数据，请使用手机或滑动操作')},3500)
 }catch{toast('体感需要手机 HTTPS 页面和运动权限，可继续滑动')}
}
window.addEventListener('orientationchange',()=>cal=null)
let ctx,pan,gain,bus,sounding=false,amb
$('sound').onclick=async()=>{
 try{
  if(!ctx){
   ctx=new AudioContext();pan=ctx.createStereoPanner();gain=ctx.createGain();bus=ctx.createMediaStreamDestination()
   pan.connect(gain);gain.connect(ctx.destination);gain.connect(bus);gain.gain.value=0
  }
  await ctx.resume()
  if(!amb){
   $('sound').disabled=true
   const b=await ctx.decodeAudioData(await (await fetch(id+'.mp3')).arrayBuffer())
   amb=ctx.createBufferSource();amb.buffer=b;amb.loop=true;amb.connect(pan);amb.start()
  }
  sounding=!sounding;on($('sound'),sounding);if(!sounding)gain.gain.setTargetAtTime(0,ctx.currentTime,.06)
 }catch{toast('当前浏览器无法播放环境音')}finally{$('sound').disabled=false}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){ctx?.suspend();if(state!=='idle'){stop();toast('切换页面已停止录制或回放')}}else if(sounding)ctx?.resume()})
const length=()=>track.at(-1)?.[0]||0
function controls(){
 $('capture').textContent=state==='record'?'■ 停止':'● 录轨迹'
 $('replay').textContent=state==='play'?'■ 停止':'▷ 回放'
 on($('capture'),state==='record')
 $('replay').disabled=state==='record'||!length()
 $('capture').disabled=state==='play';$('sound').disabled=exporting
 for(const k of ['json','export','seek'])$(k).disabled=state!=='idle'||!length()
 $('import').disabled=state!=='idle'
 for(const el of document.querySelectorAll('#takes button,#modes button'))el.disabled=state!=='idle'
 $('camera').inert=state==='play';$('original').disabled=$('reset').disabled=state!=='idle'
 for(const a of $('films').children)a.style.pointerEvents=state==='idle'?'':'none'
}
function timeline(){
 $('seek').value=length()?playhead/length()*1000:0
 $('timer').textContent=playhead.toFixed(1)+' s'
}
function at(t){
 let i=0
 while(i+1<track.length&&track[i+1][0]<t)i++
 const a=track[i],b=track[i+1]||a,v=clamp((t-a[0])/(b[0]-a[0]||1))
 return a.map((el,j)=>el+(b[j]-el)*v)
}
function stop(){
 if(controller){controller.abort();return}
 if(state==='play')held=at(playhead);if(state==='record'&&track.length<2){toast('请录制更长的镜头');newTrack()}
 state='idle';last=now();exporting=false;controls();timeline()
 if(rec&&rec.state!=='inactive')rec.stop()
 exporting=false
}
function play(){
 if(!length())return
 held=null;state='play';start=now();playhead=0;still=false;on($('original'),false)
 controls()
}
function newTrack(){held=null;track=[];playhead=0;$('movie').hidden=true}
$('capture').onclick=()=>{
 if(state==='record')return stop()
 reset();newTrack();start=now();state='record';controls();pick('takes',-1)
}
$('replay').onclick=()=>state==='play'?stop():play()
$('seek').oninput=e=>{playhead=length()*e.target.value/1000;held=at(playhead);timeline()}
$('json').onclick=()=>save(new Blob([JSON.stringify({version:2,id,track})],{type:'application/json'}),title+'-镜头.json')
$('import').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 try{
  const f=e.target.files[0];if(f.size>2000000)throw Error()
  const o=JSON.parse(await f.text()),a=o.track
  if(o.id!==id||o.version!==2||!Array.isArray(a)||a.length<2||a.length>2400||a[0][0]!==0||!a.every((s,i)=>Array.isArray(s)&&s.length===16&&s.every((v,j)=>Number.isFinite(v)&&(j===0?v>=0&&v<=31&&(!i||v>a[i-1][0]):j<=2?Math.abs(v)<=1:v>=0&&v<=(j===5||j===7||j===8?1.5:1)))))throw Error()
  newTrack();track=a;pick('takes',-1);play()
 }catch{toast('请选择本幅作品导出的有效轨迹文件')}
 e.target.value=''
}
bind('takes',i=>{
 newTrack();pick('takes',i)
 for(let j=0;j<=180;j++){
  const t=j/180,k=.5-.5*Math.cos(t*Math.PI),a=t*Math.PI*2
  let X=[0,k*1.7-.85,.72*Math.sin(a),0,(k-.5)*.55][i],
  Y=[-.18*k,0,.61*Math.cos(a),0,.24-k*.48][i],
  Z=[k*.92,.08,.21,.18,.95-.88*k][i]
  track.push([6*t,X,Y,Z,i===3?.9-.75*k:.55,i===4?.36+1.12*k:cfg.strength,i===3?.95:cfg.blur,cfg.near,cfg.far,.2+.6*k,.45,cfg.lamp,+tog.frame,+tog.dust,+tog.breathe,+tog.light])
 }
 play()
})
let rec,out,recordCtx,videoUrl,controller
function realtime(){
 if(!window.MediaRecorder||!canvas.captureStream)return toast('此浏览器不支持视频录制，请用新版 Chrome 或 Safari')
 try{
  out=document.createElement('canvas');out.width=1920;out.height=886;recordCtx=out.getContext('2d')
  const stream=out.captureStream(30),chunks=[]
  if(sounding&&bus)stream.addTrack(bus.stream.getAudioTracks()[0].clone())
  const mime=['video/mp4;codecs=avc1.42E028','video/mp4','video/webm;codecs=vp9','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))
  rec=new MediaRecorder(stream,{...(mime?{mimeType:mime}:{}),videoBitsPerSecond:11000000})
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
  rec.onerror=()=>{toast('录制失败，请更换浏览器');stop()}
  rec.onstop=()=>{
   stream.getTracks().forEach(t=>t.stop())
   if(!chunks.length)return toast('没有录到画面，请重试')
   const type=chunks[0].type||mime,link=$('movie')
   if(videoUrl)URL.revokeObjectURL(videoUrl)
   videoUrl=URL.createObjectURL(new Blob(chunks,{type}));link.href=videoUrl
   link.download=title+'-运镜.'+(type.includes('mp4')?'mp4':'webm');link.hidden=false;link.click();toast('视频已生成，也可点下载视频保存')
  }
  exporting=true;rec.start();play();toast('正在实时导出，请保持此页可见')
 }catch{exporting=false;toast('浏览器编码器不可用，可先保存轨迹')}
}
let previous=0,idle=0
function render(ts){
 requestAnimationFrame(render)
 if(!ready||document.hidden||controller)return
 const time=ts/1000,dt=clamp(time-previous,0,.08)
 if(dt<.013)return
 previous=time
 let target=(mode!==0||time-last<10||pointers.size)?1:0
 if(still)target=0
 const k=1-Math.exp(-dt*(30-26*cfg.inertia))
 active+=(target-active)*(1-Math.exp(-dt*4.6))
 if(!target&&active<.004)active=0
 const amp=mode===1?1:cfg.range
 x+=(clamp(tx+gyroX,-1,1)*amp*active-x)*k
 y+=(clamp(ty+gyroY,-1,1)*amp*active-y)*k
 z+=(tz*active-z)*k
 focus+=((auto===0?depthAt(mx,my):cfg.focus)-focus)*(1-Math.exp(-dt*6))
 if(auto===0&&state!=='play'){$('focusVal').textContent=Math.round(100*focus)+'%';$('focus').value=focus*100}
 if(state==='record'||state==='play')playhead=Math.max(0,time-start)
 if(state==='play')playhead=Math.min(length(),playhead)
 let frame=[Math.min(playhead,30),x,y,z,focus,cfg.strength,cfg.blur,cfg.near,cfg.far,mx,my,cfg.lamp,+tog.frame,+tog.dust,+tog.breathe,+tog.light]
 if(state==='record'&&(track.length===0||playhead-length()>=.025)){if(!track.length)frame[0]=0;track.push(frame)}
 if(state==='play')frame=at(playhead)
 else if(held)frame=held
 let [t,X,Y,Z,F,S,B,N,R,U,V,L,A,D,H,G]=frame
 if(state==='play'||held){
  for(const [key,v] of Object.entries({zoom:Z,focus:F,strength:S,blur:B,near:N,far:R,lamp:L})){
   $(key).value=v*100;$(key+'Val').textContent=Math.round(v*100)+'%'
  }
 }
 let m=still?1:mode===1?lab:mode===0&&(!active||chosen===0)?1:-1
 if(m===1&&idle===1&&time-last>11)return
 idle=m
 if(state!=='idle')timeline()
 const pair=m<0&&pairFor&&Math.abs(X)>.002?pairFor(X):null
 const label=exporting?'导出中':state==='record'?'● 记录中':state==='play'?'回放中':m===1?'原画':m>=0?'空间分析':pair?(pair.high?'高清视角':'预览视角'):'原画视差'
 if($('status').textContent!==label)$('status').textContent=label
 const anim=mode===0?active:1
 const clock=mode===2&&(state!=='idle'||held)?t:time
 const a=mode===1?1:S
 draw({pose:[X,Y,mode===1?0:Z,a],optics:[F,B,mode===1?1:N,mode===1?1:R],mouse:[U,V,0,anim],light:[L*G,A,clamp(1-(time-wave)*1.5),H],plane:[space,angle*Math.PI/180,+mask,0],view:[m,split,+side,0],subject:face,region:hair,layers,clock,poster:idx},pair)
 const strength=m<0?D*anim:0
 fx(time,strength,U,V,state==='play'?Math.floor(t*25):stamp)
 if(sounding){
  pan.pan.setTargetAtTime(clamp((U-.5)*1.7,-1,1),ctx.currentTime,.07)
  gain.gain.setTargetAtTime(.18+.43*anim*(1-Math.abs(V-.5)),ctx.currentTime,.1)
 }
 if(exporting){recordCtx.drawImage(canvas,0,0,out.width,out.height);recordCtx.drawImage(effects,0,0,out.width,out.height)}
 if((state==='record'&&playhead>=30)||(state==='play'&&playhead>=length()))stop()
}
$('export').onclick=async()=>{
 if(!window.VideoEncoder)return realtime()
 controller=new AbortController()
 const signal=controller.signal
 state='play';exporting=true;controls();still=false;on($('original'),false)
 $('movie').hidden=true
 const brush=particles(effects,id,tint)
 canvas.width=1920;canvas.height=886
 let retry=false
 try{
  const {encode}=await import('./encode.js')
  const b=await encode(length(),at,async(frame,c,pct)=>{
   let [t,X,Y,Z,F,S,B,N,R,U,V,L,A,D,H,G]=frame
   let pair=null
   if(pairFor&&Math.abs(X)>.002){
    const begin=now()
    do{
     pair=pairFor(X)
     if(pair?.high||signal.aborted)break
     await new Promise(resolve=>setTimeout(resolve,24))
    }while(now()-begin<.7)
   }
   playhead=t;timeline();$('status').textContent='逐帧导出 '+Math.floor(pct*100)+'%'
   draw({pose:[X,Y,Z,S],optics:[F,B,N,R],mouse:[U,V,0,1],light:[L*G,A,0,H],plane:[0,0,0,0],view:[-1,0,0,0],subject:face,region:hair,layers,clock:t,poster:idx},pair)
   brush(t,D,U,V,Math.floor(t*25))
   c.drawImage(canvas,0,0);c.drawImage(effects,0,0,c.canvas.width,c.canvas.height)
  },sounding?amb.buffer:null,signal)
  const link=$('movie')
  if(videoUrl)URL.revokeObjectURL(videoUrl)
  link.href=videoUrl=URL.createObjectURL(b);link.download=title+'-运镜.mp4';link.hidden=false;link.click();toast('30 fps 影片已生成，亦可点下载视频保存')
 }catch(e){
  if(signal.aborted)toast('已取消导出')
  else{console.warn('切换实时导出',e.message);retry=true}
 }finally{
  controller=null;stop();resize()
  if(retry)realtime()
 }
}
function resize(){
 if(controller)return
 const w=clamp(Math.round(canvas.clientWidth*devicePixelRatio/2)*2,Math.min(1920,Math.round(screen.width*devicePixelRatio)),2796)
 canvas.width=w;canvas.height=Math.round(w*1290/2796);idle=0
}
new ResizeObserver(resize).observe(stage)
canvas.onwebglcontextlost=e=>{e.preventDefault();ready=false;toast('图形设备已重置，请刷新页面')}
async function init(){
 resize();planeUI();look(1);setMode(0);controls();last=-30
 const [orig,map,bg]=await Promise.all([bitmap(path+'original.png'),bitmap(id+'.webp'),bitmap(id+'-back.webp')])
 const buf=document.createElement('canvas');buf.width=1120;buf.height=516
 const c=buf.getContext('2d');c.drawImage(map,0,0);depth=c.getImageData(0,0,1120,516).data
 draw=await engine(canvas,orig,map,bg)
 ready=true;$('msg').hidden=true;requestAnimationFrame(render)
 sequence(path,mid).then(s=>pairFor=s).catch(()=>toast('多视角数据不可用，已使用单图视差'))
}
init().catch(e=>{$('msg').textContent=e.message+' · 可点经典版';console.error(e)})
