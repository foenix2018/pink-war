// Pink Wars | original animated volume for billows, soot and dust.
// g++ -O3 -std=c++17 -fopenmp bake.cpp -o /tmp/bake && /tmp/bake > /tmp/atlas.rgba
// ffmpeg -y -f rawvideo -pix_fmt rgba -s 1280x640 -i /tmp/atlas.rgba -frames:v 1 -c:v libwebp -quality 91 ../../dist/assets/fx/billow.webp
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdint>
using namespace std;
constexpr int N=160, W=N*8, H=N*4;
static uint8_t rgba[H][W][4];
static float field[64*64*64];
float sat(float v){return clamp(v,0.f,1.f);}
float smooth(float v){v=sat(v);return v*v*(3-2*v);}
float mix(float a,float b,float t){return a+t*(b-a);}
struct P{
 float x,y,z;
 P operator+(P b) const {return {x+b.x,y+b.y,z+b.z};}
 P operator*(float s) const {return {x*s,y*s,z*s};}
 float len() const {return sqrtf(x*x+y*y+z*z);}
};
float noise(P p){
 int i=floorf(p.x),j=floorf(p.y),k=floorf(p.z);
 float u=smooth(p.x-i),v=smooth(p.y-j),w=smooth(p.z-k);
 auto line=[&](int a,int b){
  int row=((a&63)<<6)+((b&63)<<12);
  return mix(field[row+(i&63)],field[row+((i+1)&63)],u);
 };
 return mix(mix(line(j,k),line(j+1,k),v),mix(line(j,k+1),line(j+1,k+1),v),w);
}
float fbm(P p){
 float sum=0,amp=.58;
 for(int k=0;k<6;k++){
  sum+=amp*noise(p);
  p={p.y*1.72f-p.z*1.12f,p.z*1.72f+p.y*1.12f,p.x*2.05f};
  amp*=.51;
 }
 return sum;
}
void bake(int frame){
 const float t=frame/31.f;
 for(int j=0;j<N;j++)for(int i=0;i<N;i++){
  const float x=(i+.5f)*2/N-1,y=1-(j+.5f)*2/N;
  if(x*x+y*y>=.99f)continue;
  P c{};float a=0;
  for(int s=0;s<68&&a<.995;s++){
   const float z=1-(s+.5f)/34;
   P p{x,y,z};float r=p.len();
   if(r>.99)continue;
   // A rolling outer layer curls down as the hotter centre rises.
   const float rad=sqrtf(x*x+z*z),lift=t*(.51f-.86f*rad);
   P q={x*(1+.52f*y*t),y-lift,z*(1+.52f*y*t)};
   q=q*3.35f+P{12,5,t*.68f};
   P warp={noise(q+P{1,2,3}),noise(q+P{9,7,5}),noise(q+P{3,5,8})};
   const float n=fbm(q+warp*.56f);
   const float curl=fbm(p*8.6f+P{12,6-t*2,4}+warp*.5f);
   float mass=.67f-r+.31f*n+.12f*curl+.085f*warp.y;
   float density=smooth(mass*5.f)*smooth((1-r)*9);
   if(density<.001)continue;
   float flame=1.36f-r*.87f-t*1.24f+.84f*n+warp.z*.24f+.53f*curl-y*.13f;
   const float hot=smooth((flame-.01f)*1.95f);
   const float soot=(.105f+.33f*sat(.4f+y*.52f+z*.20f+.42f*curl+.45f*n))*(.64f+.42f*smooth(1-mass*2));
   P smoke{soot,soot*.985f,soot*1.01f};
   P fire{.55f+smooth(flame*1.85f)*.63f,.06f+smooth((flame-.16f)*1.16f),.018f+smooth((flame-.42f)*1.2f)};
   P color=smoke*(1-hot)+fire*hot;
   float weight=(1-a)*density*(.24f+.15f*(1-hot));
   c=c+color*weight;a+=weight;
  }
  if(a<.003)continue;
  auto pixel=rgba[j+(frame/8)*N][i+(frame%8)*N];
  pixel[0]=255*sat(c.x/a);pixel[1]=255*sat(c.y/a);pixel[2]=255*sat(c.z/a);pixel[3]=255*sat(a);
 }
}
int main(){
 uint32_t seed=3531;
 for(auto& n:field){seed=seed*1664525u+1013904223u;n=seed/2147483648.f-1;}
 #pragma omp parallel for num_threads(2)
 for(int f=0;f<32;f++)bake(f);
 fwrite(rgba,1,sizeof rgba,stdout);
}
