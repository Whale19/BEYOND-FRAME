#include <cstdio>
#include <cmath>
#include <algorithm>
using namespace std;
const int w=700,h=323;unsigned char f[850][h][w];
int pts[][5]={{413,76,20,22,40},{113,238,33,14,104},{272,125,30,31,100},{91,122,33,28,40},{255,42,20,15,64},{484,115,24,20,60}};
int res[850][12];
int main(){int n=fread(f,w*h,850,stdin);
#pragma omp parallel for schedule(dynamic)
for(int i=0;i<n;i++)for(int k=0;k<6;k++){
 auto [x,y,a,b,r]=pts[k];double best=-2;int bx=0,by=0;
 for(int step:{4,2,1}){
 int xx=bx,yy=by,d=step==4?r:step*3;
 for(int u=xx-d;u<=xx+d;u+=step)for(int v=yy-d;v<=yy+d;v+=step){
 if(x+u-a<0||x+u+a>=w||y+v-b<0||y+v+b>=h)continue;
 double X=0,Y=0,XX=0,YY=0,XY=0;int count=0;
 for(int j=y-b;j<y+b;j+=step)for(int l=x-a;l<x+a;l+=step){
 double t=f[0][j][l],q=f[i][j+v][l+u];X+=t;Y+=q;XX+=t*t;YY+=q*q;XY+=t*q;count++;}
 double s=(count*XY-X*Y)/sqrt((count*XX-X*X)*(count*YY-Y*Y)+1.);
 if(s>best){best=s;bx=u;by=v;}
 }
 best=-2;
 }
 res[i][2*k]=bx;res[i][2*k+1]=by;
}
for(int i=0;i<n;i++){printf("%3d",i);for(int j:res[i])printf("%4d",j);puts("");}}
