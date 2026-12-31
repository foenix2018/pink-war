"""Entrée du hangar B creusée dans la falaise : massif de béton, tablier, soutènement, éclairage, rochers de raccord.
python portail.py  ->  dist/assets/aegis-rd/entree-vallee.glb.gz   (repère : la vallée ; percer.py doit être passé avant)"""
import bpy,bmesh,math,gzip,tempfile,numpy as np
from pathlib import Path
from mathutils import Vector,noise
from mathutils.bvhtree import BVHTree
import sys;sys.path.insert(0,str(Path(__file__).parent))
D=Path(__file__).resolve().parents[3]/'dist/assets';OUT=D/'aegis-rd/entree-vallee.glb.gz'
bpy.ops.wm.read_factory_settings(use_empty=True);rg=np.random.default_rng(202)
B=lambda x,y,z:Vector((x,-z,y))                                        # jeu -> Blender
def image(p,t=512):
    i=bpy.data.images.load(str(D/p));i.scale(t,t);i.pack();return i
def matiere(n,c=(1,1,1),r=.8,m=0,tex=None,nor=None,em=None,force=1.5):
    a=bpy.data.materials.new(n);a.use_nodes=True;N=a.node_tree;b=N.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;b.inputs['Base Color'].default_value=(*c,1)
    if em:b.inputs['Emission Color'].default_value=(*em,1);b.inputs['Emission Strength'].default_value=force;return a
    if tex:
        t=N.nodes.new('ShaderNodeTexImage');t.image=image(tex);x=N.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;x.inputs[7].default_value=(*c,1);N.links.new(t.outputs[0],x.inputs[6]);N.links.new(x.outputs[2],b.inputs['Base Color'])
    if nor:
        t=N.nodes.new('ShaderNodeTexImage');t.image=image(nor);t.image.colorspace_settings.name='Non-Color';q=N.nodes.new('ShaderNodeNormalMap');q.inputs[0].default_value=.8;N.links.new(t.outputs[0],q.inputs[1]);N.links.new(q.outputs[0],b.inputs['Normal'])
    return a
M=dict(beton=matiere('Béton banché de l’entrée',(.60,.58,.57),.86,0,'m18/mat-coffrage-c.webp','m18/mat-coffrage-n.webp'),
 dalle=matiere('Dalle du tablier',(.42,.41,.42),.9,0,'m18/mat-beton-c.webp'),
 toit=matiere('Gravier du toit',(.5,.47,.46),1,0,'m18/mat-gravier-c-m.webp'),
 roche=matiere('Roche de raccord',(.62,.55,.52),.95,0,'creuset/mat-roche-c-m.webp'),
 acier=matiere('Acier graphite',(.055,.06,.07),.6,.35),clair=matiere('Acier galvanisé',(.33,.34,.36),.62,.2),
 jaune=matiere('Peinture de sécurité',(.72,.40,.03),.6),noir=matiere('Peinture noire',(.018,.018,.02),.75),blanc=matiere('Marquage blanc',(.86,.85,.82),.8),
 lampe=matiere('Projecteurs',em=(1,.86,.68),force=6),rouge=matiere('Balises rouges',em=(1,.05,.06),force=5),guide=matiere('Bandeaux de guidage',em=(1,.28,.55),force=1.1))
E={'beton':3.8,'dalle':3.6,'toit':1.6,'roche':3.4};O=[]
def poser(bm,mat,lisse=False):
    me=bpy.data.meshes.new(mat);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();me.materials.append(M[mat])
    for p in me.polygons:p.use_smooth=lisse
    o=bpy.data.objects.new(mat,me);bpy.context.collection.objects.link(o);O.append((mat,o));return o
def prisme(mat,profil,axe,a,b,ch=.03,seg=1,lisse=False):
    """profil 2D extrudé : axe 'x' (profil z,y), 'y' (profil x,z) ou 'z' (profil x,y)"""
    f={'x':lambda p,t:B(t,p[1],p[0]),'y':lambda p,t:B(p[0],t,p[1]),'z':lambda p,t:B(p[0],p[1],t)}[axe];bm=bmesh.new();A=[bm.verts.new(f(p,a)) for p in profil];C=[bm.verts.new(f(p,b)) for p in profil];n=len(profil)
    bm.faces.new(A);bm.faces.new(C[::-1])
    for i in range(n):bm.faces.new((A[i],A[(i+1)%n],C[(i+1)%n],C[i]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if ch:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=ch,segments=seg,profile=.6,affect='EDGES',clamp_overlap=True)
    return poser(bm,mat,lisse)
def bloc(mat,x0,x1,y0,y1,z0,z1,ch=.03,seg=1):return prisme(mat,[(x0,y0),(x1,y0),(x1,y1),(x0,y1)],'z',z0,z1,ch,seg)
def tour(mat,c,r,axe,L,n=18,ch=.012):
    P=[(c[0]+r*math.cos(i/n*math.tau),c[1]+r*math.sin(i/n*math.tau)) for i in range(n)];return prisme(mat,P,axe,c[2],c[2]+L,ch)
G,Dr=8.55,25.85                                                         # nu intérieur des piédroits
# --- piédroits : fruit vers l'avant, éperons, joints de banchage creux
for x0,x1,s in((6.95,G,-1),(Dr,27.45,1)):
    f=-13 if s<0 else -1.55;pr=[(f,0),(.55,0),(.15,5.05),(f,5.05)]                  # à droite, le grand hall passe derrière la façade
    prisme('beton',pr,'x',x0,x1,.06,2)
    for z in(-3.4,-6.2,-9.0) if s<0 else ():prisme('beton',[(z,0),(z+.5,0),(z+.5,4.3),(z,4.9)],'x',(x0-.42 if s<0 else x1-.1),(x0+.1 if s<0 else x1+.42),.04)
    for y in(1.25,2.5,3.75):bloc('noir',x0+.12,x1-.12,y-.012,y+.012,.0,.585-.08*y,0)
    for y in(.62,1.87,3.12,4.37):
        for x in(x0+.38,x1-.38):tour('noir',(x,y,.46-.08*y),.035,'z',.09,10,0)
    # cornière d'acier et bourrelets de protection du passage
    k=G if s<0 else Dr;q=(k-.10,k+.045) if s<0 else (k-.045,k+.10);bloc('acier',*q,0,4.6,-.55,.62,.018)
    for i in range(7):
        y=.08+i*.17;prisme('jaune' if i%2==0 else 'noir',[(q[0]-.02,y),(q[1]+.02,y),(q[1]+.02,y+.17),(q[0]-.02,y+.17)],'z',.50,.66,.008)
    for y in np.arange(.3,4.5,.6):tour('clair',(q[1]-.03 if s<0 else q[0]+.03,y+.9 if y<1.3 else y,.62),.022,'z',.03,8,.004)
# --- linteau : sous-face biaise, nervures, larmier
prisme('beton',[(-1.55,4.92),(-.35,4.72),(.35,4.98),(.62,5.35),(.62,7.55),(.42,7.9),(-1.55,7.9)],'x',6.95,27.45,.06,2)
for x in np.linspace(8.2,26.2,10):prisme('beton',[(.55,5.45),(.86,5.75),(.86,7.25),(.55,7.45)],'x',x-.16,x+.16,.035)
for y in(6.2,6.95):bloc('noir',7.05,27.35,y-.011,y+.011,.55,.633,0)
bloc('acier',G-.05,Dr+.05,4.60,4.80,-.50,.36,.02);bloc('clair',6.9,27.5,7.86,7.95,.32,.72,.02)
# --- toit : dalle, acrotère, gravier, ventilation, trappe, antenne
bloc('beton',6.95,27.45,7.3,7.62,-13,-1.4,.04);bloc('toit',7.3,27.1,7.6,7.66,-13,-1.7,0)
for a in((6.95,7.25,-13,-1.4),(27.15,27.45,-13,-1.4)):bloc('beton',a[0],a[1],7.5,7.98,a[2],a[3],.04)
for x in(10.6,20.4):
    bloc('beton',x-.95,x+.95,7.6,7.85,-4.9,-3.1,.04);bloc('clair',x-.8,x+.8,7.8,8.75,-4.75,-3.25,.05,2);bloc('acier',x-.92,x+.92,8.72,8.84,-4.87,-3.13,.03)
    for i in range(7):y=7.93+i*.105;prisme('acier',[(-3.26,y),(-3.17,y-.05),(-3.15,y-.03),(-3.25,y+.03)],'x',x-.68,x+.68,0)
bloc('acier',14.6,15.6,7.64,7.80,-4.2,-3.2,.03);tour('clair',(15.1,-3.35,7.80),.05,'y',.12,10)
tour('clair',(24.6,-3.6,7.6),.16,'y',.25,14);tour('clair',(24.6,-3.6,7.8),.045,'y',3.0,10);[bloc('clair',24.6-w,24.6+w,y-.02,y+.02,-3.63,-3.57,.008) for w,y in((.7,10.3),(.5,10.0),(.3,9.7))];tour('rouge',(24.6,-3.6,10.8),.06,'y',.12,10)
# --- éclairage : projecteurs sur console, balises, bandeau de guidage au sol
for x in(10.3,15.0,19.4,24.1):
    prisme('acier',[(.6,5.62),(1.15,5.50),(1.15,5.60),(.6,5.80)],'x',x-.06,x+.06,.01);prisme('acier',[(1.0,5.36),(1.42,5.26),(1.46,5.44),(1.04,5.56)],'x',x-.42,x+.42,.03,2);prisme('lampe',[(1.03,5.352),(1.39,5.262),(1.385,5.245),(1.025,5.335)],'x',x-.36,x+.36,0)
    for k in range(6):bloc('acier',x-.36+k*.14,x-.34+k*.14,5.5,5.62,1.08,1.36,0)
for x in(7.75,26.65):tour('acier',(x,.95,5.1),.13,'y',.07,14);tour('rouge',(x,.95,5.17),.09,'y',.16,14);prisme('acier',[(.5,5.02),(1.1,5.02),(1.1,5.10),(.5,5.10)],'x',x-.14,x+.14,.01)
# --- tablier : dalles coulées, joints, rive cassée, rigole, marquages
xs=[G-.05,11.45,14.3,17.2,20.1,22.95,Dr+.05];zs=[-1.6,1.4,4.3,7.2]
for i in range(6):
    for k in range(3):
        a,b,c,d=xs[i]+.012,xs[i+1]-.012,zs[k]+.012,zs[k+1]-.012;P=[(a,c),(b,c)]
        P+=[(b,d),(a,d)] if k<2 else [(b,d+rg.uniform(-.1,.25))]+[(b+(a-b)*t,d+rg.uniform(-.28,.42)) for t in np.linspace(.12,.88,8)]+[(a,d+rg.uniform(-.1,.25))]
        prisme('dalle',P,'y',-.30,.016+rg.uniform(-.004,.004),.012)
bloc('acier',G,Dr,.012,.028,.72,1.02,0)
for x in np.arange(G+.15,Dr-.1,.115):bloc('noir',x,x+.05,.02,.031,.76,.98,0)
for x in(G+.55,Dr-.55):
    bloc('blanc',x-.06,x+.06,.012,.024,1.3,6.9,0)
    for z in np.arange(1.7,7,1.3):bloc('acier',x+(-.32 if x<17 else .12),x+(-.12 if x<17 else .32),.012,.05,z,z+.55,.008);bloc('guide',x+(-.27 if x<17 else .17),x+(-.17 if x<17 else .27),.05,.056,z+.06,z+.49,0)
for i in range(29):
    x=G+.9+i*.55
    if x<Dr-1.1:prisme('jaune',[(x,1.12),(x+.27,1.12),(x+.52,1.42),(x+.25,1.42)],'y',.012,.0235,0)
# --- potelets et chaîne de rive
for x in(G-.75,Dr+.75):
    for z in(1.5,3.9,6.3) if x<17 else ():
        tour('jaune',(x,z,-.2),.085,'y',1.15,16,.02);tour('noir',(x,z,.55),.088,'y',.16,16,0)
# --- soutènement de droite : gabions en gradins (cages d'acier, pierres)
def pierre(c,r):
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=1,radius=1);g=rg.uniform(0,99)
    for v in bm.verts:
        n=v.co.copy();k=1+.35*noise.noise(n*1.7+Vector((g,g,0)));v.co=Vector((n.x*r[0],n.y*r[1],n.z*r[2]))*k+c
    return bm
for z0,z1,H in((.75,2.7,2),(2.72,4.67,2),(4.69,6.64,1)):
    for e in range(H):
        x0=26.02+e*.5;bm=bmesh.new()
        for ix in range(3):
            for iy in range(3):
                for iz in range(6):
                    if ix==1 and iy<2 and 0<iz<5:continue
                    q=pierre(B(x0+.18+ix*.33,e+.17+iy*.33,z0+.18+iz*.32),(.2,.2,.19));me=bpy.data.meshes.new('t');q.to_mesh(me);q.free();bm.from_mesh(me);bpy.data.meshes.remove(me)
        poser(bm,'roche');X0,X1=x0,x0+1
        for y in np.arange(0,1.01,.2):
            for x in(X0,X1):bloc('clair',x-.006,x+.006,e+y-.006,e+y+.006,z0,z1,0)
        for z in np.arange(z0,z1+.01,.195):bloc('clair',X0-.006,X0+.006,e,e+1,z-.006,z+.006,0);bloc('clair',X0,X1,e+.994,e+1.006,z-.006,z+.006,0)
# --- inscription au pochoir
def texte(t,x,y,z,h):
    c=bpy.data.curves.new(t,'FONT');c.body=t;c.size=h;c.align_x='CENTER';c.extrude=.006;c.resolution_u=3;o=bpy.data.objects.new(t,c);bpy.context.collection.objects.link(o);o.rotation_euler=(math.pi/2,0,0);o.location=B(x,y,z);bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));me.transform(o.matrix_world);bpy.data.objects.remove(o);me.materials.clear();me.materials.append(M['blanc']);q=bpy.data.objects.new('blanc',me);bpy.context.collection.objects.link(q);O.append(('blanc',q))
texte('AEGIS  ·  HANGAR B',17.2,6.30,.872,.62)
# --- rochers de raccord : blocs déchiquetés tassés contre le massif et sur le bord du toit
def rocher(x,y,z,r):
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1);g=Vector(rg.uniform(0,90,3));e=Vector(rg.uniform(.75,1.25,3))
    pl=[(Vector(rg.normal(size=3)).normalized(),rg.uniform(.55,.85)) for _ in range(9)]
    for v in bm.verts:
        p=v.co.copy()
        for n,d in pl:
            k=p.dot(n)-d
            if k>0:p-=n*k
        p*=1+.16*noise.noise(p*2.1+g)+.07*noise.noise(p*5+g);v.co=Vector((p.x*e.x,p.y*e.y,p.z*e.z*.85))*r+B(x,y,z)
    poser(bm,'roche')
for x,y,z,r in((5.9,.3,-4.6,1.0),(6.1,.2,-7.2,1.5),(5.8,1.9,-8.6,1.7),(6.2,4.2,-9.6,1.8),(6.4,6.6,-9.9,1.7),(6.6,.1,-2.6,.6),(28.4,1.6,-1.6,1.5),(28.6,4.0,-2.2,1.7),(28.4,6.4,-2.9,1.6),(29.3,2.9,.6,1.4),(28.2,.9,.5,.8),(28.5,8.2,-4.0,1.7),
 (8.2,8.0,-10.4,1.4),(10.6,8.1,-10.1,1.6),(13.2,8.0,-9.4,1.5),(15.8,8.1,-8.6,1.6),(18.2,8.0,-7.4,1.5),(20.8,8.2,-6.6,1.6),(23.2,8.1,-5.5,1.5),(25.6,8.2,-4.9,1.6),(27.6,.7,6.6,.9),(28.2,1.3,7.9,1.0),(27.2,.45,8.4,.7)):rocher(x,y,z,r)
# --- UV métriques, normales, occlusion cuite dans les couleurs de sommet
from percer_lire import falaise
T=falaise();P=[];F=[]
for m,o in O:
    b=len(P);P+=[v.co.copy() for v in o.data.vertices];F+=[tuple(b+i for i in p.vertices) for p in o.data.polygons]
b=len(P);P+=[Vector(v) for v in T];F+=[(i,i+1,i+2) for i in range(b,b+len(T),3)]
bvh=BVHTree.FromPolygons(P,F);R=[]
for i in range(26):
    a=math.acos(math.sqrt(1-(i+.5)/26));f=i*2.39996;R.append(Vector((math.sin(a)*math.cos(f),math.sin(a)*math.sin(f),math.cos(a))))
groupe={}
for m,o in O:groupe.setdefault(m,[]).append(o)
for m,L in groupe.items():
    if m in('beton','dalle'):                                          # faces assez fines pour porter l'occlusion
        for o in L:
            bm=bmesh.new();bm.from_mesh(o.data)
            for _ in range(5):
                e=[q for q in bm.edges if q.calc_length()>1.5]
                if not e:break
                bmesh.ops.subdivide_edges(bm,edges=e,cuts=1,use_grid_fill=True)
            bmesh.ops.triangulate(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free()
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0]
    if len(L)>1:bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active;me=o.data;o.name=me.name='Entrée du hangar / '+M[m].name;uv=me.uv_layers.new(name='UV') if not me.uv_layers else me.uv_layers[0];e=E.get(m,2)
    cuit=M[m].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value==0 or m not in('lampe','rouge','guide');col=me.color_attributes.new('Col','BYTE_COLOR','CORNER') if cuit else None;cache={}
    for p in me.polygons:
        n=p.normal;k=max(range(3),key=lambda i:abs(n[i]))
        for l in p.loop_indices:
            v=me.vertices[me.loops[l].vertex_index].co;uv.data[l].uv=((v.y,v.z),(v.x,v.z),(v.x,v.y))[k];uv.data[l].uv=[q/e for q in uv.data[l].uv]
            if not cuit:continue
            q=(me.loops[l].vertex_index,tuple(round(c,1) for c in n))
            if q not in cache:
                w=Vector((0,0,1)).rotation_difference(n);s=v+n*.03+(p.center-v)*.02;t=0
                for r in R:
                    h=bvh.ray_cast(s,w@r,3.2);t+=1 if h[0] is None else min(1,h[3]/3.2)**.7
                a=.24+.76*t/len(R);j=.93+.10*noise.noise(v*.9)+.05*noise.noise(v*3.1);cache[q]=min(1,a*j)
            a=cache[q];col.data[l].color=(a,a*.985,a*.97,1)
bpy.ops.object.select_all(action='SELECT')
with tempfile.TemporaryDirectory() as t:
    f=Path(t)/'e.glb';bpy.ops.export_scene.gltf(filepath=str(f),export_format='GLB',export_yup=True,export_animations=False,export_image_format='WEBP',export_image_quality=82,export_vertex_color='ACTIVE',export_all_vertex_colors=False);b=f.read_bytes();OUT.write_bytes(gzip.compress(b,9,mtime=0))
print('triangles',sum(len(o.data.loop_triangles) or sum(len(p.vertices)-2 for p in o.data.polygons) for o in bpy.data.objects if o.type=='MESH'),'octets',OUT.stat().st_size,len(bpy.data.objects))
