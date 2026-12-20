const fs=require('fs'),read=n=>fs.readFileSync(n,'utf8'),write=(n,s)=>fs.writeFileSync(n,s);
let s=read('assemble.js')
.replace('id="movie" aria-pressed="false" title="循环播放录屏"','id="original" aria-pressed="false" title="查看原图（空格切换）"')
.replace('<path d="M7 4L20 12 7 20Z"/></svg>播放原片','<rect x="2.5" y="4" width="19" height="16" rx="2"/><circle cx="8" cy="9" r="1.6"/><path d="m3 17 5-4 3 2 5-6 5 6"/></svg>原图')
.replace(/\.replace\('<div id="status".*\n\.replace\('<\/main>'.*\n/, `.replace('<div id="status">','<img id="source" draggable="false" alt="金伞流光原图" width="2796" height="1290" src="data:image/png;base64,'+bin('../../sources/IMG_0012.PNG')+'"><div id="status">')
.replace('</footer>','<span id="compare">按空格键切换原图与互动视角</span></footer>');
`)
.replace('togglePlay();wake();return','wake();return').replace('if(automatic)togglePlay();else auto(true)','auto(!automatic)')
.replace("new Function(script);","new Function(script);")
.replace('const script=', 'const assembled=')
.replace('new Function(script);', "const script=assembled.replaceAll('automatic','showingOriginal').replaceAll('auto(', 'showOriginal(');\nnew Function(script);")
.replace("fs.writeFileSync('../../outputs/金伞流光_录屏互动版.html',html)",`const dest='../../outputs/金伞流光_录屏互动版.html';
if(/播放原片|<video|video\\/mp4|togglePlay|vid\\./.test(html))throw Error('video remnants');
fs.writeFileSync(dest+'.tmp',html);fs.renameSync(dest+'.tmp',dest)`)
write('assemble.js',s);
let core=read('core.js').split('function togglePlay()')[0].replace(",vid=$('source')",'')+`
function auto(on){
 automatic=on;
 app.classList.toggle('still',on);
 $('interact').setAttribute('aria-pressed',String(!on));
 $('original').setAttribute('aria-pressed',String(on));
 stage.setAttribute('aria-label',on?'金伞流光静态原图':'移动鼠标探索视角，滚轮缩放，双击复位');
 pointers.clear();
 tx=ty=0;dirty=true;
 if(app.classList.contains('wide'))wake();
}
for(const id of ['original','interact'])$(id).onclick=e=>{auto(id==='original');if(e.detail)$(id).blur()};
`;
write('core.js',core);
let css=read('theme.css').split('\n').filter(l=>!/^main.movie|^#transport|^time\{|^input\{|^main.wide.movie|^@media\(max-height:520px\)/.test(l)).join('\n').replace('#transport{gap:7px}','');
write('theme.css',css+`
#compare{display:none}
main.still #source{display:block;object-fit:contain}
main.still #art,main.still #shine,main.still .tips,main.still #status{display:none}
main.still #stage{cursor:default;touch-action:pinch-zoom}
main.still #compare{display:inline}
@media(pointer:coarse){main.still #compare{display:none}main.still footer{visibility:hidden}}
`);
let test=read('test.js').replace('vid.duration','document.getElementById("source").naturalWidth')
.replace(/await p.click\('#movie'\).*\nawait p.click\('#interact'\).*\n/,`await p.click('#original');await p.waitForSelector('#source',{state:'visible'});
assert.equal(await p.locator('#art').isVisible(),false);
assert.equal(await p.locator('video').count(),0);
assert.deepEqual(await p.locator('#source').evaluate(el=>[el.naturalWidth,el.naturalHeight]),[2796,1290]);
assert.deepEqual(await p.locator('#source').boundingBox(),rect);
await p.screenshot({path:'original.jpg',quality:91});
await p.keyboard.press('Space');await p.waitForSelector('#art',{state:'visible'});
await p.click('#original');await p.click('#interact');await p.waitForSelector('#art',{state:'visible'});
`).replace('await m.screenshot',`await m.tap('#original');await m.waitForSelector('#source',{state:'visible'});await m.tap('#interact');await m.waitForSelector('#art',{state:'visible'});await m.screenshot`);
write('test.js',test);
