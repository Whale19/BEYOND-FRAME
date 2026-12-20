const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8'),bin=f=>fs.readFileSync(f).toString('base64');
const prev=read('../neon/live/page.html').replaceAll('霓光之城','金伞流光').replace(/<svg viewBox="0 0 40 40".*?<\/svg>/, '<svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="#ffd491" stroke-width="1.4" fill="none"><circle cx="20" cy="20" r="17.3"/><circle cx="20" cy="20" r="13.8" stroke="#da7140"/><path d="M20 3V37M3 20H37M8 8L32 32M8 32L32 8M4.3 13.5L35.7 26.5M4.3 26.5L35.7 13.5M13.5 4.3L26.5 35.7M13.5 35.7L26.5 4.3" stroke-width="1"/><path d="M20 11L23 17 29 20 23 23 20 29 17 23 11 20 17 17Z" fill="#bd4028"/></g></svg>');
let head=prev.split('<script>')[0].replace(/<button type="button" id="tour".*?<\/button>/,`<div id="views"><button id="interact" aria-pressed="true" title="鼠标互动"><svg viewBox="0 0 24 24"><path d="M3 3l6 17 3-7 8-3Z"/></svg>互动视角</button><button id="original" aria-pressed="false" title="查看原图（空格切换）"><svg viewBox="0 0 24 24"><rect x="2.5" y="4" width="19" height="16" rx="2"/><circle cx="8" cy="9" r="1.6"/><path d="m3 17 5-4 3 2 5-6 5 6"/></svg>原图</button></div>`)
.replace('2.5D 互动海报','2.5D 互动影像').replace('2.5D 互动海报','2.5D 互动影像')
.replace('</style>',read('theme.css')+'</style>').replace('正在载入海报','正在载入视角').replace('移动鼠标探索','移动鼠标切换视角')
.replace('<div id="status">','<img id="source" draggable="false" alt="金伞流光原图" width="2796" height="1290" src="data:image/png;base64,'+bin('../../sources/IMG_0012.PNG')+'"><div id="status">')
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
head=head.replaceAll('#0b0a15','#100d0d').replaceAll('#37214499','#541e1c8c').replaceAll('#1e254c70','#35231775').replaceAll('#c7bfdb','#e0cdbb').replaceAll('#d2cde2','#e0d3c3').replaceAll('#dfb6f9','#ffce8b').replaceAll('#e0b3ff60','#f9ba7660').replaceAll('#ffe7ff','#ffdfb1').replaceAll('#141022','#1e120f').replaceAll('#0e092678','#29100f87').replaceAll('#ffe2ff','#ffda8a');
const assembled='"use strict";\n'+read('hd/core.js')+events.replace('classList.toggle(\'wide\',b);','classList.toggle(\'wide\',b);full.blur();').replace("if(e.code==='Space')", "if(e.code==='Space'&&e.target.tagName!=='BUTTON')")+read('hd/end.js');
const script=assembled.replaceAll('automatic','showingOriginal').replaceAll('auto(', 'showOriginal(');
new Function(script);
let html=head.replaceAll('2.5D 互动影像','2.5D 高清互动影像')+'<script type="application/json" id="previews">'+JSON.stringify(Array.from({length:54},(_,i)=>bin('hd/prev'+(326+i)+'.webp')))+'</script>'+'<script type="application/json" id="pictures">'+JSON.stringify(Array.from({length:54},(_,i)=>bin('hd/enhanced'+(326+i)+'.webp')))+'</script><script type="text/plain" id="field">'+bin('flow.bin')+'</script><script>'+script+'</script></body></html>';
const dest='../../outputs/金伞流光_高清互动版.html';
if(/播放原片|<video|video\/mp4|togglePlay|vid\./.test(html))throw Error('video remnants');
fs.writeFileSync(dest+'.tmp',html);fs.renameSync(dest+'.tmp',dest)
