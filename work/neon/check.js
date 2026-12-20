const fs=require('fs'),sharp=require('sharp')
for(const name of ['hero','ring','disk','stag','flock']){
let a=fs.readFileSync(name+'.raw'),p=fs.readFileSync('poster.raw')
for(let i=0;i<a.length;i++)p[4*i+3]=a[i]
sharp(p,{raw:{width:2796,height:1290,channels:4}}).flatten({background:'#183339'}).resize(1398).png().toFile(name+'.png')
}
