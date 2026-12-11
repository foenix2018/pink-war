"""Convergence / Administration watch desk and Research passage control."""
import json, math, pathlib, sys
import bpy,bmesh
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
a=Asset('M14 / poste des habilitations');a.bevel=False
def hull(k,rings):
    bm=a.bm(k);rings=[[bm.verts.new(G(*p)) for p in ring] for ring in rings]
    for lo,hi in zip(rings,rings[1:]):
        for i in range(len(lo)):
            j=(i+1)%len(lo);bm.faces.new([lo[i],lo[j],hi[j],hi[i]])
    bm.faces.new(rings[0][::-1]);bm.faces.new(rings[-1])
def clip(x,y,w,h,c):
    l,r,b,t=x-w/2,x+w/2,y-h/2,y+h/2
    return [(l+c,b),(r-c,b),(r,b+c),(r,t-c),(r-c,t),(l+c,t),(l,t-c),(l,b+c)]
def panel(k,x,y,w,h,c,z1,z2):
    hull(k,[[(xx,yy,z) for xx,yy in clip(x,y,w,h,c)] for z in [z1,z2]])
def plate(k,y,w,d,c,x=0,z=0,t=.05):
    hull(k,[[(xx,Y,zz) for xx,zz in clip(x,z,w,d,c)] for Y in [y-t/2,y+t/2]])
def hose(k,pts,r,n=8):
    rings=[]
    for i,coords in enumerate(pts):
        p=Vector(coords);direction=(Vector(pts[min(i+1,len(pts)-1)])-Vector(pts[max(0,i-1)])).normalized()
        u=direction.cross(Vector((1,0,0)))
        if u.length<.05:u=direction.cross(Vector((0,0,1)))
        u.normalize();v=direction.cross(u)
        rings.append([tuple(p+r*(math.cos(s*math.tau/n)*u+math.sin(s*math.tau/n)*v)) for s in range(n)])
    hull(k,rings)



pal={'conduit':(.50,.37,.27),'dark':(.22,.25,.29),'steel':(.54,.58,.59),'red':(.43,.17,.19),'cable':(.12,.14,.16),'lit':(.48,.78,.85)}
def save(a, name):
 objects=[]
 for (mat,_),bm in a.parts.items():
     bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
     me=bpy.data.meshes.new(mat);bm.to_mesh(me);bm.free();me.update()
     uv=me.uv_layers.new()
     for poly in me.polygons:
         axis=max(range(3),key=lambda j: abs(poly.normal[j]))
         for li in poly.loop_indices:
             u,v,h=me.vertices[me.loops[li].vertex_index].co
             uv.data[li].uv=((v if axis==0 else u)*.62,(v if axis==2 else h)*.62)
     m=bpy.data.materials.get(mat) or bpy.data.materials.new(mat);m.diffuse_color=(*pal[mat],1);me.materials.append(m)
     o=bpy.data.objects.new(a.name+' / '+mat,me);bpy.context.collection.objects.link(o);objects.append(o)
 root=pathlib.Path(__file__).resolve().parents[2]
 print(json.dumps(export_pwm(objects,root/('dist/assets/m14/'+name+'.pwm.gz'),{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_lab_structure.py')))


# An exposed service raceway, not a walkable ledge. Wall face at z=0.
a=Asset('M14 / ossature technique à mi-hauteur');a.bevel=False
def rail(mat,y,z1,z2,h):
    profile=[(y-h/2+.028,z1),(y+h/2-.028,z1),(y+h/2,z1+.028),(y+h/2,z2-.028),
             (y+h/2-.028,z2),(y-h/2+.028,z2),(y-h/2,z2-.028),(y-h/2,z1+.028)]
    hull(mat,[[(x,Y,Z) for Y,Z in profile] for x in [-1.2,1.2]])
# Recessed channel and two folded noses leave the plumbing visible.
rail('dark',.0,.003,.064,.544)
rail('steel',.218,.066,.401,.116)
rail('steel',-.218,.066,.401,.116)
# Two conduits use real plated fittings on each module.
for y,z,r in [(0.064,.214,.047),(-.067,.214,.042)]:
    hose('conduit',[(-1.196,y,z),(1.196,y,z)],r,10)
    for x in [-.96,.97]:
        hose('steel',[(x-.065,y,z),(x+.065,y,z)],r+.022,8)
# Wall anchors and a paired brace behind the open portion of the channel.
for x in [-.84,.83]:
    panel('steel',x,0,.129,.474,.021,.005,.089)
    for y in [-.15,.151]:panel('dark',x,y,.054,.054,.009,.090,.115)
    hose('steel',[(x,-.177,.097),(x,-.049,.32),(x,.192,.346)],.036,6)
    panel('dark',x,0,.14,.407,.031,.329,.407)
    panel('steel',x,0,.114,.346,.023,.407,.431)
    for y in [-.104,.106]:a.box('dark',(x,y,.439),(.049,.051,.020))
panel('dark',.13,0,.491,.232,.038,.203,.341)
panel('steel',.13,0,.451,.192,.024,.337,.395)
panel('dark',.14,.033,.356,.082,.014,.395,.411)
panel('lit',.257,.033,.095,.028,.008,.412,.419)
for x in [.015,.099,.178]:
    a.box('dark',(x,-.057,.401),(.039,.043,.012))
save(a,'lab-structure')
