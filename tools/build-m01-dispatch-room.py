"""Blender source for the AEGIS 07 dispatch furniture and battery-backed radio.
blender -b -t 2 -P tools/build-m01-dispatch-room.py -- /tmp/Caserne-07-Salle-de-veille.blend
"""
import bpy
import gzip
import math
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups = {name: [] for name in ('Console','RadioTable','Radio')}
part='Console'
def v(p): return (p[0],-p[2],p[1])
def mat(n,c,m,r):
    a=bpy.data.materials.new(n);a.use_nodes=True;a.diffuse_color=(*c,1)
    bs=a.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(*c,1)
    bs.inputs['Metallic'].default_value=m
    bs.inputs['Roughness'].default_value=r
    return a
enamel=mat('Cuve · émail bleu pétrole',(.080,.218,.221),.36,.53)
ivory=mat('Tableau · ivoire mat',(.38,.411,.351),.21,.66)
steel=mat('Métal nu · acier galvanisé',(.37,.40,.42),.72,.47)
grey=mat('Métal nu · acier bruni',(.069,.089,.092),.57,.58)
rubber=mat('EPDM · joints gainés',(.018,.026,.027),.05,.82)
red=mat('Repère rouge · Basse tension',(.43,.076,.054),.08,.56)
brass=mat('Laiton · raccords',(.45,.28,.086),.65,.45)
amber=mat('Jauge · ambrée',(.50,.291,.060),.10,.44)
pilot=mat('Voyant puissance',(.50,.292,.067),.13,.46)

def keep(o,n,m,b=0.):
    o.name=n;o.data.materials.append(m);groups[part].append(o)
    if b:
        bevel=o.modifiers.new('Pli de tôle','BEVEL')
        bevel.width=b;bevel.segments=1;bevel.harden_normals=True
        o.modifiers.new('Normales pondérées','WEIGHTED_NORMAL')
    return o
def box(n,p,d,m,b=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=v(p))
    o=bpy.context.object;o.scale=(d[0],d[2],d[1])
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return keep(o,n,m,b)
def tube(n,a,b,r,m,segs=8,r2=None):
    a,b=Vector(v(a)),Vector(v(b));u=b-a
    bpy.ops.mesh.primitive_cone_add(vertices=segs,radius1=r,radius2=r if r2 is None else r2,depth=u.length,location=(a+b)/2)
    o=bpy.context.object;o.rotation_euler=u.to_track_quat('Z','Y').to_euler()
    return keep(o,n,m)
def mesh(n,points,faces,m):
    geo=bpy.data.meshes.new(n);geo.from_pydata([v(p) for p in points],[],faces);geo.update()
    o=bpy.data.objects.new(n,geo);bpy.context.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
    return keep(o,n,m)
def section(n,profile,front,back,m):
    # Extrude cross-section in (depth, height) along local x.
    np=len(profile)
    return mesh(n,[(x,y,z) for x in (front,back) for z,y in profile],
       [list(range(np-1,-1,-1)),list(range(np,2*np))]+
       [[i,(i+1)%np,np+(i+1)%np,np+i] for i in range(np)],m)


lam=mat('Stratifié · linoléum noir bleuté',(.043,.058,.068),.05,.68)
powder=mat('Émail · bleu AEGIS vieilli',(.063,.175,.192),.23,.56)
al=mat('Métal nu · aluminium satiné',(.45,.46,.43),.68,.44)
warm=mat('Bois · hêtre de la régie',(.284,.155,.079),.01,.70)
vent=mat('Grille de haut-parleur',(.025,.034,.037),.31,.72)
dial=mat('Affichage canal 07',(.14,.46,.42),.11,.40)
tick=mat('Gravures claires',(.68,.65,.49),.04,.68)

# Three work bays, occupied independently. The top still supports the original main courante.
for z in (-2.4,0,2.4):
    p=[(-.78,z-1.165),(.61,z-1.165),(.78,z-.998),(.78,z+.998),(.61,z+1.165),(-.78,z+1.165)]
    def plate(n,y,h,m):
        pts=[(x,yy,zz) for yy in (y-h,y) for x,zz in p]
        return mesh(n,pts,[[0,1,2,3,4,5],[11,10,9,8,7,6]]+[[i,(i+1)%6,(i+1)%6+6,i+6] for i in range(6)],m)
    plate('Plateau usiné à angles biseautés',1,.036,lam)
    plate('Ceinture de plateau bleu AEGIS',.964,.066,powder)
    box('Goulotte sous le fond',(-.57,.82,z),(.23,.115,2.26),grey,.008)
    for dz in (-.77,.77):
        zz=z+dz
        # The knee space opens towards the corridor (positive x).
        box('Pied incliné · platine',(-.22,.042,zz),(1.04,.084,.173),grey,.012)
        section('Montant plié avec retour',[(zz-.083,.082),(zz+.083,.082),(zz+.075,.75),(zz+.119,.89),(zz-.120,.89),(zz-.073,.71)],-.56,-.44,powder)
        tube('Jambe de force',(-.43,.68,zz),(.45,.887,zz),.027,steel,6)
    box('Rebord postérieur porteur',(-.67,.996,z),(.20,.104,2.26),powder,.009)
    for zz in (z-.63,z+.63):
        tube('Passe câble noyé',(-.5,1.001,zz),(-.5,1.011,zz),.032,rubber,8)
    box('Clavier · châssis profilé',(.30,1.021,z),(.265,.041,.44),grey,.010)
    for row in range(4):
        for k in range(8):
            box('Touches encaissées',(.202+row*.057,1.044,z-.171+k*.049),(.041,.014,.038),al if row==3 else rubber)
    box('Poignet de saisie',(.46,1.017,z),(.048,.026,.44),rubber,.006)
    box('Pavé de commande',(.34,1.018,z+.39),(.22,.036,.184),grey,.009)
    box('Surface tactile mate',(.34,1.039,z+.39),(.17,.007,.133),powder,.005)
    for dz in (-.13,.14):
        tube('Gaine depuis le plateau',(-.55,.755,z+dz),(-.66,.47,z+dz),.019,rubber,6)
        tube('Gaine vers la traversée basse',(-.66,.47,z+dz),(-.76,.39,z+dz),.019,rubber,6)
    box('Trappe sous pupitre',(-.701,.28,z),(.102,.38,.26),powder,.010)
    for yy in (.16,.21,.26):box('Ouïe basse',(-.646,yy,z),(.006,.013,.147),vent)

part='RadioTable'
box('Plan de travail hêtre', (0,.872,0),(3.16,.056,.96),warm,.022)
box('Arête protégée', (0,.834,-.449),(3.14,.051,.056),powder,.010)
for x in (-1.265,1.265):
    for z in (-.365,.365):
        tube('Pied tubulaire', (x,.041,z),(x,.837,z*.78),.048,grey,6)
        box('Patin de réglage',(x,.019,z),(.151,.038,.147),rubber,.018)
    tube('Entretoise visible',(x,.25,-.361),(x,.25,.361),.031,al,6)
box('Tablette basse pour alimentations',(.38,.244,.08),(2.12,.037,.58),powder,.009)
box('Bloc batterie ventilé',(.97,.42,.09),(.56,.31,.43),grey,.016)
for y in (.36,.41,.46):box('Aération bloc batterie',(.97,y,-.132),(.38,.013,.012),vent)
tube('Gaine vers la prise de table',(.97,.51,.28),(.97,.86,.37),.023,rubber,7)

part='Radio'
# Forward is local +Z, matched to the physical doc-radio focus facing the aisle.
neg=.226
for x in (-.288,.288):
    for z in (-.326,-.115):
        box('Silentbloc de châssis',(x,.025,z),(.073,.05,.077),rubber,.010)
outline=[(-.43,.046),(-.043,.046),(-.018,.102),(-.074,.243),(-.121,.295),(-.418,.295),(-.444,.248)]
section('Capot radio à façade inclinée',outline,-.298,.298,powder)
for x in (-.308,.308):
    section('Joue alu enveloppante',outline,x-.023,x+.023,grey)
    for z in (-.397,-.137):
        tube('Tête de vis', (x+(-.023 if x<0 else .023),.21,z),(x+(-.027 if x<0 else .027),.21,z),.015,al,6)
def slab(n,x,y,z,w,h,m):
    o=box(n,(x,y,z),(w,h,.014),m,.004)
    o.rotation_euler.x=math.radians(-18)
    return o
slab('Cache-écran noir',-.125,.212,-.068,.252,.088,grey)
slab('Verre du canal 07',-.125,.214,-.054,.218,.065,vent)
# Small seven-segment digits; readable as a real radio readout, not a floating label.
def segments(x,y,z,ids):
    for i,(dx,dy,w,h) in enumerate([(0,.017,.024,.004),(.014,.009,.004,.014),(.014,-.009,.004,.014),(0,-.017,.024,.004),(-.014,-.009,.004,.014),(-.014,.009,.004,.014),(0,0,.024,.004)]):
        if i in ids:box('Segment VFD',(x+dx,y+dy,z-dy*.31),(w,h,.005),dial)
segments(-.183,.214,-.043,{0,1,2,3,4,5})
segments(-.141,.214,-.043,{0,1,2})
for y in (.171,.194,.217,.240):
    box('Fente haut-parleur',(.132,y,-.066-(y-.212)*.34),(.129,.010,.008),vent)
for x in (-.218,-.148,-.078,-.008,.062):
    box('Sélecteur de préposition',(x,.108,-.011),(.047,.031,.023),al if x==-.218 else grey,.005)
for x,r in ((.241,.046),(.151,.028)):
    tube('Bague de défilement',(x,.117,-.025),(x,.113,.008),r,al,12)
    tube('Potentiomètre cannelé',(x,.113,.008),(x,.111,.044),r*.84,rubber,12)
    box('Trait du potentiomètre',(x,.132,.046),(.005,.017,.005),tick)
for z in (-.39,-.366,-.342,-.318,-.294,-.270):
    box('Lames de ventilation du capot',(0,.296,z),(.398,.006,.010),vent)
tube('Traversée d’antenne',(.252,.287,-.386),(.252,.327,-.386),.031,al,8)
tube('Antenne sur axe',(.252,.325,-.386),(.264,.71,-.418),.009,rubber,7,r2=.005)
# Micro à main dans un berceau, avec cordon tire-bouchon, sans collision ajoutée.
box('Berceau de micro',(.443,.021,-.233),(.116,.042,.29),grey,.012)
box('Corps du micro',(.443,.068,-.221),(.084,.054,.21),rubber,.015)
box('Grille de micro',(.443,.091,-.154),(.062,.014,.055),al,.009)
for i in range(4):box('Fente de microphone',(.443,.099,-.173+i*.012),(.053,.004,.005),vent)
pts=[(.443+.0028*i,.046+.016*math.sin(math.tau*i/6),-.331+.016*math.cos(math.tau*i/6)) for i in range(27)]
pts=list(reversed(pts))
for i,(a1,b1) in enumerate(zip(pts,pts[1:])):tube('Cordon spiralé',a1,b1,.0055,rubber,5)
tube('Raccord de cordon',(.443,.046,-.315),(.29,.089,-.309),.007,rubber,6)

out=Path(sys.argv[sys.argv.index('--')+1]).resolve()
for name,objects in groups.items():
    coll=bpy.data.collections.new(name);bpy.context.scene.collection.children.link(coll)
    for ob in objects:
        for old in list(ob.users_collection):old.objects.unlink(ob)
        coll.objects.link(ob)
bpy.ops.wm.save_as_mainfile(filepath=str(out))
tris=0
for name,objects in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for ob in objects:
        ob.select_set(True);bpy.context.view_layer.objects.active=ob
        for mod in list(ob.modifiers):bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.ops.object.join()
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    ob=bpy.context.object;ob.name=name
    uv=ob.data.uv_layers.new(name='Surface métrique')
    for polygon in ob.data.polygons:
        nx,ny,nz=map(abs,polygon.normal)
        a,b=(0,2) if ny>=max(nx,nz) else (1,2) if nx>=nz else (0,1)
        for i in polygon.loop_indices:
            p=ob.data.vertices[ob.data.loops[i].vertex_index].co
            uv.data[i].uv=(p[a]/1.8,p[b]/1.8)
    for layer in list(ob.data.uv_layers):
        if layer.name!='Surface métrique':ob.data.uv_layers.remove(layer)
    ob.data.calc_loop_triangles();tris+=len(ob.data.loop_triangles)
with tempfile.TemporaryDirectory() as work:
    path=Path(work)/'dispatch-room.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<83000 and tris<6300,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m01-workshop/dispatch-room.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
