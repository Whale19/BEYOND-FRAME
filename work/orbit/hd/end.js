let previousIndex=19,focusIndex=19,active=0,priority=0;
function requestDetail(i,j,direction){
 let key=i*100+j;
 if(key===priority&&imgs[i]&&imgs[j])return;
 priority=key;
 let order=[i,j];
 for(let r=1;r<=(tiny?1:4);r++){
  if(direction<0)order.push(i-r,j+r);else order.push(j+r,i-r);
 }
 for(const n of order){
  if(n<0||n>=frames.length)continue;
  if(imgs[n]){retain(n);continue}
  if(waiting[n])continue;
  if(active>=(tiny?2:3))break;
  active++;
  load(n).catch(()=>{waiting[n]=null}).finally(()=>{active--;dirty=true});
 }
}
const knots=[-1,-0.97436,-0.94872,-0.92308,-0.8809,-0.83871,-0.79653,-0.74608,-0.69562,-0.64517,-0.58644,-0.52771,-0.46071,-0.41026,-0.34326,-0.27626,-0.20927,-0.14227,-0.07527,0,0.05711,0.11423,0.17134,0.22133,0.27844,0.32843,0.37841,0.4284,0.46413,0.51412,0.55698,0.59983,0.64269,0.68555,0.72128,0.76414,0.79987,0.8356,0.87846,0.91419,0.94279,0.9714,1];
function draw(now){
 const dt=Math.min(.075,(now-last)/1000);last=now;
 if(!automatic){
 const k=1-Math.exp(-dt*11),err=Math.max(Math.abs(tx-x),Math.abs(ty-y),Math.abs(tz-z));
 if(err>.00008||dirty){
 x+=k*(tx-x);y+=k*(ty-y);z+=k*(tz-z);
 if(err<.0002){x=tx;y=ty;z=tz}
 let index=0;
 while(index<knots.length-2 && knots[index+1]<x)index++;
 const target=index+clamp((x-knots[index])/(knots[index+1]-knots[index]));
 const settle=1-Math.min(1,Math.abs(tx-x)*170);
 const nearestFrame=Math.round(target);
 let v=target+(nearestFrame-target)*settle*settle*(3-2*settle);
 let i=Math.min(frames.length-2,Math.floor(v)),j=i+1,t=v-i;
 if(t<=.0001){j=i;t=0}else if(t>.9999){i=j;t=0}
 requestDetail(i,j,v-previousIndex);previousIndex=v;focusIndex=i;
 fullPair=!!(imgs[i]&&imgs[j]);
 if(!fullPair&&(!low[i]||!low[j])){
 let nearest=-1;
 for(let l=0;l<frames.length;l++)if((imgs[l]||low[l])&&(nearest<0||Math.abs(v-l)<Math.abs(v-nearest)))nearest=l;
 i=j=nearest;t=0;fullPair=!!imgs[i]
 }
 render(i,j,t);dirty=false
 }
 if(!reduced&&now-tick>32){sheen(now/1000);tick=now}
 }
 requestAnimationFrame(draw)
}
async function init(){
 await Promise.all([19,18,20].map(load));
 resize();draw(performance.now());$('status').hidden=true;
 const queue=Array.from({length:frames.length},(_,i)=>i);
 async function job(){while(queue.length){
 queue.sort((a,b)=>Math.abs(a-focusIndex)-Math.abs(b-focusIndex));
 let i=queue.shift(),a=new Image();a.src='data:image/webp;base64,'+smallFrames[i];await a.decode();low[i]=a;dirty=true
 }}
 await Promise.all([job(),job(),job()]);
}
init().catch(e=>{console.error(e);$('status').hidden=false;$('status').textContent='载入失败，请用 Chrome 或 Safari 打开此文件。'})