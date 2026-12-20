let previousIndex=26,focusIndex=26,active=0,priority=0;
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
init().catch(e=>{console.error(e);$('status').hidden=false;$('status').textContent='载入失败，请用 Chrome 或 Safari 打开此文件。'})