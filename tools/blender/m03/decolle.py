# decolle.py : images (affiches, tags, enseignes) sans surface juste derrière elles
import gzip,json,struct,glob,os
import numpy as np
D=os.environ.get('DIST',os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../../dist/assets/m03-nuit')+'/');SEUIL=float(os.environ.get('SEUIL','.09'))
Z={}
for p in sorted(glob.glob(D+'*.bin.gz')):
    b=gzip.open(p).read();n=struct.unpack('<I',b[4:8])[0];Z[os.path.basename(p)[:-7]]=(b,json.loads(b[8:8+n]),8+n)
T=[]
def geo(b,h,base,g):
    P=np.frombuffer(b,'<u2',g['nv']*3,base+g['p']).reshape(-1,3)/65535*np.array(h['ext'])+np.array(h['lo']);I=np.frombuffer(b,'<u4',g['ni'],base+g['i']).reshape(-1,3);return P,I
for z,(b,h,base) in Z.items():
    for g in h['groups']:
        if g.get('t')=='image' or 'p' not in g or 'i' not in g: continue
        try: P,I=geo(b,h,base,g)
        except Exception as e: continue
        T.append(P[I])
T=np.concatenate(T).astype(np.float32);mn,mx=T.min(1),T.max(1);print('triangles',len(T))
for z,(b,h,base) in Z.items():
    for g in h['groups']:
        if g.get('t')!='image': continue
        P,I=geo(b,h,base,g);tr=P[I]
        for k in range(0,len(tr)-1,2):
            q=np.concatenate([tr[k],tr[k+1]]);c=(q.min(0)+q.max(0))/2;N=np.cross(tr[k][1]-tr[k][0],tr[k][2]-tr[k][0]);l=np.linalg.norm(N)
            if l<1e-5: continue
            N/=l;e=q-c;best=[]
            for s in ((0,0),(.6,0),(-.6,0)):
                o=c+(tr[k][0]-c)*s[0]+N*.004;a,f=o,o-N*1.2;lo,hi=np.minimum(a,f)-.001,np.maximum(a,f)+.001
                w=np.where(((mn<=hi)&(mx>=lo)).all(1))[0]
                if not len(w): best.append(9);continue
                A,B,C=T[w,0],T[w,1],T[w,2];E1,E2=B-A,C-A;d=-N;H=np.cross(np.broadcast_to(d,E2.shape),E2);de=(E1*H).sum(1);ok=abs(de)>1e-9;F=np.where(ok,1/np.where(ok,de,1),0);S=o-A;u=F*(S*H).sum(1);Q=np.cross(S,E1);v=F*(Q@d);t=F*(E2*Q).sum(1);m=ok&(u>=-.002)&(v>=-.002)&(u+v<=1.002)&(t>0);best.append(t[m].min() if m.any() else 9)
            if min(best)>SEUIL and g['img'] not in('ciel',): print(z,g['img'],'x %.2f y %.2f z %.2f'%tuple(c),'n',N.round(2),'derrière',[round(float(x),2) for x in best],(q.max(0)-q.min(0)).round(2))
