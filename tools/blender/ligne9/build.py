"""Depuis la racine : blender -b -t 2 -P tools/blender/ligne9/build.py
Les coordonnées de dessin sont en mètres, repère de la campagne, Y vertical.
Les rubans, corps de fonderie, tuyauteries et lettres sont maillés dans Blender.
"""
import bpy, math, sys, json, subprocess, gzip, random, os
from pathlib import Path
from math import sin,cos,pi,sqrt,tau
from mathutils import Vector
from collections import defaultdict
import numpy as np

HERE=Path(__file__).resolve().parent
OUT=Path('dist/assets/m05/crue')
OUT.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(9)
rooms,colliders,posts=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import * as L from './dist/ligne9-layout.js';
import {posts} from './dist/m05-watch.js';
console.log(JSON.stringify([L.ROOMS,L.buildCollisions(),posts]))"""]))
R={r['id']:r for r in rooms}
ink='162730'; steel='69808a'; alloy='acc3c1'; brass='d79a4e'; rust='954125'
jade='19726d'; black='09141c'; red='ae3927'; ochre='ecaa37'; paper='d5cead'
# Les couleurs précédées de + sont alimentées par batterie.
ice='+7af1ff'; honey='+ffb454'; hot='+ff4832'; white='+fff2cd'; phase='+ff4caa'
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
def clock(p,N,r):
    p=V(p);u=Y.cross(N)
    lathe(p,N,[(-.20,r*.82),(-.13,r),(0,r),(.07,r*.93)],brass,36)
    lathe(p,N,[(.07,r*.9),(.08,r*.86)],'+ead9a5',36)
    for i in range(12):
        t=tau*i/12;v=Y*cos(t)+u*sin(t)
        beam(p+N*.093+v*(r*.69),p+N*.093+v*(r*.82),.019,black)
    for t,l in [(1.15,.47),(3.75,.71)]:
        beam(p+N*.12,p+N*.12+(Y*cos(t)+u*sin(t))*r*l,.03,ink)
def run(file):
    exec(compile((HERE/file).read_text(),file,'exec'),globals())
run('station.py')
run('hydraulics.py')
run('watch.py')
run('halation.py')
run('wreck.py')
run('bake.py')
