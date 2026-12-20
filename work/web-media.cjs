const fs=require("node:fs"), sharp=require("sharp"), assert=require("assert");
sharp.concurrency(2);
const books=[['ice','冰雪星幕',24],['orbit','星轨幻影',19],['ink','水墨清音',26],['gold','金伞流光',26],['neon','霓光之城',29]];
const dist='sites/spatial-posters/dist';
fs.writeFileSync('work/books.json',JSON.stringify(books));
(async()=>{
for(const [slug,title,center] of books){
const dir=dist+'/'+slug;
fs.mkdirSync(dir,{recursive:true});
const html=fs.readFileSync('outputs/'+title+'_高清互动版.html','utf8');
const frames=JSON.parse(html.split('id="pictures">')[1].split('</script>')[0]);
const orig=Buffer.from(html.split('base64,')[1].split('"')[0],'base64');
let meta=await sharp(orig).metadata();console.log(slug,frames.length,meta.width,meta.height,!!meta.exif);
await sharp(orig).png({compressionLevel:7}).toFile(dir+'/original.png');
await sharp(orig).resize(1600).webp({quality:88}).toFile(dir+'/cover.webp');
await sharp(orig).resize(430).webp({quality:83}).toFile(dir+'/thumb.webp');
let next=0;
async function worker(){
while(next<frames.length){
let i=next++,frame=Buffer.from(frames[i],'base64');
await sharp(frame).resize(1024).webp({quality:76,effort:3}).toFile(dir+'/p'+i+'.webp');
await sharp(frame).avif({quality:i===center?62:50,effort:3,chromaSubsampling:'4:2:0'}).toFile(dir+'/f'+i+'.avif');
}}
await Promise.all([worker(),worker(),worker(),worker()])}
})();
