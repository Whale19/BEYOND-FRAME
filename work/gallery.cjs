const fs=require('node:fs'),sharp=require('sharp'),assert=require('node:assert');
const items=[['冰雪星幕','18','#92dfff'],['星轨幻影','20','#ffd892'],['水墨清音','14','#93f1dc'],['金伞流光','12','#ffc981'],['霓光之城','22','#ffb8ee']];
(async()=>{
const data=await Promise.all(items.map(async([name,id,color],i)=>{
 const file=name+'_高清互动版.html';
 assert(fs.statSync('outputs/'+file).size>1024*1024);
 const src='sources/IMG_00'+id+'.PNG';
 const image=await sharp(src).resize({width:1720}).webp({quality:90}).toBuffer();
 return {name,file,color,src:'data:image/webp;base64,'+image.toString('base64')};
}));
const contents=fs.readFileSync('work/gallery-template.html','utf8').replace('/*POSTERS*/',JSON.stringify(data));
fs.writeFileSync('outputs/互动海报合集.html',contents);
console.log(contents.length);
})();
