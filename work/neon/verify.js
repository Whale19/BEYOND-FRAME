const {execFileSync}=require('child_process')
const path="../../outputs/霓光之城_2.5D动态海报.mp4",n=466*215
const a=execFileSync("ffmpeg",["-v","error","-i",path,"-vf","scale=466:215:flags=area,format=gray","-f","rawvideo","-"],{maxBuffer:45000000})
let delta=[]
for(let f=0;f<300;f++){
 let d=0;for(let j=0;j<n;j++)d+=Math.abs(a[n*f+j]-a[n*((f+1)%300)+j])
 delta.push(d/n)
}
console.log({frames:a.length/n,first:delta[0],penultimate:delta[298],endToStart:delta[299],min:Math.min(...delta),max:Math.max(...delta)})
