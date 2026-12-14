"""Metre-scale outdoor coolant condenser for the fictional VEILLE clinic."""
import bpy, math, sys
from pathlib import Path
from math import sin, cos, pi
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mat(n,col,m,r):
    a=bpy.data.materials.new(n);a.use_nodes=True;p=a.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*col,1);p.inputs['Metallic'].default_value=m;p.inputs['Roughness'].default_value=r
    return a
case=mat('Tôle thermolaquée gris pierre',(.237,.264,.251),.43,.57)
rail=mat('Galvanisé satiné et fixations',(.362,.393,.384),.74,.44)
back=mat('Grilles, gorges et silentblocs',(.041,.050,.048),.30,.73)
fan=mat('Hélices composites fixes',(.100,.119,.110),.25,.62)
copper=mat('Cuivre oxydé des raccords',(.159,.102,.049),.68,.64)
def box(n,x,y,z,w,h,d,m,r=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y))
    o=bpy.context.object;o.name=n;o.dimensions=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.data.materials.append(m)
    if r:
        q=o.modifiers.new('Pli de tôle', 'BEVEL');q.width=r;q.segments=1;bpy.ops.object.modifier_apply(modifier=q.name)
        q=o.modifiers.new('Normales de chantier','WEIGHTED_NORMAL');q.keep_sharp=True;bpy.ops.object.modifier_apply(modifier=q.name)
    return o
def cyl(n,x,y,z,r,depth,m,axis='z',vertices=12):
    rad=(pi/2,0,0) if axis=='z' else (0,0,0) if axis=='y' else (0,pi/2,0)
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=r,depth=depth,location=(x,-z,y),rotation=rad)
    o=bpy.context.object;o.name=n;o.data.materials.append(m);return o
def torus(n,x,y,z,R,r,m,N=24):
    bpy.ops.mesh.primitive_torus_add(major_segments=N,minor_segments=6,major_radius=R,minor_radius=r,location=(x,-z,y),rotation=(pi/2,0,0))
    o=bpy.context.object;o.name=n;o.data.materials.append(m)
def blade(x,y,z,theta):
    # Tapered and swept static impeller blades, behind the actual cage.
    pp=[(.079,-.029,.006),(.19,-.103,-.012),(.31,-.091,-.021),(.329,-.011,-.014),(.28,.047,.003),(.16,.049,.015)]
    vs=[]
    for layer in [0,.013]:
        for u,v,w in pp:vs.append((x+u*cos(theta)-v*sin(theta),-(z+w+layer),y+u*sin(theta)+v*cos(theta)))
    n=len(pp);faces=[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    mesh=bpy.data.meshes.new('Profil aube');mesh.from_pydata(vs,[],faces);mesh.update()
    o=bpy.data.objects.new('Aube du ventilateur',mesh);bpy.context.collection.objects.link(o);o.data.materials.append(fan)
for x in [-.73,.73]:
    for z in [-.25,.25]:
        box('Pied caoutchouc',x,.023,z,.22,.046,.20,back,.010)
        box('Patte de fixation',x,.070,z,.18,.068,.14,rail,.012)
        for i in [-1,1]:cyl('Tête de boulon',x+i*.065,.107,z,.019,.016,rail,axis='y',vertices=6)
box('Bâti',0,.197,-.03,1.98,.20,.74,case,.022)
box('Dorsale et batterie',0,.888,-.206,1.94,1.275,.39,case,.045)
for x in [-.958,.958]:box('Aile formée',x,.80,.077,.091,1.36,.40,case,.022)
box('Toit démontable en tôle pliée',0,1.505,-.014,2.01,.108,.82,case,.029)
box('Face inférieure technique',0,.362,.281,1.92,.291,.11,case,.020)
box('Traverse acier',0,.565,.280,1.94,.075,.147,rail,.009)
for i in range(10):box('Barre basse du radiateur',-.812+i*.180,.375,.344,.111,.048,.021,back,.004)
for x in [-.478,.478]:
    box('Panneau de ventilation',x,1.026,.255,.939,.892,.117,case,.020)
    cyl('Puits de ventilateur',x,1.018,.325,.380,.034,back,vertices=24)
    torus('Rebord embouti',x,1.018,.384,.375,.030,rail)
    cyl('Moteur central',x,1.018,.376,.082,.069,fan)
    for k in range(5):blade(x,1.018,.360,k*2*pi/5+(.21 if x<0 else -.10))
    for k in range(3):
        torus('Cercles de la grille',x,1.018,.426,.106+.111*k,.008,rail,N=20)
    for k in range(5):
        h=-.26+.13*k;length=2*math.sqrt(.35*.35-h*h)
        box('Barreau de la grille',x,1.018+h,.427,length,.010,.013,rail)
    for x0 in [-.40,.40]:
        for y in [.654,1.387]:cyl('Vis de platine',x+x0,y,.329,.017,.024,rail,vertices=6)
for y in [.615,.878]:
    cyl('Manchon de bride',.995,y,-.208,.058,.104,rail,axis='x')
    cyl('Raccord de cuivre',1.045,y,-.208,.043,.11,copper,axis='x')
for m in [case,rail,back,fan,copper]:
    objs=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.data.materials[0]==m]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join();bpy.context.object.name=m.name
out=Path(sys.argv[sys.argv.index('--')+1]);out.parent.mkdir(parents=True,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(out), export_format='GLB', export_yup=True)
