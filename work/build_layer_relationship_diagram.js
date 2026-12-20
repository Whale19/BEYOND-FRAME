const sharp=require('sharp');
const root=process.cwd();
const bg='sources/IMG_0026.JPG';
const person='sources/IMG_0025.PNG';
const front=root+'/outputs/前景层_原图像素.png';
const out=root+'/outputs/三层关系示意图_新背景人物前景.png';
const W=3200,H=1800;
const overlay=Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
<g fill="none" stroke-width="6"><rect x="110" y="250" width="1660" height="930" stroke="#38bdf8" opacity=".88"/><rect x="1010" y="480" width="1320" height="760" stroke="#d8b4fe" opacity=".9"/><rect x="1900" y="710" width="1160" height="650" stroke="#67e8f9" opacity=".92"/></g>
<g fill="none" stroke="#7dd3fc" stroke-width="4" stroke-dasharray="18 14" opacity=".52"><line x1="110" y1="250" x2="1010" y2="480"/><line x1="1770" y1="250" x2="2330" y2="480"/><line x1="2330" y1="480" x2="3060" y2="710"/></g>
<g font-family="Arial Unicode MS, PingFang SC, sans-serif" font-weight="700" letter-spacing="2"><text x="145" y="218" font-size="46" fill="#7dd3fc">BACKGROUND  背景层</text><text x="1045" y="447" font-size="46" fill="#e9d5ff">CHARACTER  人物层</text><text x="1935" y="677" font-size="46" fill="#a5f3fc">FOREGROUND  前景层</text></g>
<text x="120" y="1620" font-family="Arial Unicode MS, PingFang SC, sans-serif" font-size="34" fill="#93a9c4">Depth order: background → character → foreground</text>
</svg>`);
(async()=>{
 const b=await sharp(bg).resize(1660,930,{fit:'cover'}).modulate({brightness:.78,saturation:.92}).png().toBuffer();
 const p=await sharp(person).resize(1320,703,{fit:'contain'}).png().toBuffer();
 const f=await sharp(front).resize(1160,535,{fit:'contain'}).png().toBuffer();
 await sharp({create:{width:W,height:H,channels:4,background:'#071426'}}).composite([
   {input:b,left:110,top:250},
   {input:p,left:1010,top:515},
   {input:f,left:1900,top:785},
   {input:overlay,left:0,top:0}
 ]).png().toFile(out);
})();
