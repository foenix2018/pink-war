import numpy as np
def nets(F,ax):
    """Surface nets : un sommet par cellule traversée, un quad par arête traversée."""
    s=F<0;n=np.array(F.shape)-1;c=np.zeros(n,bool);cnt=np.zeros(n,'f');pos=np.zeros((*n,3),'f')
    corner=lambda A,i,j,k:A[i:n[0]+i,j:n[1]+j,k:n[2]+k]
    for d in range(3):
        e=[0,0,0];e[d]=1;o=[x for x in range(3) if x!=d]
        for a in(0,1):
            for b in(0,1):
                p=[0,0,0];p[o[0]]=a;p[o[1]]=b;q=[p[i]+e[i] for i in range(3)]
                f0=corner(F,*p);f1=corner(F,*q);x=(f0<0)!=(f1<0);t=np.where(x,f0/np.where(f0==f1,1,f0-f1),0)
                cnt+=x
                for i in range(3):pos[...,i]+=x*(p[i]+(t if i==d else 0))
    c=cnt>0;idx=-np.ones(n,int);I=np.argwhere(c);idx[c]=np.arange(len(I));h=np.array([a[1]-a[0] for a in ax]);v=(I+pos[c]/cnt[c][:,None])*h+np.array([a[0] for a in ax])
    q=[]
    for d in range(3):
        o=[(d+1)%3,(d+2)%3];sl0=[slice(None)]*3;sl1=[slice(None)]*3;sl0[d]=slice(0,-1);sl1[d]=slice(1,None)
        a=s[tuple(sl0)];b=s[tuple(sl1)];E=np.argwhere(a!=b);E=E[(E[:,o[0]]>0)&(E[:,o[1]]>0)&(E[:,o[0]]<n[o[0]])&(E[:,o[1]]<n[o[1]])]
        u=np.zeros(3,int);w=np.zeros(3,int);u[o[0]]=1;w[o[1]]=1
        g=lambda X:idx[X[:,0],X[:,1],X[:,2]]
        Q=np.stack([g(E-u-w),g(E-w),g(E),g(E-u)],1);flip=~a[E[:,0],E[:,1],E[:,2]];Q[flip]=Q[flip][:,::-1];q.append(Q)
    return v.astype('f'),np.concatenate(q)
