#include <cstdio>
#include <cmath>
#include <algorithm>
#include <vector>
#include <cstdlib>
using namespace std;
const int W=2796,H=1290,N=W*H;
using B=unsigned char;
using RGB=vector<B>;
float clip(float t){return clamp(t,0.f,1.f);}
struct Luma{
 int w,h; vector<float> data;
 Luma(int a,int b):w(a),h(b),data(a*b){}
 Luma(RGB &a):Luma(W,H){for(int i=0;i<N;i++)data[i]=.26f*a[3*i]+.62f*a[3*i+1]+.12f*a[3*i+2];}
 float get(int x,int y)const{return data[clamp(y,0,h-1)*w+clamp(x,0,w-1)];}
 Luma half()const{Luma r(w/2,h/2);for(int j=0;j<r.h;j++)for(int i=0;i<r.w;i++){int k=2*j*w+2*i;r.data[j*r.w+i]=(data[k]+data[k+1]+data[k+w]+data[k+w+1])*.25f;}return r;}
 float bil(float x,float y)const{
 x=clamp(x,0.f,w-1.01f);y=clamp(y,0.f,h-1.01f);int i=x,j=y,k=i+w*j;float u=x-i,v=y-j;
 return (1-v)*(data[k]+u*(data[k+1]-data[k]))+v*(data[k+w]+u*(data[k+w+1]-data[k+w]));}
};
struct F{float x,y,score;};
const int S=10,M=154,T=129;
F flow[T][M];
F findmatch(const Luma& a,const Luma& b,int x,int y,int ox,int oy,int r,int step,int stride){
 float tmp[64];int c=0;
 float sa=0,aa=0;
 for(int j=-4;j<4;j++)for(int i=-4;i<4;i++){float q=a.get(x+i*stride,y+j*stride);tmp[c++]=q;sa+=q;aa+=q*q;}
 float cost[35][35];int ix=0,iy=0;float best=-1e6f;
 aa=aa-sa*sa/64;
 for(int dy=-r;dy<=r;dy++)for(int dx=-r;dx<=r;dx++){
 int X=x+ox+dx*step,Y=y+oy+dy*step;
 if(X<4*stride||X+4*stride>=b.w||Y<4*stride||Y+4*stride>=b.h){cost[dy+r][dx+r]=-2;continue;}
 float sb=0,bb=0,ab=0;
 for(int j=0;j<8;j++){auto p=&b.data[(Y+(j-4)*stride)*b.w+X-4*stride];for(int i=0;i<8;i++){
 float q=p[i*stride];sb+=q;bb+=q*q;ab+=tmp[j*8+i]*q;}}
 float v=(ab-sa*sb/64)/sqrtf(max(0.f,aa)*max(0.f,bb-sb*sb/64)+10000.f);
 v-=.0005f*(dx*dx+dy*dy);
 cost[dy+r][dx+r]=v;
 if(v>best){best=v;ix=dx;iy=dy;}
 }
 auto sub=[&](float l,float u){return .5f*(u-l)/(2*best-u-l+.0001f);};
 float fx=ix,fy=iy;
 if(abs(ix)<r)fx+=sub(cost[iy+r][ix+r-1],cost[iy+r][ix+r+1]);
 if(abs(iy)<r)fy+=sub(cost[iy+r-1][ix+r],cost[iy+r+1][ix+r]);
 return {ox+fx*step,oy+fy*step,best};
}
Luma detail(const Luma& a){
 Luma out(W,H);
 #pragma omp parallel for
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
 float v=a.get(i,j),p=0;
 for(int b=-1;b<=1;b++)for(int c=-1;c<=1;c++)p+=a.get(i+c,j+b)*(b?1:2)*(c?1:2);
 out.data[j*W+i]=v-p/16.f;
 }return out;
}
int main(int argc,char**argv){
 RGB a(N*3),b(N*3);
 FILE* f=fopen("hd/ref.rgb","rb");if(fread(b.data(),1,N*3,f)!=N*3)return 1;fclose(f);
 auto ref=Luma(b),r2=ref.half(),r4=r2.half(),r8=r4.half(),rd=detail(ref);
 f=fopen("hd/seq.rgb","rb");int start=atoi(argv[1]);fseek(f,start*N*3,SEEK_SET);
 for(int n=start;n<atoi(argv[2]);n++){
 if(fread(a.data(),1,N*3,f)!=N*3)return 2;
 auto cur=Luma(a),c2=cur.half(),c4=c2.half(),c8=c4.half(),cd=detail(cur);
 F anchor=findmatch(c4,r4,334,102,0,0,16,1,3);
 #pragma omp parallel for schedule(dynamic)
 for(int j=0;j<T;j++)for(int i=0;i<M;i++){
 int x=660+i*S,y=j*S;
 if(y<40||y>1244) {flow[j][i]={0,0,0};continue;}
 int u=roundf(anchor.x),v=roundf(anchor.y);
 if(x<1200||x>1500||y>526||y<250){auto p=findmatch(c8,r8,x/8,y/8,0,0,9,2,1);u=roundf(2*p.x);v=roundf(2*p.y);}
 auto p=findmatch(c4,r4,x/4,y/4,u,v,4,1,1);
 p=findmatch(c2,r2,x/2,y/2,roundf(p.x*2),roundf(p.y*2),3,1,1);
 p=findmatch(cur,ref,x,y,roundf(p.x*2),roundf(p.y*2),3,1,2);
 flow[j][i]=p;
 }
 int hits=0;
 #pragma omp parallel for reduction(+:hits)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
 int k=y*W+x;
 float fine=cd.data[k],refine=0;
 if(x>=672&&x<2172&&y>48&&y<1240){
 int i=(x-660)/S,j=y/S;float u=(x-660-i*S)/float(S),v=(y-j*S)/float(S);
 float dx=0,dy=0,w=0;
 for(int b=0;b<2;b++)for(int d=0;d<2;d++){
 F m=flow[j+b][i+d];float q=(b?v:1-v)*(d?u:1-u)*clip((m.score-.69f)*4.4f);
 w+=q;dx+=q*m.x;dy+=q*m.y;
 }
 if(w>.08f){
 float X=x+dx/w,Y=y+dy/w;
 float dev=0,bias=0;
 for(int s=-2;s<=2;s+=2)for(int t=-2;t<=2;t+=2){
 float e=cur.data[k+s*W+t]-ref.bil(X+t,Y+s);bias+=e;dev+=e*e;}
 float diff=max(0.f,dev/9-bias*bias/81);
 float conf=w*clip((w-.08f)*3.f)*clip(1.f-diff/520.f)*clip(1.f-fabsf(bias)/630.f);
 float hf=rd.bil(X,Y);
 if(fine*hf>=0){refine=conf*clamp(hf-1.18f*fine,-17.f,17.f)*.97f;
 float mask=clip((1.0f-powf((x-1335.f)/143,2)-powf((y-399.f)/151,2))*4);
 if(mask>0.f && conf>.18f){
 float mid=0.f,curmid=0.f;
 for(int p=-3;p<=3;p+=3)for(int q=-3;q<=3;q+=3){
 mid+=ref.bil(X+p,Y+q);
 curmid+=cur.data[k+q*W+p];
 }
 float e=ref.bil(X,Y)-mid/9-(cur.data[k]-curmid/9);
 refine+=mask*conf*clamp(.70f*e-.9f*refine,-10.f,10.f);
 }
if(conf>.45f)hits++;}
 }
 }
 float d=clamp(.43f*fine,-8.f,8.f)+refine;
 for(int z=0;z<3;z++)a[3*k+z]=clamp(a[3*k+z]+d+.5f,0.f,255.f);
 }
 if(n%5==0||n==26)fprintf(stderr,"%d face offset %.1f %.1f confidence %.3f matched %d\n",n,anchor.x*4,anchor.y*4,anchor.score,hits);
 fwrite(a.data(),1,a.size(),stdout);
 }
}
