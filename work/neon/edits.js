let f=require('fs'),p=f.readFileSync("film.cpp","utf8")
p=p.replace("95.f*(d-.69f)-10.f","82.f*(d-.69f)-14.f").replace("36.f*(d-.69f)-3.f","32.f*(d-.69f)-3.f").replace("d+=1.01f*bell(x-640,y-1190,462,170)+.41f*bell(x,y-860,222,580);","d+=1.07f*bell(x-618,y-1180,410,245)+.71f*bell(x-36,y-830,225,580);").replace("d+=.37f*bell(x-1090,y-1230,330,110);","d+=.48f*bell(x-1070,y-1220,360,180)+.58f*bell(x-763,y-770,170,173)+.25f*bell(x-1310,y-540,575,435);").replace("d=.40f+.13f","d=.41f+.19f").replace("dy+=-6.6f","d+=.52f*bell(x-790,y-770,214,241);dy+=-6.6f")
p=p.replace("layer(p,5,\"flock.raw\",4)","layer(p,5,\"flock.raw\",7)")
p=p.replace("d=.69f+.37f","d=.69f+.27f").replace("d+=.72f*reach+.21f*finger","d+=.64f*reach+.19f*finger")
p=p.replace("float zoom=sc", "float zoom=sc")
p=p.replace("mt19937 rng",`
 // Sparking light around the fingers
 for(int j=0;j<4;j++){
 float a=t*2+tau*j/4;
 Point q=c.project(4,555+138*cosf(a),1117+96*sinf(a)+74*cosf(a));
 star(q,17,.56f+.4f*cosf(a),gold);
 }
 glow(c.project(4,582,1120),110,87,.45f+.14f*sinf(2*t),rose);
 for(int k=0;k<90;k++){
 float a=t*2+k*.06981317f;
 float x=571+138*cosf(a),y=1119+82*sinf(2*a+.45f)+71*cosf(a);
 Point q=c.project(4,x,y);
 float alpha=.52f*sq(.5f+.5f*cosf(a+t*3));
 glow(q,12,12,alpha*.33f,rose);glow(q,4.8,4.8,alpha,white);
 }
 mt19937 rng`)
f.writeFileSync("film.cpp",p)
