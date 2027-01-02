# mise à l'échelle réelle et rangement des îlots : px par mètre uniforme
import pickle,numpy as np,sys
from ajuste import *
d=pickle.load(open('uv0.pkl','rb'));V,F,W,gn,J=charge('m');P=np.load('fit-uni.npz')['P']
def aire(p):return sum(np.linalg.norm(np.cross(p[i]-p[0],p[i+1]-p[0])) for i in range(1,len(p)-1))/2
def aire2(p):return abs(sum(np.cross(np.r_[p[i]-p[0],0],np.r_[p[i+1]-p[0],0])[2] for i in range(1,len(p)-1)))/2
R={}
for part in d:
    D=d[part];I=D['isl'];out=[None]*len(D['uv']);L=[]
    for k in range(I.max()+1):
        q=np.where(I==k)[0];a3=sum(aire(P[F[D['f'][i]]]) for i in q);a2=sum(aire2(D['uv'][i]) for i in q);s=(a3/a2)**.5
        U=np.concatenate([D['uv'][i] for i in q])*s;Z=np.concatenate([P[F[D['f'][i]],2] for i in q])
        # redressement : v croît avec z
        c=np.polyfit(U[:,0]-U[:,0].mean(),Z-Z.mean(),1)[0],np.linalg.lstsq(np.c_[U-U.mean(0),np.ones(len(U))],Z,rcond=None)[0][:2]
        g=c[1]/np.linalg.norm(c[1]);Ro=np.array([[g[1],-g[0]],[g[0],g[1]]]);U2=U@Ro.T;lo=U2.min(0);hi=U2.max(0);xm=np.mean([P[F[D['f'][i]],0].mean() for i in q]);ym=np.mean([P[F[D['f'][i]],1].mean() for i in q])
        j=0
        for i in q:n=len(D['uv'][i]);out[i]=U2[j:j+n]-lo;j+=n
        L.append((k,(hi-lo).round(3).tolist(),round(xm,2),round(ym,2)))
    print(part,L);R[part]=dict(f=D['f'],uv=out,isl=I,dim=L)
pickle.dump(R,open('uv1.pkl','wb'))
