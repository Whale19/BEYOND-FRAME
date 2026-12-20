const fs=require('fs'),get=f=>fs.readFileSync('../ink/'+f,'utf8'),write=(f,c)=>fs.writeFileSync(f,c);
let c=get('hd/core.js').replaceAll('水墨清音','冰雪星幕').replace('i>53','i>=frames.length').replace('Math.min(i,52)','Math.min(i,frames.length-2)')
.replace('uniform sampler2D a,b,flow;', 'uniform sampler2D a,b,flow,depths;\n uniform float phase;')
.replace(/ float ell\(.*?\n/,'')
.replace(/ vec2 q=\(uv-\.5\).*? vec2 v=\(texture2D/s,` vec2 q=(uv-.5)/(1.039+.345*zoom)+.5;
 q+=vec2(.015,-.041)*zoom;
 vec2 grid=(q*vec2(70.,32.3)+.5)/vec2(71.,33.);
 vec2 layer=(texture2D(depths,grid).ra*255.-128.)/125.;
 float d=mix(layer.x,layer.y,phase);
 q.y-=tilt*.018*d;
 vec2 v=(texture2D`)
.replace("const slots=[null,null,-1];",`gl.uniform1i(un('depths'),3);
 const up=un('phase'),depthPair=new Uint8Array(2*71*33);
 const slots=[null,null,-1];`)
.replace("for(let k=0;k<3;k++)","for(let k=0;k<4;k++)")
.replace('slots[2]=base}',`slots[2]=base;
 gl.activeTexture(gl.TEXTURE3);
 const start=(frames.length-1)*len+base*len/2;
 for(let n=0;n<len/2;n++){
 depthPair[n*2]=bits[start+n];depthPair[n*2+1]=bits[start+n+len/2];
 }
 gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE_ALPHA,71,33,0,gl.LUMINANCE_ALPHA,gl.UNSIGNED_BYTE,depthPair);
 }
 gl.uniform1f(up,i-base+t);`)
.replace('scale=1.061+.285*z','scale=1.039+.345*z').replace('x*.007','-.015*z').replace('y*.02+.039*z','y*.013+.046*z')
.replace('length:58','length:82').replace('#ffdd89ce','#d4f8ffdc').replace('#fcd96130','#7edbff39').replace('#ffc56100','#728aff00')
.replace('u+.022*Math.cos(p+t*.64)+x*d*.031','u+.016*Math.cos(p+t*.58)+x*(d-.34)*.054').replace('v+.041*Math.sin(p+t*.52)+y*d*.033','((v+t*(.008+.022*d))%1.1)-.05+y*d*.034')
.replace('a>.345*fx.width&&a<.59*fx.width&&h<fx.height*.48','a>.465*fx.width&&a<.68*fx.width&&h<fx.height*.52').replace('.0026+.004*d*d','.002+.0035*d*d').replace('.04+.68','.09+.63')
.replace('2.5*r,h-.7,5*r,1.4','1.4*r,h-.65,2.8*r,1.3').replace('1.6*r,1.4,3.2*r','1.9*r,1.4,3.8*r')
.replace('if(!on){x=0;y=0;}','if(!on){x=0;y=0;z=tz=0;}')
.replace('tiny?7:19','tiny?6:16')
.replace("let render=gl?setup():fallback();",`let render;
try{render=gl?setup():fallback()}catch(e){
 const node=art.cloneNode();art.replaceWith(node);art=node;gl=null;render=fallback();
}`).replace(",art=$('art'),fx=",",fx=").replace("let gl=art.getContext","let art=$('art');let gl=art.getContext")
write('hd/core.js',c)
let e=get('hd/end.js').replaceAll('26','24').replaceAll('53','48').replace('Math.min(52,','Math.min(47,').replaceAll('54','49').replace('[24,27,25]','[24,23,25]')
.replace('const track=48*(u+.035*Math.sin(2*Math.PI*u))-2*u*(1-u);',`const phase=50*u;
 const track=phase<=10?phase:phase<13?10+(phase-10)/3:phase-2;`)
.replace('50*u','u<=.5?52*u:26+(u-.5)*48').replace('const settle=1-Math.min(1,Math.abs(tx-x)*125);','const settle=(target>10&&target<11)?0:1-Math.min(1,Math.abs(tx-x)*125);')
.replace('let nearest=24;','let nearest=-1;').replace('&&Math.abs(v-l)<Math.abs(v-nearest)','&&(nearest<0||Math.abs(v-l)<Math.abs(v-nearest))')
.replace('let i=queue.shift(),a=new Image();','let i=queue.shift(),a=new Image();')
write('hd/end.js',e);
let s=get('hd/assemble.js').replaceAll('水墨清音','冰雪星幕').replaceAll('IMG_0014','IMG_0018').replaceAll('length:54','length:49').replaceAll('(133+i)','i').replace("bin('flow.bin')","Buffer.concat([fs.readFileSync('flow.bin'),fs.readFileSync('depth.bin')]).toString('base64')")
const snow='<g stroke="#adf2ff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+Array.from({length:6},(_,i)=>'<path transform="rotate('+i*60+' 20 20)" d="M20 2v13m-4-9 4 4 4-4m-8 7 4 2 4-2"/>').join('')+'<path fill="#dbf7ff" stroke="#d0edff" d="M20 14l5.2 3v6L20 26l-5.2-3v-6Z"/></g>';
s=s.replace(/<g stroke-linecap="round".*?<\/g>/,snow)
for(let [a,b] of Object.entries({'#08191d':'#070f22','#2250499c':'#1639749c','#21425075':'#212e6875','#b4d6d0':'#b5d4f8','#c2e2de':'#c1dafa','#ebd498':'#86e8ff','#c1dfcd69':'#8ddcff82','#e1f6ed':'#e1f6ff','#10272b':'#0c1839','#0b2627ba':'#071130bf','#b2fff6':'#b2f2ff'}))s=s.replaceAll(a,b);
write('hd/assemble.js',s);
let style=get('theme.css').replaceAll('#0a1c20','#070e28').replace('#beeae54d','#b1dcff52').replace('#d2e4df','#d5e8ff').replace('#072426','#091945').replace('#ceefe3,#8ed8cf','#d6faff,#8adfff').replace('#88ccc81f','#88b9ff26').replace('#ecfffa','#edfaff').replace('#fff5dc','#effbff').replace('#e7eeeb','#0c1952').replace('#0c2427','#0d1b45');
write('theme.css',style+'\n.brand svg{filter:drop-shadow(0 0 7px #64caff7a)}.brand b{font-size:clamp(18px,1.5vw,24px)}@media(max-width:460px){.brand b{font-size:15px}}@media(max-width:340px){.brand b{font-size:14px}.controls button{font-size:11px}}\n');
write('hd/serve.py',get('hd/serve.py').replaceAll('水墨清音','冰雪星幕').replace('8658','8661'))
