const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8'),bin=f=>fs.readFileSync(f).toString('base64');
const prev=read('../neon/live/page.html').replaceAll('霓光之城','水墨清音').replace(/<svg viewBox="0 0 40 40".*?<\/svg>/, '<svg viewBox="0 0 40 40" aria-hidden="true"><g stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path d="M3 29 Q15 38 26 28 Q30 24 38 26 M7 35 Q19 40 29 32" stroke="#82cfc9"/><path d="M19 28C8 24 6 16 5 10 Q14 12 17 19M21 28Q36 24 36 9 Q29 11 24 18" stroke="#c4ece2" fill="#619e9226"/><path d="M20 28Q9 19 20 3Q31 19 20 28Z" stroke="#f8d389" fill="#ffdf782f"/><path d="M20 25V16" stroke="#ffdc83"/></g></svg>');
let head=prev.split('<script>')[0].replace(/<button type="button" id="tour".*?<\/button>/,`<div id="views"><button id="interact" aria-pressed="true" title="鼠标互动"><svg viewBox="0 0 24 24"><path d="M3 3l6 17 3-7 8-3Z"/></svg>互动视角</button><button id="original" aria-pressed="false" title="查看原图（空格切换）"><svg viewBox="0 0 24 24"><rect x="2.5" y="4" width="19" height="16" rx="2"/><circle cx="8" cy="9" r="1.6"/><path d="m3 17 5-4 3 2 5-6 5 6"/></svg>原图</button></div>`)
.replace('2.5D 互动海报','2.5D 互动影像').replace('2.5D 互动海报','2.5D 互动影像')
.replace('</style>',read('theme.css')+'</style>').replace('正在载入海报','正在载入视角').replace('移动鼠标探索','移动鼠标切换视角')
.replace('<div id="status">','<img id="source" draggable="false" alt="水墨清音原图" width="2796" height="1290" src="data:image/png;base64,'+bin('../../sources/IMG_0014.PNG')+'"><div id="status">')
.replace('</footer>','<span id="compare">按空格键切换原图与互动视角</span></footer>');
const events=prev.slice(prev.indexOf('function wake()'),prev.indexOf('Promise.all(atlas'))
.replace('tour.onclick=()=>auto(!automatic);','')
.replace('if(automatic)auto(false);','if(automatic){wake();return}')
.replace("stage.ondblclick=reset;","stage.ondblclick=()=>{if(!automatic)reset()};")
.replace("if(e.metaKey||e.ctrlKey||e.altKey)return;","if(e.metaKey||e.ctrlKey||e.altKey||e.target.tagName==='INPUT')return;")
.replace("if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();auto(!automatic)}","if(e.code==='Space'){e.preventDefault();auto(!automatic)}")
.replace("if(e.key==='0')reset();","if(e.key==='0')reset();if(automatic)return;")
.replace("setWide(true)}catch","setWide(true)}catch")
.replace('if(automatic)auto(false);tz=','if(automatic)return;tz=');
head=head.replaceAll('#0b0a15','#08191d').replaceAll('#37214499','#2250499c').replaceAll('#1e254c70','#21425075').replaceAll('#c7bfdb','#b4d6d0').replaceAll('#d2cde2','#c2e2de').replaceAll('#dfb6f9','#ebd498').replaceAll('#e0b3ff60','#c1dfcd69').replaceAll('#ffe7ff','#e1f6ed').replaceAll('#141022','#10272b').replaceAll('#0e092678','#0b2627ba').replaceAll('#ffe2ff','#b2fff6');
const assembled='"use strict";\n'+read('hd/core.js')+events.replace('classList.toggle(\'wide\',b);','classList.toggle(\'wide\',b);full.blur();').replace("if(e.code==='Space')", "if(e.code==='Space'&&e.target.tagName!=='BUTTON'&&!e.repeat)")+read('hd/end.js');
const script=assembled.replaceAll('automatic','showingOriginal').replaceAll('auto(', 'showOriginal(');
new Function(script);
let html=head.replaceAll('2.5D 互动影像','2.5D 高清互动影像')+'<script type="application/json" id="previews">'+JSON.stringify(Array.from({length:54},(_,i)=>bin('hd/prev'+(133+i)+'.webp')))+'</script>'+'<script type="application/json" id="pictures">'+JSON.stringify(Array.from({length:54},(_,i)=>bin('hd/enhanced'+(133+i)+'.webp')))+'</script><script type="text/plain" id="field">'+bin('flow.bin')+'</script><script>'+script+'</script></body></html>';
const dest='../../outputs/水墨清音_高清互动版.html';
if(/播放原片|<video|video\/mp4|togglePlay|vid\./.test(html))throw Error('video remnants');
fs.writeFileSync(dest+'.tmp',html);fs.renameSync(dest+'.tmp',dest)
