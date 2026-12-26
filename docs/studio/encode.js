import {Muxer,ArrayBufferTarget} from './mp4-muxer.js'
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
export async function encode(seconds,at,paint,audio,signal){
 const fps=30,width=1920,height=886,n=Math.ceil(seconds*fps)
 const video={codec:'avc1.420028',width,height,bitrate:12000000,framerate:fps,avc:{format:'avc'}}
 if(!window.VideoEncoder||!(await VideoEncoder.isConfigSupported(video)).supported)throw Error('实时导出')
 const ac={codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,bitrate:128000}
 if(audio){
  if(!window.AudioEncoder)throw Error('实时导出')
  if(!(await AudioEncoder.isConfigSupported(ac)).supported)ac.codec='opus'
  if(!(await AudioEncoder.isConfigSupported(ac)).supported)throw Error('实时导出')
 }
 const mux=new Muxer({target:new ArrayBufferTarget(),video:{codec:'avc',width,height,frameRate:fps},...(audio?{audio:{codec:ac.codec==='opus'?'opus':'aac',sampleRate:48000,numberOfChannels:2}}:{}),fastStart:'in-memory',firstTimestampBehavior:'offset'})
 const out=document.createElement('canvas');out.width=width;out.height=height
 const c=out.getContext('2d',{alpha:false})
 let failure
 const error=e=>{failure=e}
 const check=()=>{if(signal.aborted)throw Error('取消');if(failure)throw failure}
 const v=new VideoEncoder({output:(chunk,meta)=>mux.addVideoChunk(chunk,meta),error})
 let a
 try{
  v.configure(video)
  for(let i=0;i<n;i++){
   check()
   const t=i/fps,f=at(t)
   await paint(f,c,i/n)
   check()
   const frame=new VideoFrame(out,{timestamp:Math.round(t*1e6),duration:Math.round((i+1)*1e6/fps)-Math.round(t*1e6)})
   v.encode(frame,{keyFrame:i%60===0});frame.close()
   while(v.encodeQueueSize>5){await sleep(20);check()}
   if(i%3===0)await sleep(1)
  }
  await v.flush();check()
  if(audio){
   let samples=0
   const packet=ac.codec==='opus'?960:1024
   a=new AudioEncoder({output:(chunk,meta)=>{
    if(samples>=n*1600)return
    try{mux.addAudioChunk(chunk,meta,Math.round(samples*1e6/48000));samples+=packet}catch(e){failure=e}
   },error})
   a.configure(ac)
   const pcm=audio.getChannelData(0),rate=audio.sampleRate
   for(let j=0;j<n*1600;j+=packet){
    const len=Math.min(n*1600-j,packet),data=new Float32Array(len*2),f=at(j/48000)
    const pan=(f[9]-.5)*1.7,vol=.18+.43*(1-Math.abs(f[10]-.5))
    for(let m=0;m<len;m++){
     const sample=pcm[Math.floor((j+m)*rate/48000)%pcm.length]*vol*Math.min(1,(n*1600-j-m)/5600)
     data[m]=sample*Math.cos((1+pan)*Math.PI/4);data[m+len]=sample*Math.sin((1+pan)*Math.PI/4)
    }
    const ab=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:len,numberOfChannels:2,timestamp:Math.round(j*1e6/48000),data})
    a.encode(ab);ab.close()
    while(a.encodeQueueSize>48){await sleep(5);check()}
    check()
   }
   await a.flush();check()
  }
  mux.finalize()
  return new Blob([mux.target.buffer],{type:'video/mp4'})
 }finally{if(v.state!=='closed')v.close();if(a&&a.state!=='closed')a.close()}
}
