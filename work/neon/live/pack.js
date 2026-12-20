const fs=require('fs'),sharp=require('sharp');
const w=2796,h=1290,size=w*h*4;
const rects=[[0,0,w,h],[520,0,1960,h],[0,152,1390,850],[1540,208,590,1082],[476,0,1592,h],[310,0,2190,934]];
(async()=>{
const a=fs.readFileSync(0);if(a.length!==size*6)throw Error('Wrong byte count');
let imgs=[];
for(const [i,[left,top,width,height]] of rects.entries()){
const img=await sharp(a.subarray(size*i,size*(i+1)),{raw:{width:w,height:h,channels:4}}).extract({left,top,width,height}).webp({quality:i===4?97:94,alphaQuality:99,smartSubsample:true,effort:5}).toBuffer();
console.log(i,img.length); imgs.push([left,top,width,height,'data:image/webp;base64,'+img.toString('base64')]);
}
fs.writeFileSync('live/atlas.json',JSON.stringify(imgs))
})()
