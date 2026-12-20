const fs=require('fs'),sharp=require('sharp'),assert=require('assert');
(async()=>{
for(const [i,[slug,name]] of require('./books.json').entries()){
 const orig=fs.readFileSync('sources/IMG_00'+[18,20,14,12,22][i]+'.PNG');
 const chunks=[orig.subarray(0,8)],result='sites/spatial-posters/dist/'+slug+'/original.png';
 for(let p=8;p<orig.length;){
 const l=orig.readUInt32BE(p)+12,t=orig.toString('ascii',p+4,p+8);
 if(['IHDR','PLTE','tRNS','sRGB','iCCP','gAMA','cHRM','IDAT','IEND'].includes(t))chunks.push(orig.subarray(p,p+l));
 p+=l
 }
 const image=Buffer.concat(chunks);
 assert((await sharp(image).ensureAlpha().raw().toBuffer()).equals(await sharp(orig).ensureAlpha().raw().toBuffer()));
 console.log(slug, image.length, (await sharp(result).ensureAlpha().raw().toBuffer()).equals(await sharp(image).ensureAlpha().raw().toBuffer()));
 fs.writeFileSync(result,image)
}
})();
