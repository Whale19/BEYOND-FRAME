const fs=require('fs'),read=f=>fs.readFileSync('../ice/'+f,'utf8').replaceAll('冰雪星幕','星轨幻影'),write=(f,c)=>fs.writeFileSync(f,c);
let c=read('hd/core.js')
.replace('1.039+.345*zoom','1.+.42*zoom')
.replace('vec2(.015,-.041)*zoom','vec2(.041,-.062)*zoom')
.replace('q.y-=tilt*.018*d;',`float hGuard=smoothstep(.067,.196,min(q.x,1.-q.x));
 float vGuard=smoothstep(.062,.221,min(q.y,1.-q.y));
 float guard=hGuard*vGuard;
 q.y-=tilt*.031*d*guard;`)
.replace('vec4 first=texture2D(a,q-v*t);',`v*=smoothstep(.035,.084,min(q.y,1.-q.y))*smoothstep(.042,.069,min(q.x,1.-q.x));
 vec4 first=texture2D(a,q-v*t);`)
.replace('smoothstep(.25,.75,t)','smoothstep(.34,.66,t)')
.replace('scale=1.039+.345*z','scale=1+.42*z').replace('+.0'+'15*z','+.041*z').replace('+-.015*z','-.041*z*scale').replace('y*.013+.046*z','.062*z*scale')
.replace('#d4f8ffdc','#fff3c2db').replace('#7edbff39','#ffe8a138').replace('#728aff00','#ffd48600')
.replace('length:82','length:38').replace(/ let a=\(u\+.*?\n if\(a>.*?\n/,` let a=(u+.005*Math.cos(p+t*.36)+x*(d-.42)*.045)*fx.width,h=(v+.01*Math.sin(p+t*.35)+y*d*.024)*fx.height;
 if((a>.51*fx.width&&a<.78*fx.width&&h<fx.height*.5)||a<.06*fx.width||a>.94*fx.width||h<.07*fx.height||h>.93*fx.height)continue;
`)
.replace('.09+.63*(.5+.5*Math.cos(t*1.6+p))**3','.03+.76*(.5+.5*Math.cos(t*1.35+p))**5').replace('if(d>.93)','if(d>.78)')
.replace('Math.max(1.5,devicePixelRatio)','Math.max(1.65,devicePixelRatio)')
.replace('if(imgs[victim]&&imgs[victim].close)','if(imgs[victim]&&imgs[victim].close)')
write('hd/core.js',c)
const motion=JSON.parse(fs.readFileSync('motion.json','utf8'));
let knots=motion.map(([off],i)=>i<=19?(.67*(off-2)/81+.33*(i-19)/19):(.67*(off-2)/94+.33*(i-19)/23));
let e=read('hd/end.js').replaceAll('=24,','=19,').replaceAll('n>48','n>=frames.length')
.replace('function draw(now){','const knots='+JSON.stringify(knots.map(n=>+n.toFixed(5)))+';\nfunction draw(now){')
.replace(/ const u=\(1\+x\).*? let i=Math.min\(47,/s,` let index=0;
 while(index<knots.length-2 && knots[index+1]<x)index++;
 const target=index+clamp((x-knots[index])/(knots[index+1]-knots[index]));
 const settle=1-Math.min(1,Math.abs(tx-x)*170);
 const nearestFrame=Math.round(target);
 let v=target+(nearestFrame-target)*settle*settle*(3-2*settle);
 let i=Math.min(frames.length-2,`)
.replace('l<49','l<frames.length').replace('length:49','length:frames.length').replace('[24,23,25]','[19,18,20]')
.replace('3))break','3))break')
write('hd/end.js',e)
const icon='<g transform="rotate(-25 20 20)" stroke-linejoin="round" stroke-linecap="round"><circle cx="20" cy="20" r="12.2" stroke="#ffdc95" stroke-width="1.6" fill="#ffdea110"/><path d="M10.3 13.1C-3 13 1 24 20 24S43 13 29.7 13.1" stroke="#9deaff" stroke-width="1.8"/><path d="M20 13L21.4 18.2 26 19.5 21.4 20.6 20 25 18.6 20.6 14 19.5 18.6 18.2Z" fill="#ffecb3"/><circle cx="33" cy="10" r="1.7" fill="#ffe7af"/></g>';
let a=read('hd/assemble.js').replace('IMG_0018','IMG_0020').replaceAll('length:49','length:43').replace(/<g stroke="#adf2ff".*?<\/g>/,icon)
for(let [k,v] of Object.entries({'070f22':'070e1b','1639749c':'12374ba6','212e6875':'51243d66','b5d4f8':'c0cfde','c1dafa':'dedbe5','86e8ff':'ffcf83','8ddcff82':'f7c0857d','071130bf':'10192edd'}))a=a.replaceAll('#'+k,'#'+v)
write('hd/assemble.js',a)
let style=read('theme.css').replace('d6faff,#8adfff','ffebbd,#ffc689').replace('#091945','#261931').replace('#b1dcff52','#ffdead59').replace('#64caff7a','#ffcb8a50').replace('#effbff','#fff3da').replace('#88b9ff26','#ffe7c526').replace('#0c1952','#091728').replace('#0d1b45','#0a1728').replace('"Songti SC","STSong",serif','"PingFang SC","Microsoft YaHei",sans-serif')
write('theme.css',style+'\n@media(pointer:coarse){main.wide:not(.awake) header{pointer-events:auto}}\n')
write('hd/serve.py',read('hd/serve.py'))
