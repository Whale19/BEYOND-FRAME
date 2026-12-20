const sharp = require('sharp');
const src='sources/IMG_0018.PNG';
const bg=process.cwd()+'/work/assets/reconstructed_background.png';
const out=process.cwd()+'/outputs';
const W=2796,H=1290;
const svgMask=(inner)=>Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="black" fill-opacity="0"/>${inner}</svg>`);
const personPath=`M 1390 210 C 1470 165 1590 165 1660 230 C 1715 282 1700 360 1668 400 C 1745 420 1805 450 1850 420 L 1910 245 L 2002 180 L 2044 238 L 1928 332 L 1860 560 C 1820 650 1800 790 1845 930 L 1905 1288 L 1150 1288 C 1202 1130 1190 990 1155 875 C 1120 820 1050 810 975 840 L 855 866 L 815 805 L 930 740 L 1070 670 C 1135 640 1190 570 1245 510 L 1130 482 L 995 448 L 900 395 L 930 340 L 1050 390 L 1190 410 L 1295 360 C 1330 300 1334 240 1390 210 Z`;
const frontShapes=`<path d="M0 540 L250 520 L705 610 L1000 870 L850 1120 L350 1290 L0 1290Z" fill="white"/><path d="M0 1000 L480 840 L830 1280 L0 1290Z" fill="white"/><path d="M2250 0 L2796 0 L2796 750 L2520 730 L2400 520Z" fill="white"/><path d="M2180 860 L2796 940 L2796 1290 L2050 1290Z" fill="white"/>`;
const border=(w,h,label,color)=>Buffer.from(`<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="${w-6}" height="${h-6}" fill="none" stroke="${color}" stroke-width="6"/><text x="28" y="55" fill="${color}" font-family="Arial Unicode MS, PingFang SC, sans-serif" font-weight="700" font-size="32">${label}</text></svg>`);
(async()=>{
  const person=await sharp(src).ensureAlpha().composite([{input:svgMask(`<path d="${personPath}" fill="white"/>`),blend:'dest-in'}]).png().toBuffer();
  const front=await sharp(src).ensureAlpha().composite([{input:svgMask(frontShapes),blend:'dest-in'}]).png().toBuffer();
  await sharp(bg).png().toFile(out+'/背景层_补画完成.png');
  await sharp(person).png().toFile(out+'/人物层_原图像素.png');
  await sharp(front).png().toFile(out+'/前景层_原图像素.png');
  const b=await sharp(bg).resize(1500,692).png().toBuffer();
  const p=await sharp(person).resize(1040,480,{fit:'contain'}).png().toBuffer();
  const f=await sharp(front).resize(1300,600,{fit:'contain'}).png().toBuffer();
  const canvas=sharp({create:{width:3200,height:1600,channels:4,background:'#071426'}});
  await canvas.composite([
    {input:b,left:120,top:300},{input:border(1500,692,'BACKGROUND  背景补画层','#38bdf8'),left:120,top:300},
    {input:p,left:1100,top:500},{input:border(1040,480,'CHARACTER  原图像素层','#d8b4fe'),left:1100,top:500},
    {input:f,left:1780,top:720},{input:border(1300,600,'FOREGROUND  前景原图层','#67e8f9'),left:1780,top:720}
  ]).png().toFile(out+'/三层深度估计示意图_原图人物与补画背景.png');
})();
