#include <cmath>
#include <algorithm>
#include <cstdio>
using namespace std;
const int w=700,h=323,n=49,X=70,Y=32;
unsigned char frames[n][h][w],data[n-1][Y+1][X+1][2];
float raw[n-1][Y+1][X+1][2];
int main(){
 fseek(stdin,0*w*h,SEEK_SET);
 if(fread(frames,w*h,10,stdin)!=10)return 1; fseek(stdin,11*w*h,SEEK_SET);if(fread(frames+10,w*h,n-10,stdin)!=n-10)return 1;
 #pragma omp parallel for schedule(dynamic)
 for(int f=0;f<n-1;f++){
 auto &a=frames[f],&b=frames[f+1];
 for(int j=0;j<=Y;j++)for(int i=0;i<=X;i++){
 int x=clamp(i*10,18,w-19),y=clamp(j*10,16,h-17);
 float scores[15][21],best=1e10f;int bx=0,by=0;
 for(int v=-7;v<=7;v++)for(int u=-10;u<=10;u++){
 int sum=0,tot=0;
 for(int dy=-7;dy<=7;dy+=2)for(int dx=-7;dx<=7;dx+=2){
 int d=int(a[y+dy][x+dx])-int(b[y+dy+v][x+dx+u]);d=clamp(d,-38,38);
 sum+=d;tot+=d*d;
 }
 float cost=tot/64.f-.87f*sum*sum/4096.f+.44f*(u*u+v*v);
 scores[v+7][u+10]=cost;
 if(cost<best){best=cost;bx=u;by=v;}
 }
 auto sub=[&](float l,float r){return .5f*(l-r)/(l+r-2*best+.001f);};
 raw[f][j][i][0]=bx+(abs(bx)<10?sub(scores[by+7][bx+9],scores[by+7][bx+11]):0);
 raw[f][j][i][1]=by+(abs(by)<7?sub(scores[by+6][bx+10],scores[by+8][bx+10]):0);
 }}
 for(int f=0;f<n-1;f++)for(int j=0;j<=Y;j++)for(int i=0;i<=X;i++)for(int k=0;k<2;k++){
 float vals[9];int m=0;
 for(int v=-1;v<=1;v++)for(int u=-1;u<=1;u++)vals[m++]=raw[f][clamp(j+v,0,Y)][clamp(i+u,0,X)][k];
 sort(vals,vals+9);float val=vals[4]*.72f+clamp(vals[4]+.5f*(raw[f][j][i][k]-vals[4]),vals[3]-1,vals[5]+1)*.28f;
 data[f][j][i][k]=round(128+val*12);
 }
 fwrite(data,1,sizeof data,stdout);
}
