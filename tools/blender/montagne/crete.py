"""Dessus de la nappe rocheuse (falaise.npz) au quart de mètre : y le plus haut en chaque point, sinon -999. x −47…47, z −19…16."""
import numpy as np
from pathlib import Path
def dessus(pas=.25,X0=-47.,X1=47.,Z0=-19.,Z1=16.):
    F=np.load(Path(__file__).with_name('falaise.npz'));P=F['p'].astype('f8')[F['i'].astype(int)];w,h=int((X1-X0)/pas)+1,int((Z1-Z0)/pas)+1;D=np.full((h,w),-999.);n=np.ceil(np.linalg.norm(P-np.roll(P,1,1),axis=2).max(1)/pas*1.7).astype(int).clip(1,40)
    for k in np.unique(n):
        a,b=np.meshgrid(np.arange(k+1),np.arange(k+1));q=a+b<=k;u,v=a[q]/k,b[q]/k;Q=P[n==k];p=(Q[:,None,0]*(1-u-v)[None,:,None]+Q[:,None,1]*u[None,:,None]+Q[:,None,2]*v[None,:,None]).reshape(-1,3)
        i,j=np.round((p[:,2]-Z0)/pas).astype(int),np.round((p[:,0]-X0)/pas).astype(int);g=(i>=0)&(i<h)&(j>=0)&(j<w);np.maximum.at(D,(i[g],j[g]),p[g,1])
    return D,X0,Z0,pas
