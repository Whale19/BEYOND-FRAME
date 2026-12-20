const fs=require('fs');
let s=fs.readFileSync('type.cjs','utf8').replace('createCanvas,loadImage','createCanvas');
s=s.slice(0,s.indexOf("label('北京电影学院'"))+
"label('26级影视智能制作·264131003·胡晨宇',960,971,37,'#d7e5f9',2.2,.45,sans,'center');\n"+
s.slice(s.indexOf("write('title');"));
s=s.slice(0,s.indexOf('reset();const qr='))+
`reset();
const X=1400;
layers(X,243,1.48,blue);
label('INTERACTIVE GALLERY',X,350,23,blue,5.4,0,en,'center');
label('在线体验互动海报',X,463,72,ink,3.4,2.45,sans,'center');
const url='https://whale19.github.io/BEYOND-FRAME/';
const measure=label(url,X,578,37,'#aee6ff',.07,0,en,'center');
console.log('link width',measure);
if(measure>882) throw new Error('URL too wide');
line(X-170,667,340,'#839db987',1.5);
label('滑动屏幕或移动鼠标，切换视角',X,754,32,'#e7eff9',1.4,.4,sans,'center');
label('双指或滚轮缩放，点击「原图」对照',X,822,28,pale,1,0,sans,'center');
write('end');
})()
`;
fs.writeFileSync('type-final.cjs',s);
