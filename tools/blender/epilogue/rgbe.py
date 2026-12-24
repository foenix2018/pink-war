# lecture d'un .hdr (RGBE, RLE) → float32 HxWx3
import numpy as np
def lire(f):
    b=open(f,'rb').read();i=b.index(b'\n\n')+2;j=b.index(b'\n',i);h,w=[int(x) for x in b[i:j].split()[1::2]];d=np.frombuffer(b,'u1',offset=j+1);o=np.zeros((h,w,4),'u1');p=0
    for y in range(h):
        p+=4
        for c in range(4):
            x=0
            while x<w:
                n=int(d[p]);p+=1
                if n>128: o[y,x:x+n-128,c]=d[p];p+=1;x+=n-128
                else: o[y,x:x+n,c]=d[p:p+n];p+=n;x+=n
    return (o[...,:3].astype('f4'))*np.exp2(o[...,3:].astype('f4')-136)
