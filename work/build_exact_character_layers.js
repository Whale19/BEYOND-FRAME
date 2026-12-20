const sharp = require('sharp');
const src = 'sources/IMG_0018.PNG';
const out = process.cwd() + '/outputs/三层深度估计示意图_人物原图不变.png';
const W=3200,H=1600;
const svg=(s)=>Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`);
const text=(x,y,fill,label)=>`<text x="${x}" y="${y}" fill="${fill}" font-family="Arial Unicode MS, PingFang SC, sans-serif" font-size="42" font-weight="700" letter-spacing="3">${label}</text>`;
(async()=>{
  const bg=await sharp(src).resize(1750,807).modulate({brightness:.52,saturation:.75}).blur(2).png().toBuffer();
  const person=await sharp(src).extract({left:830,top:130,width:1240,height:1160}).resize(950,888).png().toBuffer();
  const left=await sharp(src).extract({left:0,top:400,width:940,height:850}).resize(750,678).png().toBuffer();
  const right=await sharp(src).extract({left:1730,top:0,width:1066,height:1110}).resize(760,792).png().toBuffer();
  const frame=svg(`
    <rect width="3200" height="1600" fill="none"/>
    <g fill="none" stroke="#38bdf8" stroke-width="5" opacity=".75"><rect fill="none" x="130" y="150" width="1770" height="850"/><rect fill="none" x="930" y="270" width="1010" height="980"/><rect fill="none" x="1770" y="380" width="1160" height="850"/></g>
    <g stroke="#7dd3fc" stroke-width="3" stroke-dasharray="18 14" opacity=".45"><line x1="130" y1="150" x2="930" y2="270"/><line x1="1900" y1="150" x2="1940" y2="270"/><line x1="1940" y1="270" x2="2930" y2="380"/></g>
    ${text(170,120,'#8bdcff','BACKGROUND  远景')}${text(965,240,'#d8b4fe','CHARACTER  人物主体')}${text(1810,350,'#67e8f9','FOREGROUND  前景特效')}
  `);
  await sharp({create:{width:W,height:H,channels:4,background:'#071426'}})
    .composite([{input:bg,left:130,top:150},{input:person,left:960,top:300},{input:left,left:1860,top:480},{input:right,left:2110,top:400},{input:frame,left:0,top:0}])
    .png().toFile(out);
})();
