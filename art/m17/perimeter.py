"""Remparts de Vesper, quatre modules légers exportés par Blender.
blender -b -t 2 -P art/m17/perimeter.py -- /tmp/m17-perimeter-blends
"""
from pathlib import Path
import math
import random
import sys
sys.path.insert(0,str(Path(__file__).parent))
from kit import Frame
import kit
from build import export, ROOT

EDGE=188.0
HALF=189.1
# s positif = intérieur et u croît sur le rempart ; les murs se joignent aux coins.
SIDES=[
 ('ouest',-EDGE,0,0,-1,(-139,-75,77,143)),
 ('est',EDGE,0,0,1,(-147,-73,0,75,147)),
 ('sud',0,-EDGE,1,0,(-143,-74,0,74,143)),
 ('nord',0,EDGE,-1,0,(-143,-74,0,74,143)),
]

def section(g,i):
    name,cx,cz,fx,fz,towers=SIDES[i]
    F=Frame(g,cx,cz,fx,fz)
    rnd=random.Random(17091+i)
    H=13.85
    # Hauteur absolue du niveau corrigée côté moteur : la base est enterrée d’au moins 50 cm.
    F.col('Rempart de Vesper',0,0,2.38,HALF*2,H+1.50,-1.0)
    for k in range(24):
        step=HALF*2/24; u=-HALF+step*(k+.5)
        mat=('Rempart calcaire','Rempart chaux','Rempart fumée')[k%3]
        F.box(mat,0,6.42,u,2.38,14.88,step+.018)
        F.box('Pierre sombre',.13,.37,u,2.72,2.55,step+.025)
        F.box('Rempart chaux',.13,1.63,u,2.91,.28,step+.018)
        F.box('Rempart calcaire',0,12.16,u,2.59,.24,step+.025)
        F.box('Zinc toiture',.08,13.87,u,2.69,.13,step+.028)
        if k%2==0:
            s=1.28
            F.box('Rempart calcaire',s,3.98,u,.61,7.88,1.59)
            F.box('Rempart fumée',s,4.2,u,.85,.25,1.82)
            F.box('Pierre sombre',s,.33,u,.93,.68,1.90)
            F.box('Rempart chaux',s,7.99,u,.91,.26,1.91)
        for j in range(4):
            uu=u+(j-1.5)*step*.235
            h=.56+(j==1 and k%3==0)*.225
            F.box('Rempart fumée', 1.0,13.97+h*.5,uu,.38,h,step*.125)
            F.box('Zinc toiture', 1.0,14.0+h,uu,.47,.12,step*.132)
        # Reprises de pierre non répétitives, visibles sur le chemin intérieur.
        for j in range(10):
            real=u+rnd.uniform(-step*.455,step*.405); y=rnd.uniform(.33,11.4)
            r=rnd.uniform(.55,1.6); height=rnd.uniform(.14,.72)
            F.P(rnd.choice(('Rempart calcaire','Rempart fumée','Rempart chaux')),
                [(1.194,y,real),(1.194,y+.03,real+r),
                 (1.194,y+height,real+r*.83),(1.194,y+.66*height,real+.06)])
    for n,u in enumerate(towers):
        tower(F,u,i,n)
    # Quatre angles francs, cape massive et chaînage visible.
    for u in (-EDGE,):
        F.box('Rempart calcaire',.20,6.48,u,3.68,14.9,3.62)
        F.box('Zinc toiture',.20,14.1,u,3.85,.19,3.83)
        for y in (1,5.3,9.28,12.9):
            F.box('Rempart chaux',.20,y,u,3.82,.31,3.75)
    return g

def tower(F,u,i,n):
    x=1.65
    # Massif épaulé contre le rempart, étage de veille ajouré, toit de zinc.
    F.box('Rempart fumée',x,6.28,u,5.5,14.54,5.26)
    F.box('Rempart calcaire',x,13.18,u,6.14,1.22,5.97)
    F.box('Pierre sombre',x,13.90,u,6.35,.27,6.15)
    F.col('Tour de guet de Vesper',x,u,5.56,5.30,13.85,-.99)
    for z in (u-2.40,u+2.40):
        F.box('Rempart calcaire',x+2.61,6.04,z,.52,13.16,.63)
        for k in range(10):
            F.box('Rempart chaux',x+2.88,.8+1.18*k,z,.275,.31,.73)
    for z in (u-1.46,u+.17,u+1.48):
        for yy in (5.76,9.47):
            F.box('Pierre sombre',x+2.78,yy,z,.09,1.57,.745)
            F.box('Verre Épars froid',x+2.836,yy,z,.027,1.25,.573)
            F.box('Rempart chaux',x+2.824,yy-.826,z,.262,.108,.97)
    # Porte de maintenance encadrée, fermée et sans interaction artificielle.
    F.box('Menuiserie',x+2.796,1.16,u,.095,2.23,1.39)
    F.box('Rempart chaux',x+2.81,2.365,u,.323,.347,1.81)
    for du in (-.70,.70):
        F.box('Rempart chaux',x+2.84,1.19,u+du,.287,2.36,.174)
    for a in (-2.77,2.77):
        for z in (-2.70,2.70):
            F.box('Fonte noire',x+a,15.367,u+z,.18,2.95,.18)
    for z in (u-2.66,u+2.66):
        F.box('Menuiserie',x,14.47,z,5.68,.74,.15)
        F.box('Fonte noire',x,15.71,z,5.69,.109,.15)
        for k in range(7):
            F.box('Fonte noire',x+(k-3)*.755,14.77,z,.053,1.08,.055)
    for a in (-2.70,2.70):
        F.box('Menuiserie',x+a,14.46,u,.15,.78,5.36)
        F.box('Acier rouillé',x+a,15.71,u,.113,.11,5.38)
        for k in range(7):
            F.box('Fonte noire',x+a,14.80,u+(k-3)*.751,.06,1.13,.045)
    for side in (-1,1):
        for z in (u-2.85,u+2.85):
            F.cyl('Acier échafaudage',(x+side*2.85,15.08,z),(x+side*1.50,16.56,z),.054,6)
        for k in range(11):
            a=u-3.18+k*.575
            F.P('Zinc toiture',[(x+side*3.13,16.23,a),(x,17.92,a),
                                 (x,17.92,a+.581),(x+side*3.13,16.23,a+.581)])
            F.cyl('Fonte noire',(x+side*3.13,16.237,a),(x,17.938,a),.022,5,caps=False)
    kit.floodlight(F,x+2.27,15.28,u+.01,rot=(math.pi/2),n=2)
    F.light(x+2.38,15.18,u,0xffbd80 if (i+n)%2 else 0xff9f58,2.14,18)
    # Discrets pavillons de la résistance, pas de signalétique répétée à chaque travée.
    if n%2==0:
        F.sign('Enseignes','banniere_pw',x+2.91,7.99,u-2.01,1.12,2.69,rot=math.pi/2,back=False)

if __name__=='__main__':
    import json
    args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    write=args[0] if args else '/tmp/m17-perimeter-blends'
    rows=[]
    for i,sp in enumerate(SIDES):
        n=i+1
        data=export(n,write,lambda g:section(g,i),prefix='perimetre',publish_manifest=False)
        data.update({'key':sp[0],'perimeter':True})
        rows.append(data)
    path=ROOT/'dist/m17-perimeter-data.js'
    path.write_text('// Généré par art/m17/perimeter.py. Hauteurs relatives au plateau.\nexport const PERIMETER='+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+';\n')
