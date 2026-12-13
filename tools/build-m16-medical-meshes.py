"""Bake the stretcher, mattress, pillow, trolley covers and luminaires with Blender."""
import bpy, bmesh, json, sys
from pathlib import Path
from mathutils import Vector
from math import pi,cos,sin
models={}
def save(name):
    bpy.ops.object.convert(target='MESH')
    mesh=bpy.context.object.data
    bm=bmesh.new();bm.from_mesh(mesh)
    bmesh.ops.triangulate(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
    models[name]={'p':[round(a,5) for v in mesh.vertices for a in v.co],'i':[i for f in mesh.polygons for i in f.vertices]}
    bpy.ops.object.delete(use_global=False)
def bevel(name,size,r):
    bpy.ops.mesh.primitive_cube_add(size=1)
    ob=bpy.context.object
    for v in ob.data.vertices:
        for i,k in enumerate(size):v.co[i]*=k
    m=ob.modifiers.new('Bords arrondis','BEVEL');m.width=r;m.segments=3
    bpy.ops.object.modifier_apply(modifier=m.name)
    save(name)
def outline_tube(name,range_x,base,top,r):
    # U bent in silhouette, lower ends extend into the existing structural rails.
    points=[(-range_x,base),(-range_x,top-.10),(-range_x+.031,top-.036),(-range_x+.106,top),(range_x-.106,top),(range_x-.031,top-.036),(range_x,top-.10),(range_x,base)]
    curve=bpy.data.curves.new(name,'CURVE');curve.dimensions='3D';curve.resolution_u=1;curve.bevel_depth=r;curve.bevel_resolution=2;curve.use_fill_caps=True
    line=curve.splines.new('POLY');line.points.add(len(points)-1)
    for p,(x,y) in zip(line.points,points):p.co=(x,y,0,1)
    ob=bpy.data.objects.new(name,curve);bpy.context.collection.objects.link(ob)
    bpy.context.view_layer.objects.active=ob;ob.select_set(True);save(name)
def pillow():
    # Flattened seam circumference with two separately crowned cloth faces.
    n=32;loops=[]
    for factor,yy in ((.002,-.053),(.68,-.050),(1,0),(.68,.066),(.002,.086)):
        loop=[]
        for i in range(n):
            t=2*pi*i/n;c=cos(t);s=sin(t)
            loop.append((.235*factor*(1 if c>0 else -1)*abs(c)**.63,yy*(1+.07*sin(t*3)),.35*factor*(1 if s>0 else -1)*abs(s)**.63))
        loops.append(loop)
    f=[tuple(range(n-1,-1,-1)),tuple(range(n*4,n*5))]+[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(4) for i in range(n)]
    m=bpy.data.meshes.new('Oreiller cousu');m.from_pydata([v for l in loops for v in l],[],f)
    o=bpy.data.objects.new('Oreiller cousu',m);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True)
    bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(m);bm.free();save('pillow')
bevel('mattress',(1.98,.156,.80),.067)
bevel('stretcherPan',(2.14,.083,.86),.032)
bevel('endPanel',(.053,.302,.71),.025)
bevel('cartTop',(.59,.045,.56),.021)
bevel('scope',(.54,.364,.13),.042)
bevel('lensHousing',(2.16,.145,.45),.048)
outline_tube('guard',.67,.004,.283,.021)
outline_tube('endRail',.407,.005,.325,.024)
pillow()
Path(sys.argv[sys.argv.index('--')+1]).write_text('// Blender : tools/build-m16-medical-meshes.py\nexport const MED_ASSETS='+json.dumps(models,separators=(',',':'))+';\n')
