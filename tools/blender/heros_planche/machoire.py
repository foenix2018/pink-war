# LYLU : arête de la mâchoire relevée en 3D sur les deux vues de la planche ; dessous du menton et cou construits à partir d'elle
import numpy as np
from scipy.interpolate import PchipInterpolator as PI
ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
ZC=977.;NV=19   # NV rangs, dont le premier rentre sous la peau du visage (aucun jour)
_W=PI([439.9,465,480.9,502.4,516.7,570.1,616],[434,456,466.4,483,491,527.5,573.4])
P=np.array([(x,_W(y)-3,z) for x,y,z in [(0,565,827),(26,563.5,831),(44,559,843),(59,552,856),(73,540,877),(89,523,903),(101,504,925),(111,480,945)]],float)   # menton -> angle
_ph=np.degrees(np.arctan2(P[:,0],ZC-P[:,2]));_r=np.hypot(P[:,0],ZC-P[:,2])
_ph2=np.r_[_ph,84,94,104,118,134,180];_y2=np.r_[P[:,1],469,476,488,508,530,540];_r2=np.r_[_r,113.5,110.]
class Cou:
    def __init__(s,H):
        a=np.linspace(0,1,361);Y=np.linspace(455,674,74);s.Y=Y;s.F=np.arange(-180,181,2.);G=[]
        for y in Y:
            q=H.anneau(a,np.full(361,y));f=np.degrees(np.arctan2(q[:,0],ZC-q[:,2]));r=np.hypot(q[:,0],ZC-q[:,2]);o=np.argsort(f);f,r=f[o],r[o];G.append(np.interp(s.F,np.r_[f-360,f,f+360],np.r_[r,r,r]))
        s.G=np.array(G)
        from scipy.interpolate import RegularGridInterpolator as RG
        s._rn=RG((Y,s.F),s.G,bounds_error=False,fill_value=None)
        s.yr=PI(np.r_[-_ph2[1:4][::-1],_ph2],np.r_[_y2[1:4][::-1],_y2]);f_=np.r_[_ph2];rr=np.r_[_r2,[s.rn(f,y).item() for f,y in zip(_ph2[len(_r2):],_y2[len(_r2):])]]
        s.rr=PI(np.r_[-f_[1:4][::-1],f_],np.r_[rr[1:4][::-1],rr])
    def rn(s,f,y):return s._rn(np.stack(np.broadcast_arrays(np.clip(y,455,674),f),-1))
    def arete(s,f):f=np.abs(f);return s.rr(f),s.yr(f)
    def gorge(s,a,b):
        f=360*(np.asarray(a,float)-.5);b=(np.asarray(b,float)*(NV-1)-1)/(NV-2);repli=b<-1e-6;b=np.clip(b,0,1);r0,y0=s.arete(f);af=np.abs(f);D=np.interp(af,[0,30,60,90,118,134,180],[32,38,52,50,24,14,12]);y1=y0+D;r1=s.rn(f,y1);e=np.clip(r0-r1,0,None)
        L=7.5;P0=(r0,y0);P1=(r0-.42*L*ss(0,6,e),y0+.9*np.minimum(L,D*.3));P2=(r1+np.interp(af,[0,40,75,120],[.08,.12,.42,.42])*e,y0+np.interp(af,[0,40,70,100],[.30,.34,.42,.6])*D);u=np.clip(b/.45,0,1)
        B=lambda k:(1-u)**3*P0[k]+3*u*(1-u)**2*P1[k]+3*u*u*(1-u)*P2[k]+u**3*(r1,y1)[k]
        y=B(1);r=B(0);v=np.clip((b-.45)/.55,0,1);yb=y1+(672-y1)*v;bas=b>.45;y=np.where(bas,yb,y);r=np.where(bas,s.rn(f,yb),r);r=np.where(repli,r0-5.,r);y=np.where(repli,y0-4,y);f=np.radians(f);return np.stack([r*np.sin(f),y,ZC-r*np.cos(f)],1)
    def pose(s,U,T,oreille):
        """coupe la tête à l'arête, y amène le bord, étale le déplacement ; rend U et les triangles gardés"""
        U=U.copy();f=np.degrees(np.arctan2(U[:,0],ZC-U[:,2]));r=np.hypot(U[:,0],ZC-U[:,2]);r0,y0=s.arete(f);y=U[:,1];dessous=(y>y0-26)&(r<r0-9-.35*np.clip(y0-y,0,None))&(np.abs(f)<78)
        haut=(y<y0-.5)&~dessous;g=haut[T].all(1);E=np.sort(np.concatenate([T[g][:,[0,1]],T[g][:,[1,2]],T[g][:,[2,0]]]),1);e,c=np.unique(E,axis=0,return_counts=True);bd=np.unique(e[c==1]);bd=bd[(y[bd]>y0[bd]-40)&~oreille[bd]&(r[bd]>60)]
        print('arête : bord',len(bd),'sommets, écart rayon',np.abs(r0-r)[bd].mean().round(1),np.abs(r0-r)[bd].max().round(1),'hauteur',(y0-y)[bd].mean().round(1),(y0-y)[bd].max().round(1))
        V={};[(V.setdefault(i,[]).append(j),V.setdefault(j,[]).append(i)) for i,j in e[c==1] if i in set(bd) and j in set(bd)]
        l=[int(bd[np.argmin(np.abs(f[bd]))])];l.append(V[l[0]][0])   # bord parcouru dans l'ordre : angles régularisés, plus de triangles retournés
        while True:
            n_=[j for j in V[l[-1]] if j not in l]
            if not n_:break
            l.append(n_[0])
        l=np.array(l);print('boucle',len(l),'/',len(bd));q_=np.degrees(np.unwrap(np.radians(f[l])));sg=np.sign(q_[-1]-q_[0]);q_=q_*sg
        for _ in range(6):q_=.5*q_+.25*(np.r_[q_[-1]-360,q_[:-1]]+np.r_[q_[1:],q_[0]+360])
        q_=np.maximum.accumulate(q_+np.arange(len(q_))*1e-3);f[l]=((q_*sg+180)%360)-180;r0,y0=s.arete(f)
        k=np.arange(-180,181,5.);B=lambda q:np.array([np.average(q[bd],weights=np.exp(-.5*(((f[bd]-a+180)%360-180)/5.)**2)+1e-9) for a in k]);dr=np.interp(f,k,B(r0-r));dy=np.interp(f,k,B(y0-y));h=np.clip(y0-y,0,None)
        m=haut&~oreille;w=np.where(m,1-ss(0,46,h),0);wy=np.where(m,1-ss(0,26,h),0);r=r+dr*w;y=y+dy*wy;r[bd]=r0[bd];y[bd]=y0[bd];F=np.radians(f);U=np.stack([np.where(m,r*np.sin(F),U[:,0]),np.where(m,y,U[:,1]),np.where(m,ZC-r*np.cos(F),U[:,2])],1)
        s.bord=bd
        n=len(U);dg=np.maximum(np.bincount(e.ravel(),minlength=n),1)[:,None];wl=np.where(m,ss(-1,5,h)*(1-ss(30,52,h)),0)*(U[:,2]>0);wl*=1-(1-ss(36,56,np.abs(U[:,0])))*(1-ss(500,508,U[:,1]));wl[bd]=0;wl=wl[:,None]
        for i in range(36):
            q=np.zeros_like(U);np.add.at(q,e[:,0],U[e[:,1]]);np.add.at(q,e[:,1],U[e[:,0]]);U=U+(q/dg-U)*wl*(.55 if i%2==0 or i>28 else -.5)
        return U,g
