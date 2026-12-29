"""M06 · Forge de Vesper. Racine du dépôt, Blender 4.3 et Node.
M06_BLEND=../Fonderie.blend blender -b -t 2 --python-exit-code 1 -P tools/blender/fonderie/build.py
Les profils sont dessinés en mètres Y vertical puis convertis dans le repère Blender.
"""
import bpy, json, os, random, gzip, subprocess, math
from pathlib import Path
from math import sin,cos,tau,pi,sqrt
from mathutils import Vector
import numpy as np
from collections import defaultdict
HERE=Path(__file__).resolve().parent
OUT=Path('dist/assets/m06/braise')
OUT.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(606)
rooms,colliders,posts,shops=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import * as L from './dist/m06-layout.js';
import {posts} from './dist/m06-sentinelles.js';
console.log(JSON.stringify([L.AREAS,L.buildCollisions(),posts,L.midChapterSpaces()]))"""]))
R={r['id']:r for r in rooms}
ink='1b2b35';steel='677882';alloy='b6c4cc';brass='dd8d45';rust='995231';jade='268588'
black='0c1923';red='b83b21';ochre='fdb137';paper='e1d9bf'
ice='+78e6ff';honey='+ffb14d';hot='+ff441b';white='+fff3c7';phase='+ff2441';lime='+68ffc5'
X=Vector((1,0,0));Y=Vector((0,1,0));Z=Vector((0,0,1))
V=Vector
groups=defaultdict(lambda:[[],[],[]])
pools=[]
def light(x,z,rx,rz,color,strength=.65):
    pools.append((zone,x,z,rx,rz,color.lstrip('+'),strength))
def poly(points,c):
    verts,faces,colors=groups[zone,'feu' if c.startswith('+') else 'fonte']
    faces.append(tuple(range(len(verts),len(verts)+len(points))))
    verts.extend((x,-z,y) for x,y,z in points)
    colors.append(c.lstrip('+'))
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
def plaque(p,n,w,h,msg,color,body=ink):
    p=V(p);u=Y.cross(n)
    plate(p,w,h,.14,body,n)
    for s in [-1,1]:
        beam(p+u*(s*(w*.5-.08))-Y*(h*.38)+n*.08,p+u*(s*(w*.5-.08))+Y*(h*.38)+n*.08,.028,color)
    text(p+n*.086,msg,h*.57,color,n,w*.87)
    bloom(p+n*.11,u*(w*.85),Y*(h*1.35),color,.74)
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
def girder(a,b,h,c=steel):
    a=V(a);b=V(b);n=max(2,int((a-b).length/(h*1.7)))
    for k in [0,h]:sweep([a+Y*k,b+Y*k],c,.17,.22)
    for i in range(n):
        p=a.lerp(b,i/n);q=a.lerp(b,(i+1)/n)
        beam(p+Y*h*(i%2),q+Y*h*(1-i%2),.069,c,.09)
        if i%2==0:beam(p,p+Y*h,.052,c,.066)
def fixture(p,axis,l,col):
    p=V(p);a=p-axis*l/2;b=p+axis*l/2
    beam(a,b,.14,ink,.18);beam(a-Y*.105,b-Y*.105,.085,col,.06)
    for e in [a,b]:beam(e-Y*.13,e+Y*.1,.081,brass,.075)
    bloom(p-Y*.17,axis*l*.93,Y*1.52,col,1.14)
    light(p.x,p.z,2.4+l*abs(axis.x)*.5,2.4+l*abs(axis.z)*.5,col,1.13)
def rib(p,q,r,color):
    sweep([p,q,r],ink,.52,.45)
    sweep([V(p)-Y*.2,V(q)-Y*.2,V(r)-Y*.2],color,.065)
run('parvis.py')
run('coulee.py')
run('ligne.py')
run('coeur.py')
run('quai.py')
run('postes.py')
run('export.py')
