const fs=require('fs'),assert=require('assert'),books=require('./books.json');
const dist='sites/spatial-posters/dist';
const colors=['#92dfff','#ffd892','#93f1dc','#ffc981','#ffb8ee'];
const data=books.map(([slug,name],i)=>({name,file:'/'+slug+'/',src:'/'+slug+'/cover.webp',thumb:'/'+slug+'/thumb.webp',color:colors[i]}));
const icon='<link rel="icon" type="image/svg+xml" href="/mark.svg">';
const logo='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><rect width="36" height="36" rx="8" fill="#0b1427"/><path d="m3 11 15-8 15 8-15 8zM3 18l15 8 15-8M3 25l15 8 15-8" fill="none" stroke="#92dfff" stroke-width="2"/></svg>';
fs.writeFileSync(dist+'/mark.svg',logo);
fs.copyFileSync('work/qr.png',dist+'/qr.png');
let index=fs.readFileSync('work/gallery-template.html','utf8')
.replace('/*POSTERS*/',JSON.stringify(data)).replace('image.src=item.src','image.src=item.thumb')
.replaceAll('当前作品的本机链接','作品链接').replace('已复制，仅限这台电脑使用','已复制作品链接')
.replace('五部 2.5D 互动作品','五张 2.5D 互动海报').replace('点击封面进入互动，使用浏览器后退键返回合集。','点击海报，移动鼠标或用手指滑动来改变视角。')
.replace(/title.innerHTML=.*;/,'title.textContent=item.name;')
.replace(/id="prev"><svg.*?<\/svg>/,'id="prev">上一张').replace(/id="next"><svg.*?<\/svg>/,'id="next">下一张')
.replace(/进入互动 <svg.*?<\/svg>/,'进入互动')
.replace('</title>','</title>'+icon+'<meta name="description" content="用鼠标或手指探索五张 2.5D 互动海报，切换视角、放大细节，也可以对照原图。"><link rel="preload" as="image" href="/ice/cover.webp">')
.replace('</span><button id="copy">','</span><div class="actions"><button id="scan"><svg viewBox="0 0 24 24"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v4h4v3m0-7v1m-7 6h1"/></svg>合集二维码</button><button id="copy">')
.replace('</button><input id="manual"','</button></div><input id="manual"')
.replace('</main>','</main><dialog aria-label="合集二维码" id="qr"><h3>扫码打开海报合集</h3><img src="/qr.png" width="280" height="280" alt="空间海报合集二维码"><form method="dialog"><button>关闭</button></form></dialog>')
.replace('show(0);', "el('scan').onclick=()=>el('qr').showModal(); el('qr').onclick=e=>{if(e.target===el('qr'))el('qr').close()}; show(Math.max(0,data.findIndex(d=>d.file===location.hash.slice(1))));")
.replace("if(e.target===el('manual')","if(el('qr').open||e.target===el('manual')")
.replace('</style>',[
'body{font-size:16px}.tools button{border-radius:8px;width:auto;height:38px;padding:0 13px;font-size:14px}.counter,.eyebrow,footer,.start{font-size:14px}.start{font-size:16px}#scan{gap:7px}.actions{gap:22px;color:#d1dcef}#scan:hover{color:var(--tone)}.actions svg{width:16px}',
'dialog{padding:24px;border:1px solid #ffffff28;border-radius:18px;color:#f8fbff;background:#101626;text-align:center;max-width:90vw}dialog::backdrop{background:#050715c9}dialog img{max-width:70vw;height:auto;border-radius:6px}h3{margin:0 0 17px;letter-spacing:.05em}form button{margin:16px auto 0;color:var(--tone);padding:6px 28px}',
'@media(max-width:760px){.tools button{padding:0 9px}.start{font-size:14px}.counter{display:none}footer{font-size:14px}.actions{justify-content:space-between;width:100%}h1{letter-spacing:.05em}.label{bottom:7%}}@media(max-width:355px){.tools button{padding:0 6px}.tools{gap:4px}h1 svg{display:none}}',
'</style>'].join('\n'));
new Function(index.split('<script>')[1].split('</script>')[0]);
fs.writeFileSync(dist+'/index.html',index);
const pageStyles=[
'.home{font-size:15px;letter-spacing:.06em;text-decoration:none;display:flex;align-items:center;color:inherit;font-weight:500;gap:7px;height:40px;margin-right:8px;white-space:nowrap}.home:after{content:"";height:18px;width:1px;background:#ffffff4d;margin-left:12px}.brand .home svg{width:18px;height:18px;stroke:currentColor;filter:none;display:block}.home:hover{color:#abdfed}footer,.brand small,#views button{font-size:14px}header{gap:8px}',
'@media(max-width:800px),(max-height:400px){.brand small{display:none}.home{margin:0;font-size:14px}.home:after{margin-left:5px}.brand{gap:7px}.brand>svg{display:none}.controls{gap:4px}.brand b{font-size:16px;letter-spacing:.04em}}',
'@media(max-width:580px){#views button{padding:0 8px}.home{gap:3px}.home span{display:none}.home:after{margin-left:6px}.brand .home svg{width:20px;height:20px}.tips{white-space:nowrap}header{padding:0 9px}.brand b{font-size:15px}footer{font-size:14px}footer:before,footer:after{display:none}}',
'@media(max-width:360px){#views button{padding:0 5px}.controls{gap:1px}.brand b{font-size:14px}.home:after{display:none}.brand{gap:5px}header{padding:0 5px}}'
].join('\n');
for(const [slug,name,mid] of books){
 const dir=dist+'/'+slug, count=fs.readdirSync(dir).filter(f=>/^f\d+\.avif$/.test(f)).length;
 const html=fs.readFileSync('outputs/'+name+'_高清互动版.html','utf8');
 const field=html.split('id="field">')[1].split('</script>')[0];
 let header=html.split('<script type="application/json" id="previews">')[0];
 header=header.slice(0,header.indexOf('<img id="source"'))+'<img id="source" alt="'+name+'原图" width="2796" height="1290" draggable="false" src="cover.webp">'+header.slice(header.indexOf('<div id="status"'));
 header=header.replace('<head>','<head><base href="/'+slug+'/">'+icon+'<link rel="preload" as="image" href="p'+mid+'.webp">')
 .replace('</style>',pageStyles+'</style>')
 .replace('<div class="brand">','<div class="brand"><a class="home" href="/#/'+slug+'/" title="返回合集" aria-label="返回合集"><svg viewBox="0 0 24 24"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg><span>合集</span></a>');
 let s=fs.readFileSync('work/'+slug+'-inspect.js','utf8');
 function patch(from,to,insert){let a=s.indexOf(from),b=s.indexOf(to,a+1);assert(a!==-1&&b>a);s=s.slice(0,a)+insert+'\n'+s.slice(b)}
 patch('const smallFrames','const bits=',"const frames=Array.from({length:"+count+"},(_,n)=>'f'+n+'.avif');");
 patch('function load(i){','function setup(){',[
 'const failed=new Set();',
 'function load(i){',
 ' if(imgs[i]){retain(i);return Promise.resolve(imgs[i])}if(waiting[i])return waiting[i];',
 ' return waiting[i]=(async()=>{try{const a=new Image();a.src=frames[i];await a.decode();imgs[i]=a;retain(i);dirty=true;return a}',
 ' catch{failed.add(i);return low[i]}finally{waiting[i]=null}})()}'
 ].join('\n'));
 const start=s.indexOf('function requestDetail('),end=s.indexOf('\n}',start)+2;
 assert(start!==-1 && end>start);
 s=s.slice(0,start)+[
 'function requestDetail(i,j){',
 ' if(Math.abs(tx-x)>.012)return;',
 ' for(const n of new Set([i,j])){if(imgs[n])retain(n);else if(!waiting[n]&&!failed.has(n)&&active<2){active++;load(n).finally(()=>{active--;dirty=true})}}',
 '}'].join('\n')+s.slice(end);
 s=s.replace('let nearest=26;','let nearest=-1;').replace('&&Math.abs(v-l)<Math.abs(v-nearest)','&&(nearest<0||Math.abs(v-l)<Math.abs(v-nearest))')
 .replace('function showOriginal(on){', "function showOriginal(on){\n if(on&&!$('source').dataset.hd){const original=$('source');original.dataset.hd='1';const fullImage=new Image();fullImage.onload=()=>{original.src=fullImage.src};fullImage.onerror=()=>{delete original.dataset.hd};fullImage.src='original.png'}");
 s=s.slice(0,s.indexOf('async function init(){'))+[
 'async function preview(i){const a=new Image();a.src="p"+i+".webp";await a.decode();low[i]=a;dirty=true}',
 'async function init(){const mid='+mid+';try{await preview(mid)}catch{if(!await load(mid))throw Error("load failed");low[mid]=imgs[mid]}',
 " resize();draw(performance.now());$('status').hidden=true;",
 ' const seedViews=[0,frames.length-1,Math.floor(frames.length*.25),Math.floor(frames.length*.75)];',
 ' const queue=frames.map((_,i)=>i).filter(i=>i!==mid&&!seedViews.includes(i));',
 ' async function job(){while(queue.length||seedViews.length){queue.sort((a,b)=>Math.abs(a-focusIndex)-Math.abs(b-focusIndex));let n=seedViews.length?seedViews.shift():queue.shift();try{await preview(n)}catch{}}}',
 ' await Promise.all([job(),job(),job(),job()])}',
 "init().catch(()=>{$('status').hidden=false;$('status').textContent='暂时无法载入，请刷新页面重试。'})"
 ].join('\n');
 new Function(s);
 const output=header+'<script type="text/plain" id="field">'+field+'</script>\n<script>\n'+s+'\n</script></body></html>';
 for(const test of ['返回合集','id="interact"','id="original"','id="status"','id="source"','touch-action:none','pointerdown','function setup','requestDetail(i,j)','let nearest=-1'])assert(output.includes(test),slug+': '+test);
 assert(!/\/Users\/|file:\/\/|\.mov\b|base64,|smallFrames|本机|离线/.test(output));
 for(let i=0;i<count;i++)for(let part of ['p'+i+'.webp','f'+i+'.avif'])assert(fs.statSync(dir+'/'+part).size>1000);
 console.log(slug,mid,count,Buffer.from(field,'base64').length,output.length);
 fs.writeFileSync(dir+'/index.html',output)
}
