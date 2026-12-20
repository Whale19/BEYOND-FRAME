#include <cmath>
#include <cstdio>
#include <vector>
#include <algorithm>
#include <random>
#include <cstring>
#include <string>
#include <cstdlib>
using namespace std;
constexpr int W=2796,H=1290,N=W*H;
constexpr float tau=6.28318531f;
using Vec=float __attribute__((vector_size(16)));
using Byte=unsigned char;
using Pic=vector<Vec>;
using Mask=vector<Byte>;
float sat(float x){return min(1.f,max(0.f,x));}
float smooth(float a,float b,float x){float u=sat((x-a)/(b-a));return u*u*(3-2*u);}
float sq(float a){return a*a;}
float bell(float x,float y,float w,float h){return expf(-sq(x/w)-sq(y/h));}
template<class T> inline Vec samp(const T& a,int w,int h,float x,float y){
 x=clamp(x,0.f,w-1.001f);y=clamp(y,0.f,h-1.001f);
 int i=(int)x,j=(int)y,l=j*w+i;float u=x-i,v=y-j;
 Vec p=a[l]+(a[l+1]-a[l])*u,q=a[l+w]+(a[l+w+1]-a[l+w])*u;
 return p+(q-p)*v;
}
Mask read(const char *s,int n=N){Mask a(n);auto f=fopen(s,"rb");if(!f||int(fread(a.data(),1,n,f))!=n)abort();fclose(f);return a;}
Pic tex[6];Pic frame(N);
void fillgap(Pic& p,int w,int h){
 if(w<3||h<3)return;
 int u=(w+1)/2,v=(h+1)/2;Pic lo(u*v);
 #pragma omp parallel for
 for(int j=0;j<v;j++)for(int i=0;i<u;i++){
  Vec c{};for(int b=0;b<2;b++)for(int a=0;a<2;a++)c+=p[min(2*j+b,h-1)*w+min(2*i+a,w-1)];
  lo[j*u+i]=c*.25f;
 }
 fillgap(lo,u,v);
 #pragma omp parallel for
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){
  Vec &z=p[y*w+x];if(z[3]>.9999f)continue;
  Vec q=samp(lo,u,v,x*.5f-.25f,y*.5f-.25f);
  z+=q*((1.f-z[3])/max(.00001f,q[3]));z[3]=1.f;
 }
}
void layer(Pic &bg,int idx,const char *s,int grow){
 Mask m=read(s);Pic& p=tex[idx];p.resize(N);Mask tmp(N);
 #pragma omp parallel for
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
  int k=y*W+x;float a=smooth(13,246,m[k]);
  p[k]=bg[k]*a;
  Byte l=0;for(int i=max(0,x-grow);i<=min(W-1,x+grow);i++)l=max(l,m[y*W+i]);
  tmp[k]=l;
 }
 #pragma omp parallel for
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
  Byte l=0;for(int j=max(0,y-grow);j<=min(H-1,y+grow);j++)l=max(l,tmp[j*W+x]);
  int k=y*W+x;bg[k]*=1.f-smooth(2,110,l);
 }
 fillgap(bg,W,H);
}
void prepare(){
 auto b=read("poster.raw",N*4);auto &p=tex[0];p.resize(N);
 for(int i=0;i<N;i++)p[i]=Vec{float(b[i*4]),float(b[i*4+1]),float(b[i*4+2]),1.f};
 layer(p,5,"flock.raw",7);layer(p,4,"hero.raw",4);layer(p,3,"ring.raw",5);
 layer(p,2,"disk.raw",4);layer(p,1,"stag.raw",4);
}
struct Point{float x,y;};
struct Camera {
 float t,pan,tilt,push,roll,sc,cs,sn;
 Camera(float f){
 t=tau*f;pan=sin(t);tilt=sin(t*2-.38f);
 push=.5f-.5f*cos(t);roll=-.010f*pan+.002f*sin(t*2);
 sc=1.055f+.070f*push;cs=cos(roll);sn=sin(roll);
 }
 Point project(int l,float x,float y){
 float d=0,dx=0,dy=0;
 float reach=smooth(1290,850,x)*smooth(630,990,y);
 float finger=bell(x-760,y-1060,420,295);
 if(l==0){
   d=.09f+.16f*smooth(190,1250,y)+.14f*bell(x-460,y-720,430,360);
   d+=1.07f*bell(x-618,y-1180,410,245)+.71f*bell(x-36,y-830,225,580);
   d+=.48f*bell(x-1070,y-1220,360,180)+.58f*bell(x-763,y-770,170,173)+.25f*bell(x-1310,y-540,575,435);
   dy+=2*sin(t*2+x*.005f)*smooth(600,1080,y);
 } else if(l==1){
   d=.41f+.19f*smooth(520,1250,y)+.12f*bell(x-1030,y-98,380,400);
   d+=.52f*bell(x-790,y-770,214,241);dy+=-6.6f*sin(2*t+.0025f*x)*smooth(1560,2220,x)+2.7f*sin(t);
 } else if(l==2){
   d=.69f+.27f*smooth(1160,260,x)+.15f*smooth(400,850,y);
   dy+=smooth(1120,530,x)*(-8.7f*sin(2*t+.0016f*x)+3.f*cos(t));
 } else if(l==3){
   d=.74f+.68f*smooth(270,1240,y);dx+=7.f*sin(2*t-y*.002f)*smooth(1600,2060,x);
 } else if(l==4){
   d=.78f+.12f*bell(x-1290,y-422,137,122)+.064f*bell(x-1230,y-650,215,273);
   d+=.64f*reach+.19f*finger-.23f*smooth(1500,1940,x)*smooth(418,697,y);
   float hair=smooth(1450,1690,x)*smooth(1855,1780,x)*smooth(376,616,y)*smooth(860,723,y);
   dx+=hair*(8*sin(2*t-.008f*y)+2*sin(t*3-.007f*x));
   dy+=hair*(10.f*cos(t*2-.009f*x)+3*sin(t*3-.015f*y));
   dy+=-3.7f*sin(2*t)*bell(x-1370,y-443,445,428);
   dx+=-2.7f*sin(2*t)*bell(x-1208,y-453,135,120);
 }else{
   d=x<1000?.68f:.95f+.60f*smooth(335,836,y);
   dx+=14.f*sin(t*2-.007f*y);dy+=18.f*cos(t*2-.009f*x-.007f*y);
 }
 float zoom=sc*(1.f+(.015f+.057f*push)*(d-.72f));
 float a=(x-1398)*zoom+pan*(82.f*(d-.69f)-14.f);
 float b=(y-645)*zoom+tilt*(28.f*(d-.69f)-2.f)+push*25;
 return {1398+cs*a-sn*b+dx,645+sn*a+cs*b+dy};
 }
};
struct V{Point p;float u,v;};
inline void tri(const Pic& p,V a,V b,V c,int y0,int y1){
 float bx=b.p.x-a.p.x,by=b.p.y-a.p.y,cx=c.p.x-a.p.x,cy=c.p.y-a.p.y;
 float det=bx*cy-by*cx;
 if(det<.00001f)return;
 int left=max(0,(int)ceilf(min({a.p.x,b.p.x,c.p.x}))),right=min(W-1,(int)floorf(max({a.p.x,b.p.x,c.p.x})));
 int top=max(y0,(int)ceilf(min({a.p.y,b.p.y,c.p.y}))),bot=min(y1-1,(int)floorf(max({a.p.y,b.p.y,c.p.y})));
 for(int y=top;y<=bot;y++)for(int x=left;x<=right;x++){
   float X=x-a.p.x,Y=y-a.p.y;
   float f=cy*X-cx*Y,g=bx*Y-by*X;
   if(f<-.0006f||g<-.0006f||f+g>det+.0006f)continue;
   float u=a.u+((b.u-a.u)*f+(c.u-a.u)*g)/det,v=a.v+((b.v-a.v)*f+(c.v-a.v)*g)/det;
   Vec cc=samp(p,W,H,u,v);Vec &o=frame[y*W+x];o=cc+o*(1.f-cc[3]);
 }
}
constexpr int S=14,I=(W+S-1)/S,J=(H+S-1)/S;
struct Grid{
 vector<Byte> used;
 vector<V> pts;
 void init(int layer){
 used.resize(I*J);pts.resize((I+1)*(J+1));
 for(int j=0;j<J;j++)for(int i=0;i<I;i++){
   bool hit=false;
   for(int y=max(0,j*S-1);!hit&&y<min(H,(j+1)*S+2);y++)
   for(int x=max(0,i*S-1);x<min(W,(i+1)*S+2);x++)
    if(tex[layer][y*W+x][3]>.001f){hit=true;break;}
   used[j*I+i]=hit;
 }
 }
 void draw(int l,Camera& cam){
 #pragma omp parallel for
 for(int j=0;j<=J;j++)for(int i=0;i<=I;i++){
 float x=i==0?-56:(i==I?W+56:i*S),y=j==0?-56:(j==J?H+56:j*S);pts[j*(I+1)+i]={cam.project(l,x,y),x,y};
 }
 #pragma omp parallel for schedule(dynamic)
 for(int y=0;y<H;y+=64){
 for(int j=max(0,(y-205)/S);j<min(J,(y+288)/S+1);j++){
 for(int i=0;i<I;i++){
 if(!used[j*I+i])continue;
 int k=j*(I+1)+i;auto a=pts[k],b=pts[k+1],c=pts[k+I+1],d=pts[k+I+2];
 if(min({a.p.y,b.p.y,c.p.y,d.p.y})>=y+64||max({a.p.y,b.p.y,c.p.y,d.p.y})<y)continue;
 tri(tex[l],a,b,d,y,min(H,y+64));tri(tex[l],a,d,c,y,min(H,y+64));
 }
 }
 }
 }
}grid[6];
Vec rose={1,.27f,.65f,0},gold={1,.69f,.36f,0},ice={.47f,.73f,1,0},white={1,.94f,1,0};
void glow(Point p,float w,float h,float strength,Vec col,float slope=0){
 if(strength<.004f)return;
 for(int y=max(0,int(p.y-2.65f*(h+abs(slope)*w)));y<=min(H-1,int(p.y+2.65f*(h+abs(slope)*w)));y++)
 for(int x=max(0,int(p.x-2.65f*w));x<=min(W-1,int(p.x+2.65f*w));x++){
 float dx=x-p.x,dy=y-p.y-slope*dx;
 float d=sq(dx/w)+sq(dy/h);if(d>6.8f)continue;
 auto &v=frame[y*W+x];v+=(255.f-v)*(col*(strength*expf(-d)));
 }
}
void star(Point p,float r,float a,Vec col,bool flare=false){
 glow(p,r*1.9f,r*1.9f,.28f*a,col);
 glow(p,r*.38f,r*.38f,.92f*a,white);
 glow(p,r*1.35f,r*.068f,a*.85f,white,.18f);
 glow(p,r*.075f,r*1.28f,a*.86f,white);
 if(flare){glow(p,r*4.5f,1.4f,a*.63f,col,.18f);glow(p,r*5,r*1.3f,.17f*a,col,.18f);}
}
void light(Camera &c){
 float t=c.t;
 auto pin=[&](int l,float x,float y,float r,float phase,Vec color){
 Point p=c.project(l,x,y);float b=.5f+.5f*cosf(phase+t*2);
 glow(p,r,r*.93f,.068f+.135f*b,color);
 star(p,r*.28f,.09f+.89f*powf(b,6),color,true);
 };
 pin(4,1462,319,105,2.6f,gold);pin(4,1747,149,76,4.4f,rose);
 pin(2,395,500,152,0,ice);pin(3,2017,398,102,1.29f,rose);
 pin(1,984,22,75,3.6f,rose);pin(0,573,181,96,.4f,rose);
 pin(4,1012,883,68,5,ice);pin(4,852,1235,105,1.1f,rose);
 glow(c.project(1,1060,290),280,315,.115f*(1+sin(t)),rose);
 glow(c.project(0,2490,384),298,185,.105f*(1+sin(2*t+1)),ice);
 glow(c.project(4,1718,541),154,143,.08f*(1+cos(2*t)),rose);
 for(int i=0;i<2;i++){
 float u=fmod(t/tau*2+i*.5f,1.f);float f=sin(u*tau*.5f);f=f*f;
 for(int k=18;k>=0;k--){
 float v=u-.006f*k,w=1-v;
 if(v<0)continue;
 Point q=c.project(3,1588*w*w*w+3*2112*w*w*v+3*2331*w*v*v+1680*v*v*v,270*w*w*w+3*104*w*w*v+3*697*w*v*v+1300*v*v*v);
 glow(q,14,14,.15f*f*(1-k/19.f),gold);
 if(!k)star(q,32,.95f*f,gold,true);
 }
 }
 for(int i=0;i<3;i++){
 float a=t*2+tau*i/3;
 Point p=c.project(2,368+351*cos(a),433+136*sin(a)+19*cos(a));
 star(p,18,.57f+.33f*sin(a),ice);
 }
 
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
 mt19937 rng(449);
 auto r=[&](){return (rng()%100000)*.00001f;};
 for(int k=0;k<258;k++){
 float z=r(),a=r()*tau,x=W*r(),y=H*r(),v=r(),speed=(k%3)+1;
 float sz=1.25f+sq(z)*4+((k%14)==0?12.f:0.f);
 float px=x+(z-.3f)*c.pan*155+(32+z*58)*cosf(t+a)+14*sinf(2*t+a);
 float py=y+68*sinf(t+a)+(9+z*41)*cosf(t*2+a)+c.tilt*z*24;
 float alpha=(.09f+.78f*powf(.5f+.5f*sinf(t*speed+a),3.5f))*(1-smooth(1.52f,.7f,sq((px-1356)/265)+sq((py-403)/235)));
 Point p{px,py};Vec col=v<.33f?gold:v<.73f?rose:ice;
 if(sz>9){glow(p,sz,sz,alpha*.32f,col);glow(p,sz*2,sz*2,.084f*alpha,col);}
 else if(k%9==0)star(p,sz*4,alpha,col);
 else {glow(p,sz*3,sz*3,.295f*alpha,col);glow(p,sz,sz,alpha,white);}
 }
}
int main(int argc,char**argv){
 prepare();for(int i=0;i<6;i++)grid[i].init(i);
 vector<Byte> out(N*3);
 int n=atoi(argv[1]),step=argc>2?atoi(argv[2]):1;
 for(int i=0;i<n;i+=step){
 Camera cam(float(i)/n);fill(frame.begin(),frame.end(),Vec{});
 for(int l=0;l<6;l++)grid[l].draw(l,cam);
 light(cam);
 #pragma omp parallel for
 for(int k=0;k<N;k++){
  Vec col=frame[k];
  for(int c=0;c<3;c++)out[k*3+c]=Byte(clamp(col[c]+.5f,0.f,255.f));
 }
 int missing=0;for(int z=0;z<N;z++)missing+=frame[z][3]<.9f;if(missing>0)fprintf(stderr,"missing %d at %d\n",missing,i);if(!(i%15)||step>1)fprintf(stderr,"frame %d/%d\n",i,n);
 fwrite(out.data(),1,out.size(),stdout);
 }
}
