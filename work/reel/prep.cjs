const fs=require('fs'),sharp=require('sharp');
const books=require('../books.json'),dest='work/reel';
sharp.concurrency(3);sharp.cache(false);
(async()=>{
let grid=[];
for(const [i,[slug,title,mid]] of books.entries()){
 const dir=dest+'/'+slug;fs.mkdirSync(dir,{recursive:true});
 const html=fs.readFileSync('outputs/'+title+'_高清互动版.html','utf8');
 const frames=JSON.parse(html.split('id="pictures">')[1].split('</script>')[0]);
 const field=Buffer.from(html.split('id="field">')[1].split('</script>')[0],'base64');
 fs.writeFileSync(dir+'/field.bin',field);
 const src=[fs.readFileSync('docs/'+slug+'/original.png'),...frames.map(x=>Buffer.from(x,'base64'))];
 console.log(slug,frames.length,src[1].length,(await sharp(src[1]).metadata()).width,field.length);
 for(let [j,id] of [0,1,mid+1,frames.length].entries())grid.push({input:await sharp(src[id]).resize(416,192).png().toBuffer(),top:i*194,left:j*418});
 const jobs=[...src.keys()];async function job(){while(jobs.length){let j=jobs.shift();const f=await sharp(src[j]).removeAlpha().resize(2440,1126,{fit:'fill'}).raw().toBuffer();if(f.length!==2440*1126*3)throw Error('size');fs.writeFileSync(dir+'/'+(j-1)+'.rgb',f)}}
 await Promise.all([job(),job(),job()]);
}
await sharp({create:{width:1670,height:968,channels:3,background:'#141822'}}).composite(grid).jpeg({quality:93}).toFile(dest+'/ref.jpg');
})();
