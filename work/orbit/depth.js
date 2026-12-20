const fs=require('fs'),flow=fs.readFileSync('flow.bin'),clamp=(u,l,h)=>Math.max(l,Math.min(u,h));
const w=71,h=33,count=w*h;
const pos=fs.readFileSync('pos','utf8').trim().split('\n').map(s=>s.trim().split(/\s+/).map(Number)).slice(324,367);
const motion=pos.map((p,i)=>[p[3],p[4],p[1],p[2],p[11],p[12],p[5],p[6]])
let out=Buffer.alloc(43*count)
function sm(a,b,v){let x=clamp((v-a)/(b-a),0,1);return x*x*(3-2*x)}
function mix(a,b,u){return a+(b-a)*u}
for(let f=0;f<43;f++){
 const [cx,cy,hx,hy,ax,ay,bx,by]=motion[f]
 let field=new Float32Array(count)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let sum=0,weight=0;
  for(let dir of [-1,1]){
   let a=x,b=y;
   for(let n=0;n<11;n++){
    let k=dir===1?f+n:f-1-n;
    if(k<0||k>=42)break
    let off=2*(k*count+clamp(Math.round(b),0,h-1)*w+clamp(Math.round(a),0,w-1))
    let u=(flow[off]-128)/12,v=(flow[off+1]-128)/12;
    let z=1-n/14
    let factor=(pos[k+1][3]-pos[k][3]);
    sum+=clamp(u,-factor*1.3,factor*1.35)*z; weight+=z*factor;
    a+=u*dir/10;b+=v*dir/10;
   }
  }
  let d=sum/weight;
  let X=x*10,Y=y*10;
  let card=(1-sm(20,62,Math.abs((Y-cy)+.29*(X-cx)-277)))*(1-sm(186,260,X-cx));
  let city=sm(147,217,Y)*(1-sm(200,260,Math.abs(X-432)))
  field[y*w+x]=mix(mix(d,-.38,city*.28),1,card*.87)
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
  let i=y*w+x,X=x*10,Y=y*10;
  const ellipse=(p,q,s,t)=>1-sm(.74,1.34,Math.hypot((X-p)/s,(Y-q)/t));
  let d=field[i];
  d=mix(d,-.68,ellipse(283+bx,118+by,57,79))
  d=mix(d,-.09,ellipse(91+pos[f][7],130,85,46))
  d=mix(d,-.13,(1-sm(24,50,Math.abs(Y-.071*X-31)))*sm(95,167,X)*(1-sm(343,392,X)))
  d=mix(d,.08,Math.max(ellipse(412+hx,72+hy,55,56),ellipse(467+hx,170+hy,58,98)))
  d=mix(d,.275,ellipse(485+ax,119+ay,51,43))
  out[f*count+i]=Math.round(128+125*clamp(d,-1,1))
 }
}
fs.writeFileSync('depth.bin',out)
fs.writeFileSync('motion.json',JSON.stringify(motion.map(([x,y],i)=>[x,y])))
