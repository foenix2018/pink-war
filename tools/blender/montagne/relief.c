// Calculs lourds du massif : bruit, ruissellement, éboulis, tracé des pistes, lumière. gcc -O3 -march=native -fopenmp -shared -fPIC
#include <math.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
static inline float L(float a,float b,float t){return a+(b-a)*t;}
static inline uint32_t H(int x,int y,int s){uint32_t h=(uint32_t)x*374761393u+(uint32_t)y*668265263u+(uint32_t)s*2147483647u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static inline float gr(int x,int y,int s,float dx,float dy){float a=(H(x,y,s)&65535)*9.58737992e-5f;return cosf(a)*dx+sinf(a)*dy;}
static float per(float x,float y,int s){int i=(int)floorf(x),j=(int)floorf(y);float a=x-i,b=y-j,u=a*a*a*(a*(a*6-15)+10),v=b*b*b*(b*(b*6-15)+10);
 return 1.5f*L(L(gr(i,j,s,a,b),gr(i+1,j,s,a-1,b),u),L(gr(i,j+1,s,a,b-1),gr(i+1,j+1,s,a-1,b-1),u),v);}
// mode 0 : fbm ; 1 : crêtes
void bruit(const float*x,const float*y,float*o,int n,int oct,int s,int mode){
 #pragma omp parallel for
 for(int k=0;k<n;k++){float f=1,a=.5f,r=0,w=1;for(int q=0;q<oct;q++){float p=per(x[k]*f,y[k]*f,s+q*17);if(mode){p=1-fabsf(p);p*=p;p*=w;w=p*1.8f;if(w>1)w=1;}r+=p*a;f*=2.03f;a*=.5f;}o[k]=r;}}
static uint64_t R;static inline float rnd(void){R^=R<<13;R^=R>>7;R^=R<<17;return (R>>40)/16777216.f;}
// gouttes : chacune descend la pente, arrache et dépose ; dur[] freine l'arrachement
void gouttes(float*h,const float*dur,int n,int N,int graine){R=88172645463325252ull+graine*7919;const int r=3;float W[49],S=0;for(int j=-r;j<=r;j++)for(int i=-r;i<=r;i++){float w=r+.5f-sqrtf(i*i+j*j);if(w<0)w=0;W[(j+r)*7+i+r]=w;S+=w;}for(int i=0;i<49;i++)W[i]/=S;
 for(int k=0;k<N;k++){float x=4+rnd()*(n-9),y=4+rnd()*(n-9),dx=0,dy=0,v=1,e=1,s=0;
  for(int t=0;t<90;t++){int i=x,j=y;float a=x-i,b=y-j;float*q=h+j*n+i;float gx=(q[1]-q[0])*(1-b)+(q[n+1]-q[n])*b,gy=(q[n]-q[0])*(1-a)+(q[n+1]-q[1])*a,h0=L(L(q[0],q[1],a),L(q[n],q[n+1],a),b);
   dx=dx*.06f-gx*.94f;dy=dy*.06f-gy*.94f;float l=sqrtf(dx*dx+dy*dy);if(l<1e-6f)break;dx/=l;dy/=l;float X=x+dx,Y=y+dy;if(X<4||Y<4||X>n-5||Y>n-5)break;
   int I=X,J=Y;float A=X-I,B=Y-J;float*Q=h+J*n+I;float d=L(L(Q[0],Q[1],A),L(Q[n],Q[n+1],A),B)-h0,c=fminf(fmaxf(-d,.01f),2.5f)*v*e*3.4f;
   if(s>c||d>0){float z=d>0?fminf(d,s):(s-c)*.3f;s-=z;q[0]+=z*(1-a)*(1-b);q[1]+=z*a*(1-b);q[n]+=z*(1-a)*b;q[n+1]+=z*a*b;}
   else{float z=fminf(fminf((c-s)*.28f,-d*.55f),.30f)*dur[j*n+i];for(int m=-r;m<=r;m++)for(int p=-r;p<=r;p++)h[(j+m)*n+i+p]-=z*W[(m+r)*7+p+r];s+=z;}
   v=sqrtf(fmaxf(.01f,v*v-d*.8f));if(v>7)v=7;e*=.985f;x=X;y=Y;}}}
// éboulis : la pente ne dépasse pas tal[] (différence de hauteur entre voisins)
void eboulis(float*h,const float*tal,int n,int it){float*o=malloc(n*n*4);for(int k=0;k<it;k++){memset(o,0,n*n*4);for(int j=1;j<n-1;j++)for(int i=1;i<n-1;i++){int c=j*n+i,m=0;float D=0;static const int X[8]={1,-1,0,0,1,1,-1,-1},Y[8]={0,0,1,-1,1,-1,1,-1};for(int q=0;q<8;q++){int e=c+Y[q]*n+X[q];float d=h[c]-h[e]-tal[c]*(q>3?1.414f:1);if(d>D){D=d;m=e;}}if(D>0){o[c]-=D*.25f;o[m]+=D*.25f;}}for(int c=0;c<n*n;c++)h[c]+=o[c];}free(o);}
// piste : plus court chemin où la pente en long et en travers coûte cher. Rend le nombre de points écrits dans P (indices, de l'arrivée au départ)
typedef struct{float f;int k;}No;static No*T;static int nt;
static void pousse(float f,int k){int i=nt++;while(i){int p=(i-1)/2;if(T[p].f<=f)break;T[i]=T[p];i=p;}T[i]=(No){f,k};}
static No tire(void){No r=T[0],x=T[--nt];int i=0;for(;;){int c=2*i+1;if(c>=nt)break;if(c+1<nt&&T[c+1].f<T[c].f)c++;if(T[c].f>=x.f)break;T[i]=T[c];i=c;}T[i]=x;return r;}
int piste(const float*h,const float*interdit,int n,float pas,int a,int b,float g0,int*P){float*g=malloc(n*n*4);int*pr=malloc(n*n*4);T=malloc(sizeof(No)*n*n*24);nt=0;for(int i=0;i<n*n;i++){g[i]=1e30f;pr[i]=-1;}
 static const int X[16]={1,-1,0,0,1,1,-1,-1,2,2,-2,-2,1,1,-1,-1},Y[16]={0,0,1,-1,1,-1,1,-1,1,-1,1,-1,2,-2,2,-2};int bx=b%n,by=b/n;g[a]=0;pousse(0,a);
 while(nt){No u=tire();int k=u.k,x=k%n,y=k/n;if(k==b)break;if(u.f>g[k]+hypotf(x-bx,y-by)*pas+1e-2f)continue;for(int q=0;q<16;q++){int i=x+X[q],j=y+Y[q];if(i<3||j<3||i>n-4||j>n-4)continue;int e=j*n+i;float l=hypotf(X[q],Y[q])*pas,p=fabsf(h[e]-h[k])/l/g0,tx=-Y[q]*pas/l,ty=X[q]*pas/l;int ii=i+(int)roundf(tx*2),jj=j+(int)roundf(ty*2),i2=i-(int)roundf(tx*2),j2=j-(int)roundf(ty*2);float t=fabsf(h[jj*n+ii]-h[j2*n+i2])/(4*pas);
   float c=l*(1+p*p*p*p*3+t*t*6+interdit[e]);if(g[k]+c<g[e]){g[e]=g[k]+c;pr[e]=k;pousse(g[e]+hypotf(i-bx,j-by)*pas,e);}}}
 int m=0;for(int k=b;k>=0;k=pr[k])P[m++]=k;free(g);free(pr);free(T);return m;}
static inline float lit(const float*h,int n,float x,float y){if(x<0)x=0;if(y<0)y=0;if(x>n-1.001f)x=n-1.001f;if(y>n-1.001f)y=n-1.001f;int i=x,j=y;float a=x-i,b=y-j;const float*q=h+j*n+i;return L(L(q[0],q[1],a),L(q[n],q[n+1],a),b);}
// soleil : visibilité avec pénombre, relief (H) et couvert forestier (C : hauteur ; D : opacité par mètre)
void soleil(const float*h,const float*c,const float*d,int n,float pas,const float*S,float haut,float*o){float l=hypotf(S[0],S[2]),dx=S[0]/l,dy=S[2]/l,m=S[1]/l;
 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<n;j++)for(int i=0;i<n;i++){float y0=h[j*n+i]+haut,v=1,t=1;for(float s=.7f;s<900/pas;s*=1.018f,s+=.45f){float x=i+dx*s,y=j+dy*s;if(x<0||y<0||x>n-1||y>n-1)break;float r=y0+m*s*pas,g=lit(h,n,x,y),q=(r-g)/(s*pas*.022f+.25f)+.5f;if(q<v){v=q;if(v<=0)break;}if(c){float b=lit(c,n,x,y);if(r<g+b&&r>g+b*.12f)t*=expf(-lit(d,n,x,y)*(.018f*s+.45f)*pas);}if(r>330)break;}if(v<0)v=0;o[j*n+i]=v*v*(3-2*v)*t;}}
// ciel : part de voûte libre, 16 directions
void ciel(const float*h,int n,float pas,float*o){
 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<n;j++)for(int i=0;i<n;i++){float y0=h[j*n+i],S=0;for(int k=0;k<16;k++){float a=k*.392699f+.1f,dx=cosf(a),dy=sinf(a),t=0;for(float s=1;s<260/pas;s*=1.32f){float x=i+dx*s,y=j+dy*s;if(x<0||y<0||x>n-1||y>n-1)break;float q=(lit(h,n,x,y)-y0)/(s*pas);if(q>t)t=q;}S+=1/(1+t*t);}o[j*n+i]=S/16;}}
// chaînes de montagnes : soulèvement U et incision par l'eau drainée (loi E = K·A^m·pente, résolue de l'aval vers l'amont). fixe[] garde son altitude
void fleuves(float*h,const float*U,const unsigned char*fixe,int n,float pas,float K,float dt,int it){
 int M=n*n;int*rec=malloc(M*4),*ord=malloc(M*4);float*A=malloc(M*4),*f=malloc(M*4);unsigned char*vu=malloc(M);T=malloc(sizeof(No)*(M+8));static const int X[8]={1,-1,0,0,1,1,-1,-1},Y[8]={0,0,1,-1,1,-1,1,-1};
 for(int k=0;k<it;k++){nt=0;memset(vu,0,M);for(int i=0;i<M;i++)if(fixe[i]){vu[i]=1;rec[i]=i;f[i]=h[i];pousse(h[i],i);}
  int m=0;while(nt){No q=tire();int c=q.k,x=c%n,y=c/n;ord[m++]=c;
   if(!fixe[c]){float D=0;for(int p=0;p<8;p++){int a=x+X[p],b=y+Y[p];if(a<0||b<0||a>=n||b>=n)continue;int e=b*n+a;if(vu[e]!=2)continue;float d=(f[c]-f[e])/(p>3?1.41421f:1);if(d>D){D=d;rec[c]=e;}}}
   vu[c]=2;for(int p=0;p<8;p++){int a=x+X[p],b=y+Y[p];if(a<0||b<0||a>=n||b>=n)continue;int e=b*n+a;if(vu[e])continue;vu[e]=1;rec[e]=c;f[e]=fmaxf(h[e],f[c]+1e-3f);pousse(f[e],e);}}
  for(int i=0;i<M;i++)A[i]=pas*pas;for(int i=m-1;i>=0;i--){int c=ord[i];if(rec[c]!=c)A[rec[c]]+=A[c];}
  for(int i=0;i<m;i++){int c=ord[i],r=rec[c];if(r==c)continue;int dg=(c%n!=r%n)&&(c/n!=r/n);float F=K*dt*sqrtf(A[c])/(pas*(dg?1.41421f:1));h[c]=(h[c]+U[c]*dt+F*h[r])/(1+F);}}
 free(rec);free(ord);free(A);free(f);free(vu);free(T);T=0;}
