function draw(now){
 let dt=Math.min(.075,(now-last)/1000);last=now;
 if(!automatic){
 const k=1-Math.exp(-dt*11);
 let err=Math.max(Math.abs(tx-x),Math.abs(ty-y),Math.abs(tz-z));
 if(err>.00008||dirty){
 x+=k*(tx-x);y+=k*(ty-y);z+=k*(tz-z);
 if(err<.0002){x=tx;y=ty;z=tz}
 let u=(1-x)*.5;
 let v=53*(u+.043*Math.sin(2*Math.PI*u)),i=Math.min(52,Math.floor(v));
 let j=i+1,t=v-i;
 load(i);load(j);
 if(!imgs[i]||!imgs[j]){
 let nearest=26;
 for(let l=0;l<54;l++)if(imgs[l]&&Math.abs(v-l)<Math.abs(v-nearest))nearest=l;
 i=j=nearest;t=0
 }
 render(i,j,t);dirty=false
 }
 if(!reduced&&now-tick>32){sheen(now/1000);tick=now}
 }
 requestAnimationFrame(draw)
}
async function init(){
 await Promise.all([26,27,28].map(load));
 resize();draw(performance.now());$('status').hidden=true;
 let queue=Array.from({length:54},(_,i)=>i).sort((a,b)=>Math.abs(a-26)-Math.abs(b-26));
 async function job(){while(queue.length)await load(queue.shift())}
 await Promise.all([job(),job(),job()]);
}
init().catch(e=>{console.error(e);$('status').hidden=false;$('status').textContent='载入失败，请用 Chrome 或 Safari 打开此文件。'})
