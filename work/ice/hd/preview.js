const sharp=require('sharp');
(async()=>{let i=0;async function work(){while(i<49){const n=i++;await sharp('hd/enhanced'+n+'.webp').resize(1536,709,{fit:'fill'}).webp({quality:85,smartSubsample:true,effort:3}).toFile('hd/prev'+n+'.webp')}}await Promise.all([work(),work(),work()])})()
