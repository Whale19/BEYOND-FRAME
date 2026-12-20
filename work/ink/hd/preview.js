const sharp=require('sharp');
(async()=>{for(let i=133;i<187;i+=3)await Promise.all([0,1,2].map(k=>sharp('hd/enhanced'+(i+k)+'.webp').resize(1680,775,{fit:'fill'}).webp({quality:87,effort:3}).toFile('hd/prev'+(i+k)+'.webp')))})()
