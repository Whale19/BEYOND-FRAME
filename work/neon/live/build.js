const fs=require('fs');
const page=fs.readFileSync('live/page.html','utf8').replace('__ATLAS__',()=>fs.readFileSync('live/atlas.json','utf8'));
new Function(page.split('<script>')[1].split('</script>')[0]);
fs.writeFileSync('../../outputs/霓光之城_鼠标互动版.html',page)
