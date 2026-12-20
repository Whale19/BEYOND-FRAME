const fs=require('fs'),flow=fs.readFileSync('flow.bin'),clamp=(u,l,h)=>Math.max(l,Math.min(u,h));
const w=71,h=33,count=w*h;
let out=Buffer.alloc(49*count)
function sm(a,b,v){let x=clamp((v-a)/(b-a),0,1);return x*x*(3-2*x)}
for(let f=0; f<=48; f++){
 let field=new Float32Array(count)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let sum=0,weight=0;
  for(let dir of [-1,1]){
   let a=x,b=y;
   for(let n=0;n<14;n++){
    let k=dir===1?f+n:f-1-n;
    if(k<0||k>=48)break
    let off=2*(k*count+clamp(Math.round(b),0,h-1)*w+clamp(Math.round(a),0,w-1))
    let u=(flow[off]-128)/12,v=(flow[off+1]-128)/12;
    let z=1-n/17
    let factor=k===10?3:k>=42?.53:k>=35?.8:1;
    sum+=clamp(u/factor,-1.8,1.5)*z; weight+=z;
    a+=u*dir/10;b+=v*dir/10;
   }
  }
  let d=sum/weight;
  let X=x/70,Y=y/32.3;
  let crystal=(1-sm(.034,.15,Math.abs(Y+1.47*X-.84-f*.00265)))*(1-sm(.238+f*.0017,.30+f*.0017,X));
  let front=(1-sm(.04,.185,Math.abs(Y-.28-1.18*(X-.93))))*sm(.775,.93,X)
  field[y*w+x]=clamp(d*.59+.29*crystal+.28*front,-1,1)
 }
 for(let pass=0;pass<4;pass++){
  let g=new Float32Array(count);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   let v=0;
   for(let q=-1;q<=1;q++)for(let p=-1;p<=1;p++)v+=field[clamp(j+p,0,h-1)*w+clamp(i+q,0,w-1)]*(q?1:2)*(p?1:2);
   g[j*w+i]=v/16
  }
  field=g
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let i=y*w+x;
  let face=Math.hypot((x-39.2-f*.016)/4.35,(y-10.8)/4.7);
  let arm=Math.hypot((x-49.9-f*.016)/3.4,(y-8.7)/3.1);
  let t=sm(.78,1.65,Math.min(face,arm))
  out[f*count+i]=Math.round(128+125*(field[i]*t+.13*(1-t)))
 }
}
fs.writeFileSync('depth.bin',out)
