#define main offline_main
#include "../film.cpp"
#undef main
int main(){
 prepare();
 for(int i=0;i<6;i++){
  vector<Byte> a(N*4);
  for(int j=0;j<N;j++){
   Vec c=tex[i][j];
   if(c[3]<.002)continue;
   for(int k=0;k<3;k++)a[4*j+k]=Byte(clamp(c[k]/c[3]+.5f,0.f,255.f));
   a[4*j+3]=Byte(clamp(c[3]*255+.5f,0.f,255.f));
  }
  fwrite(a.data(),1,a.size(),stdout);
 }
 return 0;
}
