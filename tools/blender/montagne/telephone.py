"""Images du massif au format de la puce graphique des téléphones (ASTC).   <venv astc>/python telephone.py"""
import sys;from pathlib import Path
R=Path(__file__).resolve().parents[3];sys.path.insert(0,str(R/'tools/blender/commun'))
from textures_iphone import ecrire,rvba
from concurrent.futures import ThreadPoolExecutor
D=R/'dist/assets/montagne'
L=[('sol',5,True,True),('poids',8,False,True),('detail',8,False,True),('rameau',4,True,True),('lointain',4,True,True),('herbes',4,True,True),('ciel',6,True,False),('sol-loin',8,True,True),('poids-loin',8,False,True)]
def f(t):n,b,s,m=t;ecrire(D/f'{n}-m.pwt.gz',rvba(D/f'{n}.webp'),b,s,m);return n
with ThreadPoolExecutor(3) as x:print(*x.map(f,[t for t in L if len(sys.argv)<2 or t[0] in sys.argv[1:]]))
