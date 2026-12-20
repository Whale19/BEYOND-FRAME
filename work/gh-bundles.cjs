const fs=require('node:fs'),assert=require('node:assert'),crypto=require('node:crypto');
const base='github/spatial-posters', out='docs',books=require('./books.json');
const code=[
'const groups=new Map();',
'async function readView(key){',
' const [url,from,to]=viewMap[key];',
' if(!groups.has(url)){const req=fetch(url).then(res=>{if(!res.ok)throw Error("view data");return res.arrayBuffer()}).catch(e=>{groups.delete(url);throw e});groups.set(url,req)}',
' const buffer=await groups.get(url);',
' if(buffer.byteLength<to)throw Error("incomplete view");',
' const image=new Image(),link=URL.createObjectURL(new Blob([new Uint8Array(buffer,from,to-from)],{type:key[0]==="p"?"image/webp":"image/avif"}));',
' try{image.src=link;await image.decode();return image}finally{URL.revokeObjectURL(link)}',
'}'].join('\n');
fs.mkdirSync(out,{recursive:true});
for(const f of ['index.html','mark.svg','qr.png'])fs.copyFileSync(base+'/'+f,out+'/'+f);
for(const [slug,name,mid] of books){
 const src=base+'/'+slug+'/',dest=out+'/'+slug+'/';fs.mkdirSync(dest,{recursive:true});
 for(const f of ['original.png','thumb.webp','cover.webp','p'+mid+'.webp'])fs.copyFileSync(src+f,dest+f);
 let html=fs.readFileSync(src+'index.html','utf8');
 const n=Number(html.match(/const frames=Array.from\(\{length:(\d+)/)[1]), ids=Array.from({length:n},(_,i)=>i),map={};
 function pack(indices,group,kind){
   const parts=[],file=kind+group+'.bin', ext=kind==='p'?'.webp':'.avif';let p=0;
   for(const i of indices){const buf=fs.readFileSync(src+kind+i+ext);assert(!map[kind+i]);map[kind+i]=[file,p,p+buf.length];p+=buf.length;parts.push(buf)}
   fs.writeFileSync(dest+file,Buffer.concat(parts));
 }
 const indices=ids.filter(i=>i!==mid);
 const queue=[0,n-1,Math.floor(n*.25),Math.floor(n*.75)];
 for(let i=1;i<12;i++)queue.push(Math.round(i*(n-1)/12));
 const first=[...new Set(queue)].filter(i=>i!==mid);
 const rest=indices.filter(i=>!first.includes(i)).sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid));
 const previews=[first];while(rest.length)previews.push(rest.splice(0,12));
 previews.forEach((list,i)=>pack(list,i,'p'));
 const groupSize=6;
 for(let i=0;i<n;i+=groupSize)pack(ids.slice(i,i+groupSize),i/groupSize,'f');
 assert.equal(Object.keys(map).length,2*n-1);
 for(const [key,[file,b,e]] of Object.entries(map))assert(fs.readFileSync(dest+file).subarray(b,e).equals(fs.readFileSync(src+key+(key[0]==='p'?'.webp':'.avif'))));
 const a=html.indexOf('const frames=Array.from'),b=html.indexOf('const bits=',a);assert(a>0&&b>a);
 html=html.slice(0,a)+'const frames=Array.from({length:'+n+'},(_,i)=>"f"+i),viewMap='+JSON.stringify(map)+';\n'+code+'\n'+html.slice(b);
 const frameStr='const a=new Image();a.src=frames[i];await a.decode();';
 assert(html.includes(frameStr));html=html.replace(frameStr,"const a=await readView(frames[i]);");
 const start=html.indexOf('async function preview(i)'),end=html.indexOf('init().catch',start);
 assert(start>0&&end>start);
 html=html.slice(0,start)+[
 'async function init(){const mid='+mid+';try{const a=new Image();a.src="p"+mid+".webp";await a.decode();low[mid]=a}catch{if(!await load(mid))throw Error("load failed");low[mid]=imgs[mid]}',
 ' resize();draw(performance.now());$("status").hidden=true;',
 ' const batches='+JSON.stringify(previews)+';',
 ' async function getBatch(indices){await Promise.all(indices.map(async i=>{try{low[i]=await readView("p"+i);dirty=true}catch{}}))}',
 ' await getBatch(batches.shift());',
 ' async function job(){while(batches.length){const score=g=>Math.min(...g.map(i=>Math.abs(i-focusIndex)));batches.sort((a,b)=>score(a)-score(b));await getBatch(batches.shift())}}',
 ' await Promise.all([job(),job()]);',
 '}\n'].join('\n')+html.slice(end);
 new Function(html.split('<script>')[1].split('</script>')[0]);
 fs.writeFileSync(dest+'index.html',html);
 console.log(name,n,previews.length,Object.keys(map).length)
}
const files=fs.readdirSync(out,{recursive:true}).filter(f=>fs.statSync(out+'/'+f).isFile());
let list=files.map(f=>{let b=fs.readFileSync(out+'/'+f);return {path:f,bytes:b.length,sha:crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')}});
console.log('total assets',list.length,'total bytes',list.reduce((n,f)=>n+f.bytes,0));
fs.writeFileSync('work/gh-compact.json',JSON.stringify(list.sort((a,b)=>b.bytes-a.bytes)))
