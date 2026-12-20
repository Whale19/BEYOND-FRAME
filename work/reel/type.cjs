const {GlobalFonts,createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs');
GlobalFonts.registerFromPath('/System/Library/AssetsV2/com_apple_MobileAsset_Font8/86ba2c91f017a3749571a82f2c6d890ac7ffb2fb.asset/AssetData/PingFang.ttc','PingFang SC');
const W=1920,H=1080;
const sans='"PingFang SC","Hiragino Sans GB"',en='"Avenir Next"',ser='"Songti SC"';
let C,c;const reset=(w=W,h=H)=>{C=createCanvas(w,h);c=C.getContext('2d');c.imageSmoothingQuality='high'};
const write=(name)=>{let d=c.getImageData(0,0,C.width,C.height);fs.writeFileSync(name+'.rgba',Buffer.from(d.data.buffer))};
const ink='#f9fcff',pale='#c6d3e7',blue='#90ddff';
const accents=['#90dcff','#ffdb8c','#8ae0d0','#ffc584','#ffb2eb'];
function label(txt,x,y,sz,col,track=0,bold=0,font=sans,align='left'){
 c.save();c.font=(font===en?'bold ':'')+sz+'px '+font;c.textBaseline='middle';c.fillStyle=c.strokeStyle=col;c.lineWidth=bold;c.lineJoin='round';
 const chars=Array.from(txt);const widths=chars.map(ch=>c.measureText(ch).width);
 const total=widths.reduce((p,n)=>p+n,0)+(chars.length-1)*track;
 if(align==='center')x-=total/2;if(align==='right')x-=total;
 for(let i=0;i<chars.length;i++){
 const ch=chars[i]; if(bold)c.strokeText(ch,x,y);c.fillText(ch,x,y);x+=widths[i]+track;
 }
 c.restore();return total;
}
function path(p,color,width=2,fill=false){
 c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
 if(fill){c.fillStyle=color;c.fill()}else{c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke()}}
function line(x,y,w,col,sz=1){path([[x,y],[x+w,y]],col,sz)}
function layers(x,y,k,col){
 c.save();c.translate(x,y);c.scale(k,k);
 path([[0,-22],[29,-9],[0,4],[-29,-9],[0,-22]],col,2.3);path([[0,-22],[29,-9],[0,4],[-29,-9],[0,-22]],col+'3a',0,true);
 for(let j of [3,14])path([[-29,j],[0,j+13],[29,j]],col,2.5);c.restore()
}
function ray(x,y,w,col){path([[x,y-w],[x+w*.19,y-w*.21],[x+w*.83,y],[x+w*.19,y+w*.21],[x,y+w],[x-w*.19,y+w*.21],[x-w*.83,y],[x-w*.19,y-w*.21],[x,y-w]],col,0,true)}
function icon(x,y,k,col,mode){
 c.save();c.translate(x,y);c.scale(k,k);c.lineWidth=2.4;c.strokeStyle=col;
 if(mode===0){c.beginPath();c.roundRect(-17,-13,34,26,3);c.stroke();c.beginPath();c.arc(-7,-5.5,2.6,0,Math.PI*2);c.stroke();path([[-16,8],[-6,0],[0,5],[8,-4],[16,4]],col,2)}
 else{path([[-12,-16],[-4,15],[2,3],[15,-2],[-12,-16]],col,2.6);path([[2,3],[13,15]],col,2.6)}
 c.restore()
}
(async()=>{
reset();line(714,625,74,'#bde6fdad',1.4);line(1132,625,74,'#bde6fdad',1.4);
label('SPATIAL POSTERS',960,628,23,'#b3e6ff',6,0,en,'center');
label('基于 AI 深度估计的游戏角色海报',960,711,45,'#e7f5ff',3.3,.7,sans,'center');
console.log('title width',label('2.5D 空间重建与交互式动态呈现',960,829,86,ink,3.5,3.7,sans,'center'));
label('北京电影学院',745,977,31,'#d1dcf0',3,0,sans,'right');ray(790,976,5.2,blue);
label('影视技术课程作品',964,977,31,'#d1dcf0',3,0,sans,'center');ray(1139,976,5.2,blue);label('胡晨宇',1185,977,31,'#d1dcf0',4,0);
write('title');
const books=require('../books.json');
const content=['对比近处冰晶和远处穹顶的移动幅度','看左下角的卡牌怎样掠过城市天际线','看发丝和飘带怎样掠过远山','留意衣袖与伞面之间的相对位移','对比伸向镜头的手和远处楼群的位移'];
for(let k=0;k<5;k++){
 const a=accents[k],book=books[k];reset(1920,194);
 label('0'+(k+1),68,50,33,a,.6,0,en);
 label('/ 05',124,51,24,'#a5aec2',1,0,en);path([[214,33],[214,64]],'#617084',1.3);
 label(book[1],252,48,44,ink,5,1.1,ser);
 layers(85,145,.48,a);label(content[k],124,145,29,'#dce5f3',1,.35);
 label('水平视角',1190,145,23,'#ced7e9',2);
 for(let j=0;j<=40;j++){
 const x=1332+j*12.8,h=j===20?13:j%5===0?9:4;
 path([[x,145-h],[x,145+h]],j%5===0?'#95a3b9':'#45556c',j%5===0?1.7:1.3)
 }
 write('bar'+k);
 for(let j=0;j<2;j++){
 reset(350,96);icon(j?81:115,48,.91,j?a:'#d0d8e7',j);
 label(j?'互动视角演示':'静态原图',282,48,27,j?a:'#e6edf9',1.6,.6,sans,'right');
 write('mode'+k+'-'+j)
 }
}
reset();const qr=await loadImage('../../outputs/互动海报_GitHub_二维码.png');
const X=1412;
label('INTERACTIVE GALLERY',X,113,22,blue,5.7,0,en,'center');
label('扫码体验互动海报',X,209,61,ink,3,2.2,sans,'center');
c.imageSmoothingEnabled=false;c.drawImage(qr,X-235,291,470,470);
label('滑动屏幕或移动鼠标，切换视角',X,838,31,'#f1f7ff',1.3,.4,sans,'center');
label('双指或滚轮缩放，点击「原图」对照',X,894,27,pale,1,0,sans,'center');
label('whale19.github.io/BEYOND-FRAME/',X,994,24,'#98c5e1',.3,0,en,'center');
write('end');
})()
