const fs=require('fs'),get=f=>fs.readFileSync('../ice/'+f,'utf8').replaceAll('冰雪星幕','霓光之城'),write=(f,c)=>fs.writeFileSync(f,c);
let c=get('hd/core.js').replace('1.039+.345*zoom','1.045+.39*zoom').replace('vec2(.015,-.041)*zoom','vec2(-.008,-.046)*zoom').replace('q.y-=tilt*.018*d;', 'q.y-=tilt*.020*d; q.x-=(pos-.5)*.012*d;')
.replace('1.039+.345*z','1.045+.39*z').replace('#d4f8ffdc','#ffe4f8ef').replace('#7edbff39','#ee9eff59').replace('#728aff00','#c768ff00')
.replace('length:82','length:49').replace('a>.465*fx.width&&a<.68*fx.width','a>.39*fx.width&&a<.61*fx.width').replace('(((v+t*(.008+.022*d))%1.1)-.05+y*d*.034)','(v+.028*Math.sin(t*.47+p)+y*d*.032)').replace('d>.93','d>.85')
.replace('Math.max(1.5,devicePixelRatio)','Math.max(1.65,devicePixelRatio)');
write('hd/core.js',c);
let e=get('hd/end.js').replaceAll('n>48','n>=frames.length').replace(/ const u=\(1\+x\).*? let i=Math.min\(47,/s,` const u=(1-x)*.5;
 const target=53*(u+.041*Math.sin(2*Math.PI*u))+10*u*(1-u);
 const settle=1-Math.min(1,Math.abs(tx-x)*138);
 let v=target+(Math.round(target)-target)*settle*settle*(3-2*settle);
 let i=Math.min(frames.length-2,`)
.replace('l<49','l<frames.length').replace('length:49','length:frames.length').replace('[24,23,25]','[29,28,30]').replaceAll('=24,','=29,');
write('hd/end.js',e);
let a=get('hd/assemble.js').replaceAll('length:49','length:54').replace('IMG_0018','IMG_0022').replace(/\.replace\(\/<svg viewBox=.*?\n/,';\n')
for(let [k,v] of Object.entries({'070f22':'0a0918','1639749c':'39357999','212e6875':'75215566','b5d4f8':'cbc2ed','c1dafa':'e8dff9','86e8ff':'ffbce8','8ddcff82':'efb7ff85','071130bf':'170f2abf'}))a=a.replaceAll('#'+k,'#'+v)
write('hd/assemble.js',a);
let style=get('theme.css').replace('d6faff,#8adfff','ffe0fd,#d5bcff').replace('#091945','#280f3c').replace('#b1dcff52','#dbb6ff55').replace('#64caff7a','#fd98ff9f').replace('#effbff','#fff1fa').replace('#88b9ff26','#ee9fff22').replace('#0c1952','#211339').replace('#0d1b45','#140d24').replace('"Songti SC","STSong",serif','"PingFang SC","Microsoft YaHei",sans-serif')
write('theme.css',style)
let map=Buffer.alloc(54*71*33),flow=fs.readFileSync('flow.bin');
const cl=(a,b=0,h=1)=>Math.max(b,Math.min(a,h)),mix=(a,b,v)=>a+(b-a)*v,sm=(a,b,v)=>{let t=cl((v-a)/(b-a));return t*t*(3-2*t)}
for(let f=0;f<54;f++) for(let j=0;j<33;j++)for(let i=0;i<71;i++){
 const x=i/70,y=j/32.3,s=(f-29)/53;
 const el=(u,v,a,b)=>1-sm(.7,1.33,Math.hypot((x-u)/a,(y-v)/b));
 let vel=0,wt=0;
 for(let k=Math.max(0,f-6);k<Math.min(53,f+6);k++){
 let w=7-Math.abs(f-k);vel+=w*cl((128-flow[((k*33+j)*71+i)*2])/32,-1,1);wt+=w;
 }
 let d=-.45+.28*vel/wt;
 d=mix(d,-.1,el(.13,.36,.166,.17));
 d=mix(d,.06,el(.397+.04*s,.196,.14,.20));
 d=mix(d,.35,Math.max(el(.50-.026*s,.615,.147,.49),el(.603-.017*s,.451,.121,.204),el(.646-.025*s,.525,.101,.16)));
 d=mix(d,.28,el(.488-.026*s,.273,.104,.201));
 d=mix(d,.69,el(.386-.026*s,.715,.086,.16));
 d=mix(d,.95,el(.297-.038*s,.802,.13,.24));
 d=mix(d,.82,el(.049-.046*s,.771,.169,.38));
 map[(f*33+j)*71+i]=128+Math.round(125*d)
}
write('depth.bin',map)
