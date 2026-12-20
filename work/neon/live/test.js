const {chromium}=require('playwright'),assert=require('node:assert/strict'),url=require('url'),path=require('path'),sharp=require('sharp');
(async()=>{
let b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking']});
try{
let p=await b.newPage({viewport:{width:1240,height:760},reducedMotion:'reduce'});
const file=url.pathToFileURL(path.resolve('../../outputs/霓光之城_鼠标互动版.html')).href;
p.on('pageerror',e=>console.error('PAGE',e));p.on('console',m=>console.log(m.text().slice(0,200)));
await p.goto(file);await p.waitForSelector('#status',{state:'hidden',timeout:5000});
let rect=await p.locator('#stage').boundingBox();console.log('stage',rect,await p.evaluate(()=>[!!gl,gl?.getError()]));
const snap=async(name)=>{
 const shot=await p.screenshot({path:'live/'+name+'.jpg',type:'jpeg',quality:92,clip:rect});
 const {data,info}=await sharp(shot).raw().toBuffer({resolveWithObject:true});let dark=0;
 for(let i=0;i<data.length;i+=3)if(data[i]+data[i+1]+data[i+2]<12)dark++;
 console.log(name,await p.evaluate(()=>[x,y,z].map(num=>num.toFixed(3))),dark);assert(dark<8)
}
await p.screenshot({path:'live/main.jpg',quality:94});
for(let [u,v,name] of [[1,1,'lt'],[1238,569,'rb'],[1238,1,'rt'],[1,569,'lb']]){
 await p.mouse.move(rect.x+u,rect.y+v);await p.waitForFunction(()=>Math.abs(x)>0.98&&Math.abs(y)>0.98);await snap(name)
}
await p.mouse.move(690,307);await p.mouse.wheel(0,-630);await p.waitForFunction(()=>z>.99);await snap('zoom');
await p.mouse.dblclick(670,350);await p.waitForFunction(()=>z<.01&&Math.abs(x)<.01);await p.mouse.move(230,240);await p.waitForTimeout(500);await p.mouse.move(30,19);await p.waitForFunction(()=>Math.abs(x)<.01&&Math.abs(y)<.01);
await p.click('#tour');await p.waitForFunction(()=>automatic&&x>.25);await p.click('#tour');await p.waitForFunction(()=>!automatic);
await p.click('#full');await p.waitForSelector('main.wide');await p.keyboard.press('f');await p.waitForSelector('main.wide',{state:'detached'});
console.log('controls OK');
let m=await b.newPage({viewport:{width:850,height:393},isMobile:true,hasTouch:true});
await m.goto(file);await m.waitForSelector('#status',{state:'hidden'});await m.waitForTimeout(600);
await m.screenshot({path:'live/mobile.jpg'});let session=await m.context().newCDPSession(m);
let touch=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints});
await touch('touchStart',[{x:350,y:200}]);await touch('touchMove',[{x:600,y:240}]);await m.waitForFunction(()=>x>.28);
await touch('touchEnd',[]);await m.waitForFunction(()=>Math.abs(x)<.02);console.log('touch OK');
}finally{await b.close()}
})()
