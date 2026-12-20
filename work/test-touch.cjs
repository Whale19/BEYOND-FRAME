const fs=require("fs"),assert=require("node:assert");
for(const [slug] of require('./books.json')){
 const script=fs.readFileSync('sites/spatial-posters/dist/'+slug+'/index.html','utf8').split('<script>')[1];
 const listeners={}, stage={addEventListener:(name,handler)=>listeners[name]=handler,setPointerCapture(){},clientWidth:400,getBoundingClientRect(){return {left:0,top:0,width:400,height:185}}}
 const fn=new Function('stage','reset','wake','center','const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b));let tx=0,ty=0,tz=0,showingOriginal=false,freeze=-1;'+script.slice(script.indexOf('const pointers='),script.indexOf("window.addEventListener('blur'"))+';return ()=>[tx,ty,tz,pointers.size]');
 let centered=false;
 const state=fn(stage,()=>{},()=>{},()=>{centered=true});
 const send=(type,id,x,y)=>listeners['pointer'+type]({pointerId:id,clientX:x,clientY:y,pointerType:'touch',isPrimary:id===1});
 send('down',1,30,60);assert(state()[0]<-.8);send('move',1,360,160);assert(state()[0]>.7&&state()[1]>.5);
 send('down',2,250,160);send('move',2,100,160);assert(state()[2]>.8);
 send('up',1,360,160);send('cancel',2,100,160);assert(state()[3]===0&&centered);
 console.log(slug,'drag, pinch, cancel, center passed')
}
