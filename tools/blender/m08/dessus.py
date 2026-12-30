# dessus.py [retire] : affiches, enseignes et graffitis qui se chevauchent dans le même plan ; « retire » efface le tag de rideau en trop
import os
import sys,gzip,json,struct,glob,os
import numpy as np
D=os.environ.get('DIST',os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../../dist/assets/m03-nuit')+'/');RET='retire' in sys.argv
def lire(p):
    b=bytearray(gzip.open(p).read());n=struct.unpack('<I',b[4:8])[0];return b,json.loads(b[8:8+n]),8+n
Q=[];Z={}
for p in sorted(glob.glob(D+'*.bin.gz')):
    z=os.path.basename(p)[:-7];b,h,base=lire(p);Z[z]=(p,b,h,base,[])
    for gi,g in enumerate(h['groups']):
        if g.get('t')!='image': continue
        P=np.frombuffer(b,'<u2',g['nv']*3,base+g['p']).reshape(-1,3)/65535*np.array(h['ext'])+np.array(h['lo']);I=np.frombuffer(b,'<u4',g['ni'],base+g['i']).reshape(-1,3)
        # quadrilatères : triangles reliés
        L={i:i for i in range(len(P))}
        def c(i):
            while L[i]!=i: i=L[i]
            return i
        for a,b_,d in I: L[c(b_)]=c(a);L[c(d)]=c(a)
        G={}
        for i in range(len(P)): G.setdefault(c(i),[]).append(i)
        for ids in G.values():
            q=P[ids];n=np.cross(q[1]-q[0],q[2]-q[0]);l=np.linalg.norm(n)
            if l>1e-6: Q.append((z,gi,g['img'],ids,q,n/l))
vus=set()
for i,(z,gi,im,ids,q,n) in enumerate(Q):
    for (z2,gj,im2,ids2,q2,n2) in Q[i+1:]:
        if np.dot(n,n2)<.98 or abs(np.dot(q2.mean(0)-q.mean(0),n))>float(os.environ.get("TOL",".06")): continue
        u=np.cross(n,[0,1,0]) if abs(n[1])<.9 else np.array([1.,0,0]);u/=np.linalg.norm(u);v=np.cross(n,u);r=lambda w:((w@u).min(),(w@u).max(),(w@v).min(),(w@v).max());a,b_=r(q),r(q2)
        ox,oy=min(a[1],b_[1])-max(a[0],b_[0]),min(a[3],b_[3])-max(a[2],b_[2])
        if ox>.03 and oy>.03:
            print(z,im,'/',z2,im2,'x %.1f y %.1f z %.1f'%tuple(q.mean(0)),'%.2f×%.2f'%(ox,oy))
            t=(z2,gj,ids2) if im2.startswith('g-') and im.startswith('tag') else (z,gi,ids) if im.startswith('tag') else (z2,gj,ids2) if im2.startswith('tag') else None
            if t and (t[0],t[1],t[2][0]) not in vus: vus.add((t[0],t[1],t[2][0]));Z[t[0]][4].append(t[1:])
if RET:
    for z,(p,b,h,base,L) in Z.items():
        for gi,ids in L:
            o=base+h['groups'][gi]['p']
            for i in ids[1:]: b[o+i*6:o+i*6+6]=b[o+ids[0]*6:o+ids[0]*6+6]
        if L: open(p,'wb').write(gzip.compress(bytes(b),9,mtime=0));print(z,len(L),'tag(s) effacé(s)')
