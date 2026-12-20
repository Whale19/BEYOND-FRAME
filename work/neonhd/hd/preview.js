const sharp=require('sharp');
(async()=>{let i=0;async function work(){while(i<54){const n=i++;await sharp('hd/enhanced'+n+'.webp').resize(1678,774,{fit:'fill'}).webp({quality:88,smartSubsample:true,effort:3}).toFile('hd/prev'+n+'.webp')}}await Promise.all([work(),work(),work()])})()
