#include <algorithm>
#include <cmath>
#include <vector>
#include <string>
#include <fstream>
#include <cstdio>
#include <cstdint>
#include <random>
#include <cstdlib>
#include "knots.h"
using namespace std;
const int W=1920,H=1080,A=2440,B=1126,G=71*33,TOP=97,h=886;
using byteT=unsigned char;
constexpr float pi=3.14159265359f;
inline float sat(float x){return min(1.f,max(0.f,x));}
inline float sq(float v){return v*v;}
inline float sm(float a,float b,float x){float r=sat((x-a)/(b-a));return r*r*(3-2*r);}
inline float mix(float a,float b,float t){return a+(b-a)*t;}
struct RGB{
 float r,g,b;
 RGB operator+(RGB o)const{return {r+o.r,g+o.g,b+o.b};}
 RGB operator-(RGB o)const{return {r-o.r,g-o.g,b-o.b};}
 RGB operator*(float f)const{return {r*f,g*f,b*f};}
};
inline RGB blend(RGB a,RGB b,float t){return a+(b-a)*t;}
inline RGB col(const byteT *p){return {(float)p[0],(float)p[1],(float)p[2]};}
inline void put(byteT *p,RGB v){p[0]=min(255.f,max(0.f,v.r+.5f));p[1]=min(255.f,max(0.f,v.g+.5f));p[2]=min(255.f,max(0.f,v.b+.5f));}
const RGB white={255,255,255},black={6,10,19},metal={17,27,47};
const RGB accent[]={{144,220,255},{255,219,140},{138,224,208},{255,197,132},{255,178,235}};
const float faceX[]={.565,.598,.435,.443,.479},faceY[]={.36,.251,.36,.314,.323};
const string slugs[]={"ice","orbit","ink","gold","neon"};
const int nimgs[]={49,43,54,54,54};
using Buf=vector<byteT>;
Buf readfile(string name,int len=-1){
 ifstream f(name,ios::binary|ios::ate);if(!f|| (len>=0&&f.tellg()!=len)){fprintf(stderr,"bad %s\n",name.c_str());exit(1);}
 Buf b((size_t)f.tellg());f.seekg(0);f.read((char*)b.data(),b.size());return b;
}
Buf orig[5],fld[5],bar[5],mode[5][2],title,endcard,frame(W*H*3);
struct cache{Buf data;int id=-1;const byteT *get(int k,int i){
 if(id!=100*k+i){id=100*k+i;data=readfile(slugs[k]+"/"+to_string(i)+".rgb",A*B*3);}return data.data();
}}cacheF[2];
inline RGB sample(const byteT *base,float x,float y){
 x=min(float(A)-1.001f,max(x*A-.5f,0.f));y=min(float(B)-1.001f,max(y*B-.5f,0.f));
 int a=int(x),b=int(y);float u=x-a,v=y-b;
 auto p=base+3*(a+b*A),q=p+3*A;
 return blend(blend(col(p),col(p+3),u),blend(col(q),col(q+3),u),v);
}
inline float grid(const byteT *p,int stride,int off,float u,float v){
 float X=min(69.999f,max(0.f,u*70)),Y=min(31.999f,max(0.f,v*32.3f));int ix=int(X),iy=int(Y);
 p+=stride*(71*iy+ix)+off;float a=X-ix,b=Y-iy;
 return mix(mix(p[0],p[stride],a),mix(p[71*stride],p[72*stride],a),b);
}
float ell(float u,float v,float x,float y,float sx,float sy){return expf(-sq((u-x)/sx)-sq((v-y)/sy));}
float disk(float u,float v,float x,float y,float sx,float sy,float a,float b){return 1-sm(a,b,sqrtf(sq((u-x)/sx)+sq((v-y)/sy)));}
inline float depthModel(int k,float x,float y,float pos){
 if(k==3){
  float face=ell(x,y,.43+.031*pos,.313,.147,.21),cloth=ell(x,y,.406+.041*pos,.571,.258,.41),sash=ell(x,y,.224+.037*pos,.619,.145,.182),lamp=ell(x,y,.8,.559,.145,.282);
  return min(1.56f,max(face*.98f,cloth)+sash*.82f+lamp*1.24f);
 }
 float head=disk(x,y,.435,.298,.112,.265,.65,1.43),torso=disk(x,y,.435,.755,.15,.415,.53,1.39);
 float flute=(1-sm(.038,.135,fabsf(y+.584*x-.712)))*sm(.06,.22,x)*(1-sm(.578,.717,x));
 float fig=max(max(head,torso),max(flute,ell(x,y,.338,.509,.125,.133)));
 float d=-.72f+1.1f*max(fig,.83f*ell(x,y,.64,.577,.24,.125));
 d=mix(d,.72,sm(.015,.86,ell(x,y,.045,.396,.133,.409)));
 d+=.48*ell(x,y,.733,.078,.169,.267)*(1-fig);
 d=mix(d,1.03,sm(.18,1,ell(x,y,.664,.863,.44,.202))*(1-.70*fig));
 return mix(d,1.1,max(ell(x,y,.974,.936,.138,.197),ell(x,y,.121,.851,.092,.146)));
}
float phaseFor(int k,float x){
 float u=.5f+.5f*x;
 if(k==1){int j=0;while(j<41&&knots[j+1]<x)j++;return j+sat((x-knots[j])/(knots[j+1]-knots[j]));}
 if(k==0){float p=u<=.5f?52*u:26+(u-.5f)*48;return p<=10?p:p<13?10+(p-10)/3:p-2;}
 if(k==4){u=1-u;return 53*(u+.041*sin(2*pi*u))+10*u*(1-u);}
 return 53*(u+.035*sin(2*pi*u))-2*u*(1-u);
}
struct View{
 int k,base;float pos,tilt,t,mag,dx,dy;
 const byteT *a,*b,*flow;byteT dep[G];
 View(int id,float x,float y,float z):k(id),pos(.5f+x*.5f),tilt(y){
 float idx=clamp(phaseFor(k,x),0.f,(float)nimgs[k]-1);base=min(nimgs[k]-2,(int)idx);t=idx-base;
 a=cacheF[base%2].get(k,base);b=cacheF[1-base%2].get(k,base+1);flow=fld[k].data()+base*G*2;
 auto dep0=fld[k].data()+(nimgs[k]-1)*G*2+G*base;
 for(int m=0;m<G;m++){
  dep[m]=(k==2||k==3)?clamp(128+depthModel(k,(m%71)/70.f,(m/71)/32.3f,pos)*76.f,0.f,255.f):mix(dep0[m],dep0[m+G],t);
 }
 float mul[]={1.039f,1.f,1.061f,1.048f,1.045f},amount[]={.345f,.42f,.285f,.285f,.39f};
 float px[]={.015f,.041f,0,0,-.008f},py[]={-.041f,-.062f,-.037f,-.046f,-.046f};
 mag=1/(mul[k]+amount[k]*z);dx=.5f+px[k]*z;dy=.5f+py[k]*z;
 }
 inline RGB at(float u,float v)const{
 float X=(u-.5f)*mag+dx,Y=(v-.5f)*mag+dy;float d=(grid(dep,1,0,X,Y)-128)*(k==2||k==3?1/76.f:1/125.f);float damp=1.f;
 if(k==0)Y-=tilt*.018f*d;
 if(k==1){float gx=min(X,1-X),gy=min(Y,1-Y);Y-=tilt*.031f*d*sm(.067,.196,gx)*sm(.062,.221,gy);damp=sm(.035,.084,gy)*sm(.042,.069,gx);}
 if(k==2){X-=(2*pos-1)*.020f*d;Y-=tilt*.023f*d;}
 if(k==3){Y-=tilt*(.025f*d-.016f);X-=(2*pos-1)*(.0045f*d-.0015f);}
 if(k==4){Y-=tilt*.020f*d;X-=(pos-.5f)*.012f*d;}
 float fx=damp*(grid(flow,2,0,X,Y)-128)*(1.f/8400),fy=damp*(grid(flow,2,1,X,Y)-128)*(1.f/3876);
 RGB p=sample(a,X-fx*t,Y-fy*t),q=sample(b,X+fx*(1-t),Y+fy*(1-t)),r=p-q;
 float dif=max(max(fabsf(r.r),fabsf(r.g)),fabsf(r.b));
 return blend(p,q,mix(t,sm(.25,.75,t),sm(14,59,dif)));
 }
};
inline void overlay(int w,int h,const Buf& img,int left,int top,float a=1){
 for(int j=max(0,-top);j<min(h,H-top);j++){
  auto p=&frame[3*((j+top)*W+left)];auto b=&img[j*w*4];
  for(int i=0;i<w;i++,p+=3,b+=4)if(b[3])put(p,blend(col(p),col(b),a*b[3]/255.f));
 }
}
inline void point(int x,int y,RGB c,float a){if((unsigned)x>=W||(unsigned)y>=H||a<=0)return;auto p=&frame[(y*W+x)*3];put(p,blend(col(p),c,sat(a)));}
void glints(float timer,float amp,int k,float pos=0){
 mt19937 rng(310+k);uniform_real_distribution<float> rand(0,1);
 for(int i=0;i<(k<0?105:54);i++){
  float u=rand(rng),v=rand(rng),q=rand(rng),p=rand(rng)*6.28;
  float x=W*(u+.017f*sin(timer*.72f+p)+pos*(q-.34f)*.049f),y=TOP+h*(v+.027f*sin(timer*.61f+p*2)+.023f*pos*q);
  if(k<0){x=W*u+timer*(q-.25f)*14;y=H*v-timer*(.2f+q)*7;}
  if(k>=0&&(y<TOP+13||y>H-TOP-13||(fabs(x/W-faceX[k])<.13&&y<560)))continue;
  float s=1.8f+q*q*4.5f,st=amp*powf(sat(.50+.5*cos(1.87*timer+p)),3);
  RGB hue=k<0?RGB{172,216,255}:k==2?RGB{255,192,56}:blend(white,accent[k],.38);
  for(int j=-13;j<=13;j++)for(int l=-13;l<=13;l++){
    float a=x-int(x)-l,b=y-int(y)-j,d=a*a+b*b;
    float e=.76*expf(-3*d/sq(s))+.22*expf(-.40*d/sq(s));
    if(q>.74)e+=.72*expf(-.032*d)*(expf(-2*a*a)+expf(-2*b*b));
    point(int(x)+l,int(y)+j,hue,st*e);
  }
 }
}
void cards(bool end,float time){
 float t=sat(time/(end?7.2f:4.8f));
 #pragma omp parallel for schedule(static)
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  auto p=&frame[(j*W+i)*3];float u=(i+.5f)/W,v=(j+.5f)/H;
  RGB bg=blend({6,10,20},{22,39,62},sat(1-.85f*sq((u-.3f)*1.7f)-sq((v-.2f)*1.12f)));
  if(end){
    bg=blend({5,10,20},{20,37,59},sat(1-sq((u-.65f)*2.4f)-sq((v-.42f)*1.3f)));
    int s=min(4,j/216);float row=j-216*s;
    float reveal=sm(-.17,.68,time-.095*s);float scale=(.49f+.025f*t);
    float px=faceX[s]+.009f+(s%2?1:-1)*.047f*(t-.5f);
    px=clamp(px,448.f/(A*scale),1.f-555.f/(A*scale));float X=px+(i-446-50*(1-reveal))/(A*scale),Y=faceY[s]+(row-108)/(B*scale);
    float a=(1-sm(729,998,i))*sm(0,6,row)*(1-sm(213,216,row))*reveal;
    if(i<1000){RGB col=sample(orig[s].data(),X,Y);bg=blend(bg,col,a*.94f);}
  }else{
    float panel=(i+.164f*(j-320.f)+28)/394.f;
    int s=clamp((int)floor(panel),0,4);
    float local=panel-s-.5f,mid=(.5f+s)*394.f-28-.164f*(303-320);
    float z=.655f+.047f*t;
    float rev=sm(-.5f,.66f,time-.046f*s);
    float X=faceX[s]+(i-mid)/(z*A)+(s%2?1:-1)*.029f*(t-.5f);
    float Y=max(faceY[s],298.f/(z*B))+(j-294+52*(1-rev))/(z*B);
    float a=(1-sm(345,690,j))*sm(-.1,.36,time+.13-.044*s);
    if((s!=4&&local>.492)||(s!=0&&local<-.492))a=0;
    RGB hero=sample(orig[s].data(),X,Y);bg=blend(bg,hero,a*(.95f-.28f*sm(170,0,j)));
  }
  put(p,bg);
 }
 if(!end){glints(time,.73,-1);overlay(W,H,title,0,int(28*(1-sm(.06,.79,time))),.12+.88*sm(.04,.78,time));}
 else{overlay(W,H,endcard,0,0,sm(.04,.56,time));}
}
void shot(int k,float time){
 float f=sat((time-1.47f)/7.94f);
 float dir[]={1,-1,1,-1,1};
 float s=f*f*(3-2*f);float theta=2*pi*(.48f*s+.52f*f);
 float pos=dir[k]*(.915f*sin(theta))*sm(.0,.117,f)*(1-sm(.9,1,f));
 float tilt=(k%2?1:-1)*.68f*sin(2*theta-.35f)*sm(.0,.13,f)*(1-sm(.87,1,f));
 float zz[]={.36,.21,.25,.36,.38};
 float zoom=zz[k]*sq(sinf(pi*f))*(.93+.07*cosf(3*theta+.45*k));
 View view(k,pos,tilt,zoom);
 float wipe=sm(1.18,1.93,time);
 float modeMix=sm(1.26,1.66,time);
 RGB hue=accent[k];
 #pragma omp parallel for schedule(static)
 for(int j=0;j<H;j++){
   auto p=&frame[(j*W)*3];float v=(j-TOP+.5f)/h;
   if(j<TOP||j>=H-TOP){
    for(int i=0;i<W;i++,p+=3){
      float u=(i+.5f)/W;
      RGB c=blend(black,metal,.18f+.44f*(1-sq(2*u-1)));
      if(j==TOP-1||j==H-TOP)c=blend(c,hue,.35);
      put(p,c);
    }
    continue;
   }
   for(int i=0;i<W;i++,p+=3){
    float u=(i+.5f)/W;
    float edge=1.17f*wipe-.085f+.1f*(.5f-v);float diff=u-edge;
    RGB color;
    if(diff>.014f)color=sample(orig[k].data(),u,v);
    else if(diff<-.014f)color=view.at(u,v);
    else color=blend(view.at(u,v),sample(orig[k].data(),u,v),sm(-.014,.014,diff));
    if(fabs(diff)<.052)color=blend(color,white,.8f*(1-sm(.00055,.0014,abs(diff)))+.11f*sq(1-abs(diff)/.052f));
    put(p,color);
   }
 }
 glints(time,.57f*modeMix,k,pos);
 overlay(W,97,bar[k],0,0);
 auto strip=bar[k].data()+97*W*4;
 for(int i=0;i<W*97;i++,strip+=4){auto p=&frame[3*((H-97)*W+i)];if(strip[3])put(p,blend(col(p),col(strip),strip[3]/255.f));}
 overlay(350,96,mode[k][0],1570,0,1-modeMix);overlay(350,96,mode[k][1],1570,0,modeMix);
 float X=1332+(pos+1)*256.f,Y=H-97+48.f;
 for(int i=1315;i<1859;i++)for(int j=Y-21;j<=Y+21;j++){
  float a=fabsf(i-X),b=fabsf(j-Y),d=hypotf(a,b);RGB color=blend({182,196,213},hue,modeMix);
  if(i>=min(X,1588.f)&&i<=max(X,1588.f)&&b<2)point(i,j,hue,.88);
  if(d<18)point(i,j,color,.2f*(1-d/18));
  point(i,j,color,1-sm(9.3,10.5,a*1.2f+b*.75f));
 }
}
void render(int num){
 float time=num/30.f;int id=(num-144)/288;float v=1;
 if(num<144){cards(false,time);v=.40f+.6f*sm(-.08,.49,time);v*=1-.89f*sm(4.40,4.81,time);}
 else if(num>=1584){float E=(num-1584)/30.f;cards(true,E);v=.52f+.48f*sm(0,.38,E);}
 else{
 float dt=((num-144)%288)/30.f;shot(id,dt);
 v=(.16f+.84f*sm(-.034,.24,dt))*(1-.89f*sm(9.32,9.61,dt));
 }
 if(v<.999f){
  #pragma omp parallel for
  for(int i=0;i<W*H;i++){auto p=&frame[3*i];put(p,blend(black,col(p),v));}
 }
}
int main(int argc,char**argv){
 for(int i=0;i<5;i++){
 orig[i]=readfile(slugs[i]+"/-1.rgb",A*B*3);fld[i]=readfile(slugs[i]+"/field.bin");
 bar[i]=readfile("bar"+to_string(i)+".rgba",W*194*4);
 for(int j=0;j<2;j++)mode[i][j]=readfile("mode"+to_string(i)+"-"+to_string(j)+".rgba",350*96*4);}
 title=readfile("title.rgba",W*H*4);endcard=readfile("end.rgba",W*H*4);
 if(argc>1){
  for(int k=1;k<argc;k++){int n=atoi(argv[k]);render(n);ofstream f("sample"+to_string(n)+".rgb",ios::binary);f.write((char*)frame.data(),frame.size());}
  return 0;
 }
 for(int i=0;i<1800;i++){render(i);if(i%120==0)fprintf(stderr,"%d/1800\n",i);if(fwrite(frame.data(),1,frame.size(),stdout)!=frame.size())return 1;}
}
