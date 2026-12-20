const sharp=require('sharp'),fs=require('fs');
(async()=>{
let list=process.argv.slice(2),w=768,h=432,all=[];
for(let [k,num] of list.entries()){
 let b=await sharp(fs.readFileSync('sample'+num+'.rgb'),{raw:{width:1920,height:1080,channels:3}}).resize(w).png().toBuffer();
 all.push({input:b,left:(k%2)*w,top:Math.floor(k/2)*h});
}
await sharp({create:{width:w*2,height:Math.ceil(list.length/2)*h,channels:3,background:'#123'}}).composite(all).jpeg({quality:93}).toFile('proof.jpg')
})();
