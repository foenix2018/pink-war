"""Nappe rocheuse complète de la falaise du refuge, telle que modélisée avant le tri « vu du sol » de la vallée → falaise.npz
À lancer depuis le dossier de travail de tools/blender/vallee (voir son README) :   python <ici>/falaise.py"""
import sys;sys.path.insert(0,'.')
import importlib,numpy as np
from pathlib import Path
C=importlib.import_module('zones.vallee');P,N,U,m,mt=C.geometrie()[:5];i=[k for k,a in enumerate(mt) if a.get('n')=='paroi'][0];c=P.mean(1);k=(m==i)&(c[:,2]>-19)&(np.abs(c[:,0])<47);P,N=P[k].astype('f4'),N[k].astype('f4')
coul=np.repeat(np.repeat(np.array(mt[i]['c'],'f4')[None,None],3,1),len(P),0);coul=C.peindre(P,N,np.full((len(P),3),i),[t.get('n') for t in mt],np.clip(coul,0,1))
q=np.concatenate([np.round(P.reshape(-1,3),3),np.round(N.reshape(-1,3),2),np.round(coul.reshape(-1,3),3)],1);u,inv=np.unique(q,axis=0,return_inverse=True)
np.savez_compressed(Path(__file__).with_name('falaise.npz'),p=u[:,:3].astype('f4'),n=u[:,3:6].astype('f2'),c=u[:,6:].astype('f2'),i=inv.reshape(-1,3).astype('u2'));print(len(P),'triangles',len(u),'sommets')
