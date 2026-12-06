"""Generate the editable Vesper 07 bay and the four metre head-track kit.
Run: blender -b -t 2 -P tools/build-m01-bay-door.py -- /tmp/Caserne-07-Portail.blend
"""
import bpy
import gzip
import math
from pathlib import Path
import sys
import tempfile
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
def material(name, color, metallic, roughness):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Metallic'].default_value = metallic
    b.inputs['Roughness'].default_value = roughness
    return m

red=material('Tôle emboutie · rouge de la station',(.34,.047,.044),.32,.56)
edge=material('Acier galvanisé',(.37,.40,.405),.67,.43)
dark=material('Roulements et EPDM',(.042,.055,.064),.19,.74)
stone=material('Retours en béton',(.29,.26,.23),.02,.92)
yellow=material('Réflecteur ambre',(.78,.32,.026),.18,.52)
groups={name:[] for name in ('Frame','Section','Sill')}
group='Frame'

def finish(m, name, bevel=0):
    ob=bpy.context.object
    ob.name=name
    ob.data.materials.append(m)
    groups[group].append(ob)
    if bevel:
        b=ob.modifiers.new('Pli vif', 'BEVEL')
        b.width=bevel
        b.segments=1
        b.harden_normals=True
        ob.modifiers.new('Normales de tôle', 'WEIGHTED_NORMAL')
    return ob

def box(name,p,sz,mat,bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p)
    bpy.context.object.scale=sz
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return finish(mat,name,bevel)

def rod(name,p,q,r,mat,n=8):
    a,b=Vector(p),Vector(q)
    v=b-a
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=v.length,location=(b+a)/2)
    ob=finish(mat,name)
    ob.rotation_euler=v.to_track_quat('Z','Y').to_euler()
    return ob

def shell(name, profile, ext, mat, axis=0):
    # Closed, flat sheet profile extruded along local width or local height.
    n=len(profile)
    def pt(s,v,h): return (s,v,h) if axis==0 else (v,h,s)
    verts=[pt(s,v,h) for s in ext for v,h in profile]
    faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]
    for i in range(n):
        j=(i+1)%n
        faces.append((i,j,n+j,n+i))
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    ob=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(ob)
    bpy.context.view_layer.objects.active=ob
    bpy.ops.object.select_all(action='DESELECT')
    ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    finish(mat,name)
    return ob

W=5
H=4.2
N=math.ceil(H/.48)
PH=H/N
# Local outward is Blender -Y (GLTF +Z). The structural opening stays 5 m by 4.2 m.
for sign in (-1,1):
    a,b=sorted((sign*2.503,sign*2.86))
    shell('Retour de baie béton',
        [(-.30,.16),(-.24,.22),(.19,.22),(.21,.16),(.11,.12),(-.29,.12)],
        (a,b),stone)
    box('Jambage de pierre',(sign*2.684,-.155,2.14),(.35,.25,3.98),stone,.027)
    box('Plinthe de protection',(sign*2.705,-.19,.14),(.41,.29,.28),dark,.026)
    box('Profil guide extérieur',(sign*2.626,-.27,2.17),(.165,.102,3.88),edge,.018)
    box('Patte repliée de rive',(sign*2.626,-.331,2.17),(.072,.041,3.72),red,.012)
    for z in (.36,1.3,2.35,3.6):
        rod('Scellement extérieur',(sign*2.626,-.349,z),(sign*2.626,-.363,z),.023,edge,6)
    # Roller centre = +/-2.515 m. Guides turn inwards above the open passage.
    track_x=sign*2.577
    track=[(track_x,0,.048),(track_x,0,H+.08)]
    track += [(track_x,.25*(1-math.cos(a)),H+.08+.25*math.sin(a))
             for a in [j*math.pi/20 for j in range(1,11)]]
    track += [(track_x,4.72,H+.33)]
    for depth in (-.032,.032):
        for a,b in zip(track,track[1:]):
            rod('Glissière de galets courbe',(a[0],a[1]+depth,a[2]),(b[0],b[1]+depth,b[2]),.019,edge,6)
    for y in (.78,1.78,2.9,4.2):
        box('Support suspendu',(sign*2.63,y,H+.405),(.245,.17,.10),dark,.011)
        box('Patte de plafond',(sign*2.664,y,H+.533),(.085,.074,.29),edge,.012)
    for y in (1.78,4.2):
        box('Suspente sur charpente',(sign*2.664,y,5.84),(.083,.084,2.38),edge,.009)
        box('Plat de fixation à la charpente',(sign*2.664,y,6.987),(.26,.205,.048),dark,.008)
    rod('Contreventement de rail',(sign*2.66,2.50,4.60),(sign*2.66,1.78,5.28),.026,edge,8)

shell('Marquise trapézoïdale à goutte d’eau',
    [(-.34,4.36),(-.62,4.46),(-.65,4.54),(-.41,4.78),(-.12,4.83),(-.11,4.36)],
    (-2.99,2.99),red)
shell('Linteau coffré en béton',
    [(-.30,4.202),(-.36,4.28),(-.36,4.45),(-.06,4.45),(-.055,4.202)],(-2.87,2.87),stone)
box('Larmier galvanisé',(0,-.644,4.481),(5.92,.042,.044),edge,.006)
box('Bavette affleurante',(0,0,.011),(4.97,.31,.022),edge,.004)
for x in (-2.13,-1.34,-.55,.55,1.34,2.13):
    rod('Goujon de seuil',(x,-.078,.020),(x,-.078,.025),.018,dark,6)
box('Motoréducteur',(2.86,.13,4.66),(.39,.55,.42),dark,.061)
rod('Collier du réducteur',(2.60,.14,4.66),(2.77,.14,4.66),.142,edge,12)
for side in (-1,1):
    box('Réflecteur de seuil',(side*2.626,-.356,.37),(.073,.026,.108),yellow,.006)
    box('Câble gainé',(side*2.85,.079,4.16),(.028,.028,.76),dark,.008)
    for z in (4.02,4.37):
        box('Presse câble',(side*2.85,.079,z),(.054,.053,.036),edge,.004)

group='Section'
q=PH/2
shell('Lame emboutie à retour',
      [(-.034,-q+.011),(-.051,-q+.038),(-.051,-q+.094),(-.071,-q+.117),
       (-.071,q-.123),(-.052,q-.099),(-.052,q-.034),(-.034,q-.011),
       (.051,q-.011),(.051,-q+.011)],(-2.480,2.480),red)
box('Joint souple à brosse',(0,0,-q+.009),(4.96,.075,.026),dark,.004)
box('Renfort intérieur',(0,.058,.02),(4.78,.024,.054),edge,.009)
for x in (-1.71,0,1.71):
    box('Platine articulée',(x,.073,-q+.067),(.16,.033,.125),edge,.010)
    rod('Axe de charnière',(x-.095,.111,-q+.032),(x+.095,.111,-q+.032),.019,dark,8)
for sign in (-1,1):
    box('Capot de chant',(sign*2.470,0,.018),(.064,.125,.34),edge,.011)
    rod('Galet rainuré',(sign*2.505,0,0),(sign*2.548,0,0),.044,dark,12)
    rod('Axe de galet',(sign*2.543,0,0),(sign*2.558,0,0),.019,edge,8)

group='Sill'
box('Bande basse anti-pincement',(0,-.012,-q+.022),(4.99,.148,.055),dark,.013)
for x in (-.22,.22):
    rod('Embout de poignée',(x,-.069,-.01),(x,-.14,-.01),.025,edge)
rod('Poignée de dégagement',(-.22,-.14,-.01),(.22,-.14,-.01),.026,edge,10)
for x in (-2.23,-1.97,1.97,2.23):
    bar=box('Bandes réfléchissantes',(x,-.078,-.029),(.119,.013,.149),yellow,.008)
    bar.rotation_euler.y=.27

out=Path(sys.argv[sys.argv.index('--')+1]).resolve()
for name,parts in groups.items():
    coll=bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(coll)
    for ob in parts:
        for from_coll in list(ob.users_collection):
            from_coll.objects.unlink(ob)
        coll.objects.link(ob)
bpy.ops.wm.save_as_mainfile(filepath=str(out))
tris=0
for name,parts in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for ob in parts:
        ob.select_set(True)
        bpy.context.view_layer.objects.active=ob
        for mod in list(ob.modifiers):
            bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.ops.object.join()
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    ob=bpy.context.object
    ob.name=name
    ob.data.calc_loop_triangles()
    tris+=len(ob.data.loop_triangles)
with tempfile.TemporaryDirectory() as tmp:
    path=Path(tmp)/'bay.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,
        export_texcoords=False,export_all_influences=False,export_cameras=False,export_lights=False)
    data=gzip.compress(path.read_bytes(), compresslevel=9,mtime=0)
assert len(data)<72_000 and tris<6_000,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m01-workshop/bay-door.glb.gz'
asset.parent.mkdir(parents=True,exist_ok=True)
asset.write_bytes(data)
print('Bay: ',len(data),'bytes;',tris,'triangles in source kit')
