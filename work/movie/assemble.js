const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8'),bin=f=>fs.readFileSync(f).toString('base64');
const prev=read('../neon/live/page.html');
let head=prev.split('<script>')[0].replace(/<button type="button" id="tour".*?<\/button>/,`<div id="views"><button id="interact" aria-pressed="true" title="鼠标互动"><svg viewBox="0 0 24 24"><path d="M3 3l6 17 3-7 8-3Z"/></svg>互动视角</button><button id="movie" aria-pressed="false" title="循环播放录屏"><svg viewBox="0 0 24 24"><path d="M7 4L20 12 7 20Z"/></svg>播放原片</button></div>`)
.replace('2.5D 互动海报','2.5D 互动影像').replace('2.5D 互动海报','2.5D 互动影像')
.replace('</style>',read('theme.css')+'</style>').replace('正在载入海报','正在载入视角').replace('移动鼠标探索','移动鼠标切换视角')
.replace('<div id="status">','<video id="source" muted playsinline loop preload="metadata" disablepictureinpicture src="data:video/mp4;base64,'+bin('motion.mp4')+'"></video><div id="status">')
.replace('</main>',`<div id="transport"><button id="play" aria-label="暂停"><svg viewBox="0 0 24 24"><path id="icon" d="M8 4V20M16 4V20" stroke-width="3"/></svg></button><time id="current">0:00</time><input id="progress" type="range" aria-label="播放进度" min="0" value="0" max="8.73" step=".01"><time id="total">0:08</time></div></main>`);
const events=prev.slice(prev.indexOf('function wake()'),prev.indexOf('Promise.all(atlas'))
.replace('tour.onclick=()=>auto(!automatic);','')
.replace('if(automatic)auto(false);','if(automatic){togglePlay();wake();return}')
.replace("stage.ondblclick=reset;","stage.ondblclick=()=>{if(!automatic)reset()};")
.replace("if(e.metaKey||e.ctrlKey||e.altKey)return;","if(e.metaKey||e.ctrlKey||e.altKey||e.target.tagName==='INPUT')return;")
.replace("if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();auto(!automatic)}","if(e.code==='Space'){e.preventDefault();if(automatic)togglePlay();else auto(true)}")
.replace("if(e.key==='0')reset();","if(e.key==='0')reset();if(automatic)return;")
.replace("setWide(true)}catch","setWide(true)}catch")
.replace('if(automatic)auto(false);tz=','if(automatic)return;tz=');
const script='"use strict";\n'+read('core.js')+events+read('end.js');
new Function(script);
let html=head+'<script type="application/json" id="pictures">'+JSON.stringify(Array.from({length:54},(_,i)=>bin('f'+(336+i)+'.webp')))+'</script><script type="text/plain" id="field">'+bin('flow.bin')+'</script><script>'+script+'</script></body></html>';
fs.writeFileSync('../../outputs/霓光之城_录屏互动版.html',html)
