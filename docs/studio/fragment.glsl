precision highp float;
varying vec2 uv;
uniform sampler2D picture,fields,backplate,imgA,imgB,flow;
uniform vec4 pose,optics,mouse,light,plane,view,subject,region;
uniform vec3 layers;
uniform float clock,blend,poster;
const vec2 ratio=vec2(2.16744,1.);
float noise(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
float spot(vec2 q,vec4 shape){
 vec2 r=(q-shape.xy)/shape.zw;return 1.-smoothstep(.45,1.,length(r));
}
vec3 sampleView(vec2 q){
 if(view.x>=0.||blend<0.) return texture2D(picture,q).rgb;
 vec2 dv=(texture2D(flow,(q*vec2(70.,32.3)+.5)/vec2(71.,33.)).ra*255.-128.)/(12.*vec2(700.,323.));
 vec3 a=texture2D(imgA,q-dv*blend).rgb;
 vec3 b=texture2D(imgB,q+dv*(1.-blend)).rgb;
 vec3 gap=abs(a-b);
 return mix(a,b,mix(blend,smoothstep(.25,.75,blend),smoothstep(.055,.23,max(gap.x,max(gap.y,gap.z)))));
}
vec3 weights(float m){
 float a=smoothstep(.17,.32,m),b=smoothstep(.67,.82,m);return vec3(1.-a,a-b,b);
}
vec3 diagram(){
 float k=plane.x,angle=plane.y;
 vec3 col=vec3(.031,.047,.075)+.021*(1.-length(uv-.5));
 vec2 grid=abs(fract(uv*vec2(60.,28.))-.5);
 col+=.043*smoothstep(.475,.5,max(grid.x,grid.y));
 for(int i=0;i<3;i++){
  if(layers[i]<.5)continue;
  float z=float(i)-1.;
  vec2 p=(uv-.5)-z*k*vec2(.315*sin(angle),.13);
  float s=1.-k*.465;
  p.x/=cos(angle*k);p.y-=p.x*.22*sin(angle*k);
  p/=s+.04*k*z+p.x*.17*sin(angle*k);
  float edge=.5-max(abs(p.x),abs(p.y));
  if(edge<0.)continue;
  vec2 q=p+.5;
  vec3 w=weights(texture2D(fields,q).b);
  vec3 tint=i==0?vec3(.31,.55,.96):i==1?vec3(.41,.94,.94):vec3(1.,.77,.38);
  vec3 base=texture2D(picture,q).rgb;
  if(i==0 && plane.z<.5){base=mix(texture2D(backplate,q).rgb,base,w.x);w.x=1.;}
  col=mix(col,tint,k*.055);
  col=mix(col,plane.z>.5?tint:base,w[i]);
  if(edge<.002)col=mix(col,tint,.85*k);
 }
 return col;
}
void main(){
 float mode=view.x;
 if(mode==0.){gl_FragColor=vec4(diagram(),1.);return;}
 if(mode==1.){gl_FragColor=texture2D(picture,uv);return;}
 bool left=uv.x<view.y;
 bool compare=mode==7.;
 bool raw=mode==5.||(compare&&left);
 bool maps=mode==2.||mode==3.||(compare&&view.z>.5);
 if(compare && abs(uv.x-view.y)<.0013){gl_FragColor=vec4(1.);return;}
 if(maps||mode==4.){
  vec3 m=texture2D(fields,uv).rgb;
  if(mode==4.){
   vec3 rgb=texture2D(picture,uv).rgb;
   float a=smoothstep(.055,.33,abs(m.r-m.g));
   vec3 col=mix(rgb*.53,vec3(1.,.25,.09),a*.8);
   float ring=abs(length((uv-region.xy)/region.zw)-1.);
   float ring2=abs(length((uv-subject.xy)/subject.zw)-1.);
   gl_FragColor=vec4(mix(col,vec3(.25,1.,1.),1.-smoothstep(.022,.055,min(ring,ring2))),1.);return;
  }
  gl_FragColor=vec4(vec3((mode==2.||raw)?m.r:m.g),1.);return;
 }
 float f=mouse.w;
 vec2 pan=pose.xy;
 vec2 q=(uv-.5)/(1.+pose.z*.44+.047*f*pose.w)+.5+(subject.xy-.5)*.5*pose.z;
 vec3 m=texture2D(fields,q).rgb;
 float depth=raw?m.r:m.g;
 float amount=(depth-.5)*mix(optics.w,optics.z,smoothstep(.25,.75,depth))*pose.w;
 vec2 dir=vec2((mode<0.?.006:.022)*pan.x,.042*pan.y);
 q-=dir*amount;
 float moving=light.w*f*(1.-spot(q,subject));
 q.y+=moving*(spot(q,region)*.004*sin(clock*1.9+q.x*18.)+.0018*sin(clock*1.85)*weights(m.b).y);
 q.x+=moving*.0028*sin(clock*1.18+q.y*12.)*spot(q,region);
 q=abs(1.-abs(1.-q));
 vec3 col=sampleView(q);
 if(mode<0.&&poster==1.){
  float proximity=1.-smoothstep(.05,.46,length((mouse.xy-vec2(.16,.785))*ratio));
  float orbit=exp(-abs(length((uv-vec2(.128,.39))*ratio)-.179-.007*pan.y)*380.);
  col+=vec3(.18,.63,.91)*orbit*f*(.35+.3*cos(clock+uv.x*20.))*light.w;
  col+=vec3(.19,.12,.04)*proximity*light.w*smoothstep(.66,.9,m.b)*(.6+.4*sin(clock*4.+uv.x*22.));
 }
 if(mode<0.&&poster==4.){
  float city=smoothstep(.72,.86,q.x)*smoothstep(.2,.46,q.y);
  col+=light.w*f*city*vec3(.055,.02,.1)*(.5+.5*sin(clock*2.4+floor(q.x*80.)*17.));
 }
 if(mode<0.&&poster==3.){
  float gild=smoothstep(.28,.62,col.r-col.b)*smoothstep(.46,.92,col.g);
  col+=light.w*f*gild*vec3(.19,.16,.05)*pow(abs(sin(clock*.74+uv.x*5.+uv.y*1.6)),12.);
 }
 if(mode<0.){
  float radius=min(.024,abs(depth-optics.x)*optics.y*.027)*f;
  if(radius>.00035){
   vec3 sum=col;float num=1.;
   for(int i=0;i<12;i++){
    float h=float(i)+.5;
    vec2 p=q+vec2(cos(h*2.4),sin(h*2.4))*sqrt(h/12.)*radius/ratio;
    float w=1.-smoothstep(.04,.22,abs(texture2D(fields,p).g-depth));
    sum+=sampleView(p)*w;num+=w;
   }
   col=sum/num;
  }
  if(light.x>0.){
   vec2 delta=(mouse.xy-uv)*ratio;
   vec2 eps=vec2(.002,.004);
   vec3 normal=normalize(vec3((depth-texture2D(fields,q+vec2(eps.x,0.)).g)*4.,(depth-texture2D(fields,q+vec2(0.,eps.y)).g)*4.,1.));
   float glint=pow(max(0.,dot(normal,normalize(vec3(delta,.3)))),12.);
   float sheen=.22+.78*smoothstep(.32,.95,max(col.r,max(col.g,col.b)));
   col+=light.x*f*sheen*vec3(.86,.94,1.)*(.17*glint+.065*exp(-dot(delta,delta)*6.))*(1.-.88*spot(q,subject));
  }
  if(light.y>.0){
   vec2 b=abs(uv-.5)-vec2(.465,.429);
   float dis=max(b.x,b.y/2.167);
   float occ=1.-smoothstep(.62,.81,m.b);
   vec3 mat=mix(col,vec3(.025,.034,.053),.89*smoothstep(-.001,.001,dis));
   mat=mix(mat,vec3(.92,.84,.67),.95*(1.-smoothstep(.0003,.0012,abs(dis))));
   col=mix(col,mat,light.y*occ*f);
  }
  if(light.z>0.)col+=.16*vec3(.56,.88,1.)*(1.-smoothstep(.0,.012,abs(length((uv-mouse.xy)*ratio)-(1.-light.z)*.5)))*light.z;
 }
 gl_FragColor=vec4(col,1.);
}
