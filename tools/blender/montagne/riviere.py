"""La rivière de Vesper : elle passe au pied des montagnes du refuge et le sépare de la ville. Partagé par relief, lointain, lumière, emballage et pont."""
import numpy as np
DEMI=60.                                                     # demi-largeur de l'eau, en mètres
_X=np.array([-3400,-2600,-1900,-1300,-960,-640,-430,-210,0,210,430,640,900,1250,1700,2300,3400.])
_Z=np.array([1500,1180,1010,725,565,458,428,452,447,425,446,432,360,330,392,250,330.])
from scipy.interpolate import PchipInterpolator,CubicSpline
_s=CubicSpline(_X,_Z)
axe=lambda x:_s(np.asarray(x,float))
niveau=lambda x:-64.+np.asarray(x,float)*.0016                # elle descend vers l'ouest
largeur=lambda x:DEMI*(1+.30*np.clip((np.abs(np.asarray(x,float))-640)/900,0,1))
_z=float(axe(6.))
PONT=dict(x=6.,z0=_z-DEMI-8,z1=_z+DEMI+7,y=-54.6,demi=4.4)     # tablier droit, à 9 m au-dessus de l'eau
