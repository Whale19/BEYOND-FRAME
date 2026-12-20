const fs=require('fs'),assert=require('node:assert'),sharp=require('sharp');
const books=require('./books.json');
(async()=>{
const source='docs/';
let count=0;
for(const [slug,title,mid] of books){
 const dir=source+slug+'/';
 const html=fs.readFileSync(dir+'index.html','utf8'),script=html.split('<script>')[1];
 const raw=script.slice(script.indexOf('const frames='),script.indexOf('const bits='));
 let requests=new Set();
 const fetchLocal=async (url)=>{
   assert(!requests.has(url));requests.add(url);const body=fs.readFileSync(dir+url);return {ok:true,arrayBuffer:()=>body.buffer.slice(body.byteOffset,body.byteOffset+body.byteLength)}
 };
 class Picture{
   async decode(){
     const res=await fetch(this.src);
     const data=Buffer.from(await res.arrayBuffer());this.view=data;
     const meta=await sharp(data).metadata();assert([1024,2796].includes(meta.width));assert(meta.height>400)
   }
 }
 const test=new Function('Image','fetch',raw+';return {readView,frames,viewMap}') (Picture,fetchLocal);
 for(const key of Object.keys(test.viewMap)){
 const img=await test.readView(key);
 assert(img.view.equals(fs.readFileSync('sites/spatial-posters/dist/'+slug+'/'+key+(key[0]==='f'?'.avif':'.webp'))));
 count++;
 }
 assert(fs.readFileSync(dir+'p'+mid+'.webp').equals(fs.readFileSync('sites/spatial-posters/dist/'+slug+'/p'+mid+'.webp')));count++;
 assert.equal(requests.size,fs.readdirSync(dir).filter(f=>f.endsWith('.bin')).length);
 for(let f of ['original.png','thumb.webp','cover.webp'])assert(fs.readFileSync(dir+f).equals(fs.readFileSync('sites/spatial-posters/dist/'+slug+'/'+f)));
 console.log(title,'passed',test.frames.length,requests.size);
}
assert.equal(count,508);console.log('Validated',count,'images');
})().catch(e=>{console.error(e);process.exitCode=1})
