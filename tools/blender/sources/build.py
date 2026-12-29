"""M07 · Mémoires locales. Racine du dépôt, Blender 4.3 et Node.
M07_BLEND=../Sources.blend blender -b -t 2 --python-exit-code 1 -P tools/blender/sources/build.py
Les profils sont dessinés en mètres Y vertical puis convertis dans le repère Blender.
"""
import bpy, json, os, random, gzip, subprocess, math
from pathlib import Path
from math import sin,cos,tau,pi,sqrt
from mathutils import Vector
import numpy as np
from collections import defaultdict
HERE=Path(__file__).resolve().parent
OUT=Path('dist/assets/m07/sources')
OUT.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(707)
colliders,posts,trail,exitway,heights=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import * as L from './dist/m07-layout.js';
import * as F from './dist/foret.js';
import {posts} from './dist/m07-vigies.js';
const heights=Array.from({length:401},(_,k)=>Array.from({length:401},(_,i)=>Math.round(F.terrainHeight(i/2-100,k/2-100)*1000)/1000));
console.log(JSON.stringify([L.buildCollisions(),posts,F.PATH,F.PATH_EAST,heights]))"""]))
def ground(x,z):
    return heights[max(0,min(400,round(200+z*2)))][max(0,min(400,round(200+x*2)))]
def pt(x,z,dy=0):return V((x,ground(x,z)+dy,z))
ink='1b3433';steel='677882';alloy='b6c4cc';brass='c99158';rust='995231';jade='467e72'
black='0c1923';red='b83b21';ochre='fdb137';paper='e1d9bf'
ice='+78e6ff';honey='+ffb14d';hot='+ff441b';white='+fff3c7';phase='+ff2441';lime='+68ffc5'
X=Vector((1,0,0));Y=Vector((0,1,0));Z=Vector((0,0,1))
V=Vector
groups=defaultdict(lambda:[[],[],[]])
pools=[]
def light(x,z,rx,rz,color,strength=.65):
    pools.append((zone,x,z,rx,rz,color.lstrip('+'),strength))
def poly(points,c):
    verts,faces,colors=groups[zone,'feu' if c.startswith('+') else 'feuille' if c.startswith('~') else 'bois' if c.startswith('#') else 'bronze']
    faces.append(tuple(range(len(verts),len(verts)+len(points))))
    verts.extend((x,-z,y) for x,y,z in points)
    colors.append(c.lstrip('+~#'))
def skin(rows,c,ends=True):
    for a,b in zip(rows,rows[1:]):
        for i in range(len(a)):
            poly([a[i-1],a[i],b[i],b[i-1]],c)
    if ends:
        poly(rows[0][::-1],c);poly(rows[-1],c)
def sweep(points,c,w,h=None,n=7):
    points=list(map(V,points))
    if h is None: profile=[(cos(tau*i/n)*w,sin(tau*i/n)*w) for i in range(n)]
    else:
        a,b=w/2,h/2;d=min(a,b)*.36
        profile=[(-a+d,-b),(a-d,-b),(a,-b+d),(a,b-d),(a-d,b),(-a+d,b),(-a,b-d),(-a,-b+d)]
    rows=[]
    for i,p in enumerate(points):
        tangent=(points[min(i+1,len(points)-1)]-points[max(0,i-1)]).normalized()
        if not i: u=Y if abs(tangent.y)>.94 else (Z if abs(tangent.z)<.7 else X)
        if not i and u==Y:u=X
        v=tangent.cross(u).normalized();u=v.cross(tangent).normalized()
        rows.append([p+u*a+v*b for a,b in profile])
    skin(rows,c)
def beam(a,b,w,c,h=None):sweep([a,b],c,w,h)
def plate(p,w,h,d,c,normal=Z,cut=.09):
    u=Y.cross(normal); a,b=w/2,h/2; k=min(a*.48,b*.48,cut)
    frame=[(-a+k,-b),(a-k,-b),(a,-b+k),(a,b-k),(a-k,b),(-a+k,b),(-a,b-k),(-a,-b+k)]
    skin([[V(p)+u*x+Y*y+normal*z for x,y in frame] for z in (-d/2,d/2)],c)
def lathe(p,axis,profile,c,n=16):
    axis=axis.normalized();u=(Y if abs(axis.y)<.9 else X).cross(axis).normalized();v=axis.cross(u)
    rays=[u*cos(tau*i/n)+v*sin(tau*i/n) for i in range(n)]
    skin([[V(p)+axis*d+ray*r for ray in rays]for d,r in profile],c)
def sag(a,b,drop,r,c):
    sweep([V(a).lerp(V(b),i/10)-Y*(drop*sin(pi*i/10)) for i in range(11)],c,r,n=5)
def text(p,msg,h,c,normal=Z,maxw=100):
    font=bpy.data.curves.new('Émail','FONT');font.body=msg;font.resolution_u=6
    font.align_x='CENTER';font.align_y='CENTER';font.size=1
    obj=bpy.data.objects.new('Lettrage',font);bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.update()
    sy=h/max(.1,obj.dimensions.y);sx=min(sy,maxw/max(.1,obj.dimensions.x))
    mesh=obj.to_mesh();mesh.calc_loop_triangles()
    pts=[V(p)+Y.cross(normal)*v.co.x*sx+Y*v.co.y*sy for v in mesh.vertices]
    for tri in mesh.loop_triangles:poly([pts[i]for i in tri.vertices],c)
    obj.to_mesh_clear();bpy.data.objects.remove(obj,do_unlink=True);bpy.data.curves.remove(font)
def enamel(p,normal,w,h,msg,c=ice,body=ink):
    p=V(p)
    plate(p,w,h,.10,brass,normal)
    plate(p+normal*.055,w-.055,h-.055,.035,body,normal)
    text(p+normal*.075,msg,h*.58,c,normal,w*.87)
# Diffusion locale sur des nappes de brume. Un lot additif par secteur.
def bloom(p,u,v,c,k=1):
    p=V(p)
    points,faces,colors=groups[zone,'halo']
    start=len(points)
    for r,f in [(0,1),(.2,.58),(.46,.19),(1,0)]:
        for i in range(10):
            a=tau*i/10
            x,y,z=p+(u*cos(a)+v*sin(a))*r
            points.append((x,-z,y))
            colors.append(''.join('%02x'%min(255,round(ch*k*f))for ch in bytes.fromhex(c[1:])))
    for i in range(10):
        j=(i+1)%10
        faces.append([start,start+10+i,start+10+j])
        for off in [start+10,start+20]:faces.append([off+i,off+10+i,off+10+j,off+j])
def run(file):
    exec(compile((HERE/file).read_text(),file,'exec'),globals())
def pipe(points,r,c=steel):
    # Rayons de courbure et bagues de raccord détachables.
    a=list(map(V,points));line=[a[0]]
    for i,b in enumerate(a[1:-1],1):
        radius=min(2.6*r,(a[i-1]-b).length*.38,(a[i+1]-b).length*.38)
        p=b+(a[i-1]-b).normalized()*radius;q=b+(a[i+1]-b).normalized()*radius
        for t in (0,.25,.5,.75,1):line.append(p.lerp(b,t).lerp(b.lerp(q,t),t))
    line.append(a[-1]);sweep(line,c,r,n=10)
    for a,b in [(line[0],line[1]),(line[-1],line[-2])]:
        lathe(a,(b-a).normalized(),[(0,r*1.32),(.12,r*1.32),(.15,r)],brass,10)
def fixture(p,axis,l,col):
    p=V(p);a=p-axis*l/2;b=p+axis*l/2
    beam(a,b,.14,ink,.18);beam(a-Y*.105,b-Y*.105,.085,col,.06)
    for e in [a,b]:beam(e-Y*.13,e+Y*.1,.081,brass,.075)
    bloom(p-Y*.17,axis*l*.93,Y*1.52,col,1.14)
    light(p.x,p.z,2.4+l*abs(axis.x)*.5,2.4+l*abs(axis.z)*.5,col,1.13)
run('motifs.py')
run('sousbois.py')
run('moulin.py')
run('galerie.py')
run('centre.py')
run('cour.py')
run('postes.py')
run('export.py')
