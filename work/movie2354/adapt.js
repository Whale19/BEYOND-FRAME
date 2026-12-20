const fs=require('fs'),read=n=>fs.readFileSync('../movie/'+n,'utf8'),write=(n,x)=>fs.writeFileSync(n,x)
let page=read('assemble.js').replace('336+i','326+i').replace('8.73','9.84').replace('0:08','0:09').replaceAll('霓光之城','金伞流光')
.replace("const prev=read('../neon/live/page.html');",`const prev=read('../neon/live/page.html').replaceAll('霓光之城','金伞流光').replace(/<svg viewBox="0 0 40 40".*?<\\/svg>/, '<svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="#ffd491" stroke-width="1.4" fill="none"><circle cx="20" cy="20" r="17.3"/><circle cx="20" cy="20" r="13.8" stroke="#da7140"/><path d="M20 3V37M3 20H37M8 8L32 32M8 32L32 8M4.3 13.5L35.7 26.5M4.3 26.5L35.7 13.5M13.5 4.3L26.5 35.7M13.5 35.7L26.5 4.3" stroke-width="1"/><path d="M20 11L23 17 29 20 23 23 20 29 17 23 11 20 17 17Z" fill="#bd4028"/></g></svg>');`)
.replace("const script=",`head=head.replaceAll('#0b0a15','#100d0d').replaceAll('#37214499','#541e1c8c').replaceAll('#1e254c70','#35231775').replaceAll('#c7bfdb','#e0cdbb').replaceAll('#d2cde2','#e0d3c3').replaceAll('#dfb6f9','#ffce8b').replaceAll('#e0b3ff60','#f9ba7660').replaceAll('#ffe7ff','#ffdfb1').replaceAll('#141022','#1e120f').replaceAll('#0e092678','#29100f87').replaceAll('#ffe2ff','#ffda8a');
const script=`)
.replace("read('core.js')+events+read('end.js')",`read('core.js')+events.replace('classList.toggle(\'wide\',b);','classList.toggle(\'wide\',b);full.blur();').replace("if(e.code==='Space')", "if(e.code==='Space'&&e.target.tagName!=='BUTTON')")+read('end.js')`.replaceAll("classList.toggle('wide',b);","classList.toggle(\\'wide\\',b);"))
write('assemble.js',page);
let theme=read('theme.css').replaceAll('#f9dcff','#ffdfa1').replaceAll('#ccceff','#eca459').replaceAll('#f5bef8','#f8c078').replaceAll('#c1bace','#dfcdbc').replaceAll('#200f32','#36180a').replaceAll('#e5dffb','#ffe6c0').replaceAll('#c4bff0','#ffd1a9')
write('theme.css',theme+'\n#views button:hover:not([aria-pressed=true]){background:#ffdda01f;color:#fff3d9}main.wide #views:focus-within{opacity:1} main.wide.awake header{pointer-events:auto} #views button{white-space:nowrap} .brand b{white-space:nowrap} @media(max-width:390px){header{gap:4px}.brand b{font-size:14px;letter-spacing:.04em}}\n');
let core=read('core.js').replace(/ float far=.*? q.x-=.*?;/s,` float face=ell(q,vec2(.43+.031*pos,.313),vec2(.147,.21));
 float cloth=ell(q,vec2(.406+.041*pos,.571),vec2(.258,.41));
 float sash=ell(q,vec2(.224+.037*pos,.619),vec2(.145,.182));
 float lamp=ell(q,vec2(.8,.559),vec2(.145,.282));
 float depth=clamp(max(face*.98,cloth)+sash*.82+lamp*1.24,0.,1.56);
 q.y-=tilt*(.025*depth-.016);
 q.x-=(pos-.5)*2.*(.0045*depth-.0015);`)
.replaceAll('1.062','1.048').replaceAll('.039*zoom','.046*zoom').replace('#f7ccffcb','#ffdd89ce').replace('#da86ff36','#ff9f3230').replace('#c47eff00','#ff740000').replace('length:105','length:86').replace('a>.4*fx.width','a>.345*fx.width').replace('let a=(u+.031*Math.cos(p+t*.64)','let a=(u+.022*Math.cos(p+t*.64)').replace('h=(v+.055*Math.sin(p+t*.77)','h=(v+.041*Math.sin(p+t*.77)').replace("function format(v){return '0:'+String(Math.floor(v||0)).padStart(2,'0')}","function format(v){return '0:'+String(Math.floor(v||0)).padStart(2,'0')}")
.replace("if(on){vid.play()", "if(on){$('movie').blur();vid.play()").replace("}else{vid.pause();tx=ty=0;dirty=true","}else{$('interact').blur();vid.pause();tx=ty=0;dirty=true");
write('core.js',core);
write('end.js',read('end.js').replace('let u=(1-x)*.5','let u=(1+x)*.5').replace('u+.043','u+.035'));
write('test.js',read('test.js').replaceAll('霓光之城','金伞流光').replaceAll('8500','15000'))
