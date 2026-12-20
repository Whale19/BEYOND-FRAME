const fs = require('node:fs'),path=require('node:path'),assert=require('node:assert');
const src='sites/spatial-posters/dist', out='github/spatial-posters', books=require('./books.json');
const files=fs.readdirSync(src,{recursive:true}).filter(x=>fs.statSync(path.join(src,x)).isFile()&&!x.startsWith('.')&&!x.includes('/.')&&x!=='qr.png');
let total=0;
for (const f of files){
  assert(/^(index\.html|mark\.svg|(ice|orbit|ink|gold|neon)\/(index\.html|original\.png|p\d+\.webp|f\d+\.avif|thumb\.webp|cover\.webp))$/.test(f),f)
  const dest=path.join(out,f); fs.mkdirSync(path.dirname(dest),{recursive:true});
  if (!f.endsWith('.html')) fs.copyFileSync(path.join(src,f),dest);
  else {
    let html=fs.readFileSync(path.join(src,f),'utf8');
    if (f==='index.html') {
      html=html.replace(/(href|src)="\//g,'$1="./').replace(/"(file|src|thumb)":"\//g,'"$1":"./').replace('d.file===location.hash.slice(1)',"d.file==='.'+location.hash.slice(1)");
      const data=JSON.parse(html.split('const data=')[1].split(', el=id')[0]);assert.equal(data.length,5);
      for(const [k,item] of data.entries()){
        assert.strictEqual(item.file,'./'+books[k][0]+'/');
        for(const c of [item.file+'index.html',item.src,item.thumb]) assert(files.includes(c.slice(2)));
        assert.strictEqual(new URL(item.file,'https://example.org/spatial-posters/').pathname,'/spatial-posters/'+books[k][0]+'/')
      }
    }else{
      html=html.replace(/<base href="\/\w+\/">/,'').replace('href="/mark.svg"','href="../mark.svg"').replace('href="/#/','href="../#/');
      assert(html.includes('href="../#/'+f.split('/')[0]+'/"'));
      assert(html.includes("fullImage.src='original.png'"));
      assert.strictEqual(new URL(html.match(/href="(\.\.\/#\/[^"]+)"/)[1],'https://example.org/spatial-posters/'+f).pathname,'/spatial-posters/');
    }
    assert(!/(href|src)="\/|<base|\/Users\/|chatgpt|openai|\.mov\b|file:\/\//i.test(html));
    new Function(html.split('<script>')[1].split('</script>')[0]);
    fs.writeFileSync(dest,html);
  }
  total+=fs.statSync(dest).size;
}
fs.copyFileSync('work/qr.png',out+'/qr.png');
fs.writeFileSync(out+'/.nojekyll','');
console.log(files.length,total)
