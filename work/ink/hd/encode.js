const fs=require('fs'),sharp=require('sharp');
const width=2796,height=1290,bytes=width*height*3;
(async()=>{
let part=Buffer.allocUnsafe(bytes),offset=0,i=133,processing=[];
for await (const chunk of process.stdin){
 let pos=0;
 while(pos<chunk.length){
 let len=Math.min(chunk.length-pos,bytes-offset);
 chunk.copy(part,offset,pos,pos+len);pos+=len;offset+=len;
 if(offset===bytes){
 processing.push(sharp(part,{raw:{width,height,channels:3}}).webp({quality:94,smartSubsample:true,effort:4}).toFile('hd/enhanced'+i+'.webp'));
 if(processing.length>=4)await processing.shift();
 i++;part=Buffer.allocUnsafe(bytes);offset=0
 }
 }
}
await Promise.all(processing);if(i!==187)throw Error(i);console.log('54 frames done')
})();
