"""Matériel du terrain d'essai du T-01 : cible basculante et plot de slalom. Modèles originaux.
blender -b -P tools/build-t01-essai.py -- dist/assets/aegis-rd      (ou python avec le module bpy)
"""
import bpy,bmesh,sys,gzip,math
from pathlib import Path
from mathutils import Matrix,Vector
out=Path(sys.argv[sys.argv.index('--')+1]);bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
def mat(n,c,m,r,e=0):
    x=bpy.data.materials.new(n);x.use_nodes=True;b=x.node_tree.nodes['Principled BSDF']
    lin=[((v/255+.055)/1.055)**2.4 if v>10 else v/255/12.92 for v in bytes.fromhex(c)]+[1]
    b.inputs['Base Color'].default_value=lin;b.inputs['Metallic'].default_value=m;b.inputs['Roughness'].default_value=r
    if e:b.inputs['Emission Color'].default_value=lin;b.inputs['Emission Strength'].default_value=e
    return x
M=[mat('Acier','4a525c',.8,.42),mat('Blanc','cfd3d8',.35,.45),mat('Sombre','15191f',.5,.6),mat('Repere','ff4fa1',0,.4,2.2),mat('Orange','d8561c',.05,.55),mat('Caoutchouc','16171a',0,.9)]
class Piece:
    def __init__(s,nom,pivot=(0,0,0)):s.nom=nom;s.bm=bmesh.new();s.p=Vector(pivot)
    def _pose(s,vs,m,mi,bev,seg=2):
        fs={f for v in vs for f in v.link_faces}
        for f in fs:f.material_index=mi
        bmesh.ops.transform(s.bm,matrix=m,verts=vs)
        if bev:
            es=list({e for v in vs for e in v.link_edges if len(e.link_faces)==2 and e.calc_face_angle(0)>.6})
            bmesh.ops.bevel(s.bm,geom=es,offset=bev,segments=seg,profile=.6,affect='EDGES',material=-1)
    def boite(s,x,y,z,a,b,c,mi,bev=.008,rot=(0,0,0)):
        v=bmesh.ops.create_cube(s.bm,size=1)['verts'];R=Matrix.Rotation(rot[2],4,'Z')@Matrix.Rotation(rot[1],4,'Y')@Matrix.Rotation(rot[0],4,'X')
        s._pose(v,Matrix.Translation((x,y,z))@R@Matrix.Diagonal((a,b,c,1)),mi,bev)
    def tube(s,p,q,r,mi,n=14,r2=None):
        p,q=Vector(p),Vector(q);d=q-p;v=bmesh.ops.create_cone(s.bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=d.length)['verts']
        s._pose(v,Matrix.Translation((p+q)/2)@d.to_track_quat('Z','Y').to_matrix().to_4x4(),mi,0)
    def plaque(s,pts,y,e,mi,bev=.006):
        a=[s.bm.verts.new((x,y-e/2,z)) for x,z in pts];b=[s.bm.verts.new((x,y+e/2,z)) for x,z in pts];n=len(pts)
        s.bm.faces.new(a);s.bm.faces.new(b[::-1])
        for i in range(n):s.bm.faces.new((a[i],b[i],b[(i+1)%n],a[(i+1)%n]))
        s._pose(a+b,Matrix(),mi,bev)
    def anneau(s,x,z,y,r0,r1,e,mi,n=40):
        L=[]
        for k in range(n):
            c,d=math.cos(k*math.tau/n),math.sin(k*math.tau/n);L.append([s.bm.verts.new((x+c*r,yy,z+d*r)) for r,yy in ((r0,y),(r0,y-e),(r1,y-e),(r1,y))])
        for k in range(n):
            for j in range(4):
                f=s.bm.faces.new((L[k][j],L[k][(j+1)%4],L[(k+1)%n][(j+1)%4],L[(k+1)%n][j]));f.material_index=mi
    def tour(s,prof,mi,n=28):
        L=[[s.bm.verts.new((math.cos(k*math.tau/n)*r,math.sin(k*math.tau/n)*r,z)) for r,z in prof] for k in range(n)]
        for k in range(n):
            for j in range(len(prof)-1):
                f=s.bm.faces.new((L[k][j],L[(k+1)%n][j],L[(k+1)%n][j+1],L[k][j+1]));f.material_index=mi(j) if callable(mi) else mi
    def fini(s):
        bmesh.ops.recalc_face_normals(s.bm,faces=s.bm.faces)
        for v in s.bm.verts:v.co-=s.p
        me=bpy.data.meshes.new(s.nom);s.bm.to_mesh(me);[me.materials.append(m) for m in M]
        for f in me.polygons:f.use_smooth=True
        o=bpy.data.objects.new(s.nom,me);o.location=s.p;sc.collection.objects.link(o)
        me.set_sharp_from_angle(angle=math.radians(38));return o
# --- cible : silhouette blindée à pans coupés, articulée en bas sur un châssis lesté (face vers −Y, soit +Z en jeu)
c=Piece('Cible',(0,0,.42))
sil=[(-.40,.46),(-.58,.74),(-.58,1.34),(-.36,1.62),(-.23,1.70),(-.25,1.98),(-.13,2.16),(.13,2.16),(.25,1.98),(.23,1.70),(.36,1.62),(.58,1.34),(.58,.74),(.40,.46)]
c.plaque(sil,0,.045,1,.010);c.plaque([(x*.80,1.31+(z-1.31)*.86) for x,z in sil],-.030,.016,2,.005)
c.anneau(0,1.12,-.036,.27,.31,.014,3);c.anneau(0,1.12,-.036,.15,.18,.014,3);c.anneau(0,1.12,-.036,.0,.055,.018,3,24);c.anneau(0,1.93,-.036,.06,.085,.012,3,28)
for x in(-.30,.30):c.boite(x,.055,1.05,.07,.06,1.10,0,.010);c.boite(x,.03,.44,.13,.10,.10,0,.012)
c.boite(0,.055,.80,.62,.045,.07,0,.008);c.boite(0,.055,1.42,.62,.045,.07,0,.008)
for x in(-.46,.46):
    for z in(.80,1.05,1.30):c.tube((x,-.022,z),(x,-.040,z),.016,0,10)
p=Piece('Chassis')
p.boite(0,.10,.07,1.55,.95,.10,2,.016);p.boite(0,-.33,.13,1.35,.10,.10,0,.010);p.boite(0,.52,.13,1.35,.10,.10,0,.010)
p.tube((-.62,0,.42),(.62,0,.42),.030,0,18)
for s in(-1,1):
    p.boite(s*.56,0,.27,.07,.15,.36,0,.010);p.tube((s*.56,.46,.15),(s*.56,.05,.40),.026,0,12);p.boite(s*.66,.10,.15,.18,.60,.08,4,.012)
    p.tube((s*.30,.38,.12),(s*.30,.38,.30),.055,2,18);p.tube((s*.30,.38,.30),(s*.30,.10,.42),.018,0,10)
    for y in(-.28,.46):p.tube((s*.68,y,.12),(s*.68,y,.145),.030,0,8)
p.boite(0,.34,.22,.26,.22,.20,1,.014);p.boite(0,.226,.23,.16,.012,.05,3,.002)
# --- plot de slalom : corps creux, deux bandes claires, embase lestée
q=Piece('Plot')
q.boite(0,0,.022,.40,.40,.044,5,.014)
r=lambda z:.150-.118*(z-.04)/.70
zs=[.040,.055,.23,.235,.35,.355,.45,.455,.55,.555,.70,.735,.74]
q.tour([(.172,.040)]+[(r(z)+(.004 if .23<z<.352 or .45<z<.552 else 0),z) for z in zs[1:-1]]+[(.022,.742),(.0005,.742)],lambda j:1 if j in(3,7) else 4)
ob=[x.fini() for x in(c,p,q)]
# occlusion douce : assombrit les creux et le pied, en couleurs de sommets
from mathutils.bvhtree import BVHTree
def ao(objs):
    P,F=[],[]
    for o in objs:
        k=len(P);P+=[o.matrix_world@v.co for v in o.data.vertices];F+=[tuple(k+i for i in f.vertices) for f in o.data.polygons]
    k=len(P);P+=[Vector(v) for v in((-3,-3,0),(3,-3,0),(3,3,0),(-3,3,0))];F.append((k,k+1,k+2,k+3));t=BVHTree.FromPolygons(P,F)
    D=[Vector(((1-((j+.5)/16))**.5*math.cos(j*2.4),(1-((j+.5)/16))**.5*math.sin(j*2.4),((j+.5)/16)**.5)) for j in range(16)]
    for o in objs:
        a=o.data.color_attributes.new(name='AO',type='BYTE_COLOR',domain='POINT');o.data.color_attributes.active_color=a
        for v in o.data.vertices:
            p=o.matrix_world@v.co;n=(o.matrix_world.to_3x3()@v.normal).normalized();Q=n.to_track_quat('Z','Y');s=0
            for d in D:
                h=t.ray_cast(p+n*.003,Q@d,.4)[3];s+=0 if h is None else 1-h/.4
            g=1-.78*s/16;a.data[v.index].color=(g,g,g,1)
bpy.context.view_layer.update();ao(ob[:2]);ao(ob[2:])
for o in ob:o.select_set(True)
tmp=out/'aegis-t01-essai.glb';bpy.ops.export_scene.gltf(filepath=str(tmp),export_format='GLB',export_vertex_color='ACTIVE',use_selection=True,export_yup=True,export_texcoords=False,export_animations=False)
(out/'aegis-t01-essai.glb.gz').write_bytes(gzip.compress(tmp.read_bytes(),compresslevel=9,mtime=0));tmp.unlink()
print('FINI',sum(len(o.data.polygons) for o in ob))
