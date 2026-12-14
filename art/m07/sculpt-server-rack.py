"""Model the VEILLE equipment bay. Export metre-scale GLB facing +Z in Three.js."""
import bpy, math, sys
from pathlib import Path
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
def mat(name, rgb, metal, rough, emit=0):
    m=bpy.data.materials.new(name); m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*rgb,1);p.inputs['Metallic'].default_value=metal
    p.inputs['Roughness'].default_value=rough
    if emit:
        p.inputs['Emission Color'].default_value=(*rgb,1);p.inputs['Emission Strength'].default_value=emit
    return m
powder=mat('Acier thermolaqué graphite',(.088,.103,.112),.39,.51)
edge=mat('Glissières en aluminium brossé',(.28,.33,.36),.79,.33)
dark=mat('Évents et fond de baie',(.017,.023,.027),.17,.77)
panel=mat('Tiroirs et modules',(.125,.151,.163),.51,.49)
alive=mat('Voyants de veille',(.15,.83,.69),.15,.42,1.08)
dead=mat('Ambre de défaut',(.68,.23,.031),.14,.46,.74)
def box(n,x,y,z,w,h,d,m,r=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y))
    o=bpy.context.object;o.name=n;o.dimensions=(w,d,h)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.data.materials.append(m)
    if r>=.01:
        b=o.modifiers.new('Bords arrondis', 'BEVEL');b.width=r;b.segments=1
        bpy.ops.object.modifier_apply(modifier=b.name)
        q=o.modifiers.new('Normales de tôlerie','WEIGHTED_NORMAL');q.keep_sharp=True
        bpy.ops.object.modifier_apply(modifier=q.name)
box('Châssis',0,1.24,-.067,.81,2.38,.84,powder,.035)
box('Socle boulonné',0,.055,0,.91,.11,1.02,edge,.015)
for s in [-1,1]:
    box('Montant de façade',s*.392,1.25,.408,.075,2.32,.19,edge,.012)
    box('Tôle de flanc',s*.418,1.21,-.055,.052,2.31,.86,powder,.016)
    for i in range(6):
        box('Fixation cruciforme',s*.391,.42+i*.31,.508,.027,.027,.008,dark,.004)
box('Traverse haute',0,2.365,.424,.84,.16,.17,powder,.018)
box('Fond du châssis',0,1.235,.374,.72,2.12,.08,dark)
for k,(y,h) in enumerate([(0.31,.25),(.59,.23),(.86,.24),(1.19,.33),(1.54,.29),(1.79,.17),(2.07,.27)]):
    box('Module extractible',0,y,.435,.684,h,.145,panel,.012)
    for s in [-1,1]:
        a=s*.267
        box('Prise de tiroir',a,y,.537,.080,.035,.038,edge,.009)
        for t in [-1,1]:
            box('Attache',a+t*.032,y,.517,.019,.027,.059,powder,.004)
    for j in range(3 if h>.26 else 2):
        box('Fente de ventilation',-.045,y+.042-j*.037,.509,.25,.016,.005,dark)
    if k not in (2,4):
        for j in range(2 if k%2 else 1):
            box('Diode',.146+j*.026,y+.054,.515,.014,.012,.008,dead if k in (0,5) else alive)
for m in [powder,edge,dark,panel,alive,dead]:
    objs=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.data.materials[0]==m]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    bpy.ops.object.join()
    bpy.context.object.name=m.name
out=Path(sys.argv[sys.argv.index('--')+1]);out.parent.mkdir(parents=True,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(out), export_format='GLB', export_yup=True)
