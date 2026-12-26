export function particles(canvas,id,tint){
 const ctx=canvas.getContext('2d'),W=canvas.width=1300,H=canvas.height=600
 const list=[],path=[]
 let last=-1
 function spawn(x,y,t,boost){
  let a=Math.random()*6.28,s=(boost?100:23)*Math.random()
  list.push({x,y,t,dx:s*Math.cos(a),dy:s*Math.sin(a),r:Math.random()*5+2,spin:a,life:boost?1.3:3.6})
 }
 return (time,power,x,y,stamp)=>{
  const c=ctx
  c.clearRect(0,0,W,H)
  if(!power){list.length=path.length=0;return}
  x*=W;y*=H
  if(last!==stamp){
   last=stamp
   path.push([x,y,time])
   for(let j=0;j<3;j++)spawn(x,y,time,true)
  }
  if(list.length<52&&Math.random()<.48)spawn(Math.random()*W,Math.random()*H,time,false)
  while(path.length&&time-path[0][2]>.46)path.shift()
  c.save();c.strokeStyle=tint;c.fillStyle=tint;c.shadowColor=tint;c.shadowBlur=7
  if(id==='neon'||id==='ice'){
   c.globalCompositeOperation='lighter'
   for(let k=1;k<path.length;k++){
    c.globalAlpha=power*.8*(k/path.length);c.lineWidth=4*k/path.length
    c.beginPath();c.moveTo(...path[k-1].slice(0,2));c.lineTo(...path[k].slice(0,2));c.stroke()
   }
  }
  for(let i=list.length-1;i>=0;i--){
   const p=list[i],age=time-p.t,r=p.r
   if(age>=p.life){list.splice(i,1);continue}
   let X=p.x+age*p.dx,Y=p.y+age*(p.dy+(id==='ice'?19:-14))
   if(X>W*.38&&X<W*.65&&Y>H*.15&&Y<H*.5)continue
   c.save();c.translate(X,Y);c.rotate(age+p.spin)
   c.globalAlpha=power*.85*Math.sin(Math.PI*age/p.life)
   if(id==='ice'){
    for(let j=0;j<3;j++){c.rotate(Math.PI/3);c.fillRect(-r,-.6,r*2,1.2)}
   }else if(id==='ink'){
    c.fillStyle='#e4ad24';c.scale(.2+Math.abs(Math.cos(time*9+p.spin)),1)
    for(let j of [-1,1]){c.beginPath();c.ellipse(j*r,.2*r,r,r*.48,j*.58,0,Math.PI*2);c.fill()}
    if(p.life<2&&age<.7){c.strokeStyle='#266b68';c.globalAlpha*=.24;c.beginPath();c.arc(0,0,age*42,0,7);c.stroke()}
   }else if(id==='orbit'){
    c.scale(Math.cos(age*4),1);c.strokeRect(-r*.8,-r*1.4,r*1.6,r*2.8);c.fillRect(-r*.3,-r*.3,r*.6,r*.6)
   }else if(id==='gold'){c.fillStyle='#ffe490';c.fillRect(-r/2,-r/3,r,r*.68)}
   else {c.fillStyle='#ffe0fc';c.fillRect(-r,-.8,r*2,1.6)}
   c.restore()
  }
  c.restore()
 }
}
