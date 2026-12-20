const {chromium}=require('playwright');
(async()=>{
let b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking']});
let p=await b.newPage();
console.log(await p.evaluate(()=>!!document.createElement('canvas').getContext("webgl")));
await b.close()})()
