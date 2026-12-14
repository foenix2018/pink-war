"""Portable stretcher left with the VEILLE medical team, not tied to gameplay."""
import bpy, math, sys
from pathlib import Path
from mathutils import Vector
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mat(n,col,metal,rough):
    a=bpy.data.materials.new(n);a.use_nodes=True;p=a.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*col,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
    return a
alu=mat('Aluminium anodisé du brancard',(.302,.340,.340),.76,.36)
white=mat('Protection textile blanchie',(.48,.49,.43),.03,.86)
pad=mat('Matelas vinyle bleu ardoise',(.055,.105,.119),.05,.59)
black=mat('Bandages des roues et poignées',(.045,.054,.052),.14,.80)
ochre=mat('Sangles et coque de secours',(.61,.27,.078),.08,.72)
def loc(x,y,z):return (x,-z,y)
def box(n,x,y,z,w,h,d,m,r=0,tilt=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc(x,y,z),rotation=(0,-tilt,0))
    o=bpy.context.object;o.name=n;o.dimensions=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.data.materials.append(m)
    if r:
        q=o.modifiers.new('Bords arrondis','BEVEL');q.width=r;q.segments=2 if r>.022 else 1;bpy.ops.object.modifier_apply(modifier=q.name)
        q=o.modifiers.new('Normales pondérées','WEIGHTED_NORMAL');q.keep_sharp=True;bpy.ops.object.modifier_apply(modifier=q.name)
    return o
def rod(n,a,b,r,m,vertices=8,r2=None):
    a,b=Vector(loc(*a)),Vector(loc(*b));d=b-a
    if r2 is None:r2=r
    bpy.ops.mesh.primitive_cone_add(vertices=vertices,radius1=r,radius2=r2,depth=d.length,location=(a+b)*.5)
    o=bpy.context.object;o.name=n;o.rotation_mode='QUATERNION';o.rotation_quaternion=d.to_track_quat('Z','Y');o.data.materials.append(m)
def pipe(n,coords,r,m):
    for a,b in zip(coords,coords[1:]):rod(n,a,b,r,m)
for z in [-.288,.288]:
    pipe('Châssis longitudinal',[(-.993,.774,z),(-.98,.83,z),(.91,.83,z),(.993,.774,z)],.029,alu)
    for x in [-.68,.64]:
        rod('Pied, ciseaux repliables',(x,.145,z),(x*.71,.79,-z*.11+z*.84),.030,alu)
        rod('Jambe de rappel',(x,.182,z),(-x*.43,.795,z*.92),.017,alu)
        rod('Roulette caoutchouc',(x,.086,z-.039),(x,.086,z+.039),.086,black,vertices=16)
        rod('Moyeu de roulette',(x,.086,z-.047),(x,.086,z+.048),.045,alu,vertices=12)
        rod('Fourche de roulette',(x,.10,z),(x-.075,.221,z),.031,alu)
        box('Pédale de blocage',x+.066,.145,z,.10,.040,.082,ochre,.007)
    for x in [-.35,.40]:rod('Montant des barrières', (x,.82,z),(x,.999,z),.017,alu)
    pipe('Barrière repliable',[(-.53,.929,z),(-.449,1.012,z),(.489,1.012,z),(.56,.933,z)],.022,alu)
for x in [-.72,.52]:
    rod('Entretoise', (x,.264,-.265),(x,.264,.265),.023,alu)
    rod('Traverse supérieure',(x,.798,-.289),(x,.798,.289),.029,alu)
for x in [-1,1]:
    pipe('Poignée arrondie',[(x*.988,.774,-.269),(x*1.018,.759,-.218),(x*1.018,.759,.218),(x*.988,.774,.269)],.026,alu)
    rod('Manchon antidérapant',(x*1.018,.759,-.17),(x*1.018,.759,.17),.034,black,vertices=10)
box('Plateau composite',0,.843,0,1.96,.061,.543,black,.026)
box('Coussin long',.315,.916,0,1.27,.125,.51,pad,.055)
box('Coussin dossier relevé',-.659,.965,0,.686,.126,.51,pad,.040,-.165)
box('Drap replié',-.029,.989,.005,.483,.040,.48,white,.014)
for z in [-.111,.111]:box('Lisière textile',-.031,1.012,z,.436,.009,.017,white,.003)
for x in [-.354,.573]:
    box('Sangle posée sur le matelas',x,.987,0,.052,.021,.526,ochre,.006)
    box('Boucle',x,1.004,.137,.074,.022,.073,alu,.009)
box('Bac inférieur',.19,.307,0,.695,.062,.386,alu,.019)
box('Valise de premiers soins',.254,.407,0,.468,.165,.322,ochre,.025)
for z in [-.162,.162]:box('Joint de la valise',.254,.441,z,.452,.025,.014,black,.004)
box('Poignée repliée de la valise',.257,.506,0,.177,.034,.052,black,.013)
for m in [alu,white,pad,black,ochre]:
    objs=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.data.materials[0]==m]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    bpy.ops.object.join();bpy.context.object.name=m.name
out=Path(sys.argv[sys.argv.index('--')+1]);out.parent.mkdir(parents=True,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(out), export_format='GLB', export_yup=True)
