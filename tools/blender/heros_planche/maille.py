# maillages « brut » -> npz (px)
import sys,time,numpy as np,importlib
from vol import *
H=importlib.import_module(sys.argv[1]);J={}
for nom,F,lo,hi,h in H.PIECES:
    t=time.time();v,q=surface(F,lo,hi,h);v=colle(F,v.astype(float),2);v=lisse(v,q,.45,2);J[nom+'_v']=v.astype('f');J[nom+'_q']=q;print(nom,len(v),len(q),round(time.time()-t,1),flush=True)
np.savez(sys.argv[1]+'-brut.npz',**J)
