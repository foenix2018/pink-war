"""Annex filtration skids and distribution cabinets: authored to existing footprints."""
import json, math, pathlib, sys
import bpy,bmesh
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
a=Asset('M13 / traitement de l’annexe');a.bevel=False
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
# Grated skid for two sealed filters, cross supports, curved return loops and an instrument block.
plate('filter-dark',.115,3.72,3.42,.19,t=.225)
plate('filter-metal',.25,3.49,3.19,.155,t=.089)
for x in [-1.50,1.50]:
    a.box('filter-dark',(x,.115,0),(.15,.202,2.77))
    for z in [-1.13,1.13]:
        a.cyl('filter-metal',(x,.275,z),.065,.069,seg=6)
for x in [-1.03,1.03]:
    a.cyl('filter-dark',(x,1.20,-.61),.608,1.67,seg=12)
    a.cyl('filter-enamel',(x,1.35,-.61),.562,1.41,seg=14)
    for y in [.438,1.97,2.135]:
        a.cyl('filter-metal',(x,y,-.61),.629,.13,seg=12)
    a.cyl('filter-dark',(x,2.235,-.61),.339,.125,seg=10)
    for i in range(6):
        ang=i*math.tau/6;a.cyl('filter-dark',(x+.538*math.cos(ang),2.223,-.61+.538*math.sin(ang)),.051,.095,seg=6)
    a.cyl('filter-metal',(x,2.357,-.61),.217,.148,seg=8)
    hose('filter-pipe',[(x,2.35,-.61),(x,2.62,-.61),(x,2.738,-.506),(x,2.782,-.331),(x,2.782,.284),(x,2.702,.514),(x,2.57,.601),(x,2.38,.620),(x,1.283,.620)],.101,10)
    for h in [1.50,2.22,2.42]:a.cyl('filter-metal',(x,h,.62),.146,.092,seg=8)
    hose('filter-metal',[(x,.48,-.61),(x,.48,-.02),(x,.485,.492),(x,.588,.734),(x*.83,.773,.832)],.096)
    a.box('filter-dark',(x,2.80,.21),(.28,.155,.238))
a.box('filter-metal',(0,2.831,.20),(2.55,.090,.145))
panel('filter-dark',0,1.141,2.999,1.397,.151,.18,1.14)
panel('filter-enamel',0,1.153,2.83,1.158,.134,1.131,1.237)
for side in [-1,1]:
    x=side*.912
    panel('filter-dark',x,1.066,.688,.636,.055,1.232,1.262)
    for i in range(6):a.box('filter-metal',(x,.812+i*.076,1.275),(.593,.033,.061))
panel('filter-dark',0,1.433,.692,.275,.054,1.227,1.284)
panel('filter-lit',0,1.503,.523,.065,.016,1.281,1.312)
for x in [-.20,0,.20]:a.box('filter-metal',(x,1.279,1.300),(.077,.071,.056))
# Weatherproof split cabinet, stepped retaining foot and visible terminators.
plate('cab-dark',.103,3.91,2.75,.13,t=.203)
plate('cab-metal',.24,3.68,2.53,.145,t=.094)
panel('cab-dark',0,1.715,3.56,2.82,.194,-1.08,1.08)
panel('cab-enamel',0,3.176,3.68,.37,.11,-1.14,1.14)
for x in [-1.149,0,1.149]:
    panel('cab-metal',x,1.73,1.118,2.629,.075,1.065,1.166)
    panel('cab-enamel',x,1.74,1.012,2.498,.061,1.161,1.204)
    panel('cab-dark',x,1.079,.778,.806,.059,1.197,1.231)
    for j in range(8):a.box('cab-metal',(x,.769+j*.080,1.247),(.645,.029,.053))
    panel('cab-dark',x,2.476,.705,.272,.048,1.198,1.237)
    a.box('cab-lit',(x-.15,2.482,1.259),(.104,.080,.045))
    a.box('cab-metal',(x+.087,2.482,1.248),(.215,.045,.039))
    a.box('cab-dark',(x+.392,1.818,1.246),(.066,.293,.059))
    for j in [-1,1]:
        xx=x+j*.162
        a.cyl('cab-metal',(xx,3.349,-.39),.082,.130,seg=8)
        hose('cab-pipe',[(xx,3.383,-.39),(xx,3.462,-.40),(xx,3.489,-.49),(xx,3.489,-.656),(xx,3.438,-.881),(xx,3.28,-1.029),(xx,3.04,-1.098)],.045,6)
    a.box('cab-metal',(x,3.048,-1.127),(.436,.238,.190))
    for sx in [-1,1]:
        for y in [.474,2.938]:a.box('cab-dark',(x+sx*.429,y,1.226),(.058,.048,.045))
pal={'dark':(.22,.25,.29),'metal':(.54,.58,.59),'enamel':(.56,.64,.59),'pipe':(.60,.34,.21),'lit':(.60,.56,.30)}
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
    m=bpy.data.materials.new(mat);m.diffuse_color=(*pal[mat.split('-')[1]],1);me.materials.append(m)
    o=bpy.data.objects.new(a.name+' / '+mat,me);bpy.context.collection.objects.link(o);objects.append(o)
root=pathlib.Path(__file__).resolve().parents[2]
print(json.dumps(export_pwm(objects,root/'dist/assets/m13/quarantine-equipment.pwm.gz',{o.data.materials[0].name:{'alpha':1} for o in objects},'m13_quarantine_equipment.py')))
