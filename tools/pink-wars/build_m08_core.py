"""JANUS network core, export metres, local origin on the original floor."""
import math,sys
from pathlib import Path
import bpy
from mathutils import Vector
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
def mat(name,color,rough,metal=0,emit=0):
    m=bpy.data.materials.new(name);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*color,1)
    p.inputs['Roughness'].default_value=rough
    p.inputs['Metallic'].default_value=metal
    p.inputs['Emission Color'].default_value=(*color,1)
    p.inputs['Emission Strength'].default_value=emit
    return m
paint=mat('Acier thermolaqué graphite',(.046,.070,.084),.47,.56)
fine=mat('Tôle gris bleuté satinée',(.23,.31,.37),.42,.61)
steel=mat('Inox usiné · arêtes',(.49,.55,.60),.32,.81)
black=mat('Joint et gaine isolante',(.015,.021,.027),.79,.04)
wire=mat('Cuivre sombre · traversées',(.32,.147,.079),.48,.68)
smoke=mat('Diffusion satinée rose',(.33,.035,.16),.29,.29,.26)
react=mat('JANUS Pulse',(.94,.044,.229),.32,.21,1.52)
mark=mat('JANUS Status',(.055,.49,.63),.39,.18,.47)
base=mat('Assise béton minéral',(.14,.16,.17),.83,.07)
parts={}
def v(p): return Vector((p[0],-p[2],p[1]))
def new(m,b=.0):
    o=bpy.context.object;o.data.materials.append(m)
    if b:
        mod=o.modifiers.new('Bords usinés','BEVEL');mod.width=b;mod.segments=1
        bpy.ops.object.modifier_apply(modifier=mod.name)
    parts.setdefault(m.name,[]).append(o);return o
def brick(p,d,m,yaw=0,b=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=v(p))
    o=bpy.context.object;o.scale=(d[0],d[2],d[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.z=yaw
    return new(m,b)
def tube(a,b,r,m,n=10,r2=None):
    a,b=v(a),v(b);d=b-a
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2 is None else r2,depth=d.length,location=(a+b)/2)
    bpy.context.object.rotation_euler=d.to_track_quat('Z','Y').to_euler()
    return new(m)
def at(a,r,h,u=0): return (math.sin(a)*r+math.cos(a)*u,h,math.cos(a)*r-math.sin(a)*u)
def ring(y,r,h,m,to=None,n=12): return tube((0,y-h/2,0),(0,y+h/2,0),r,m,n,to)
def band(a,y,r,w,d,h,m,u=0,b=0): return brick(at(a,r,y,u),(w,h,d),m,a,b)
def chain(points,r,m,n=7):
    for a,b in zip(points,points[1:]): tube(a,b,r,m,n)
# A polygonal plinth leaves the original operator path empty.
ring(.11,3.83,.22,base,3.78)
ring(.26,3.76,.11,steel,3.68)
ring(.55,3.65,.49,paint,3.46)
ring(.83,3.45,.12,black)
ring(.95,3.24,.15,fine,3.12)
ring(1.09,2.88,.18,steel)
for i in range(6):
    a=(i+.5)*math.tau/6
    band(a,.53,3.45,1.18,.16,.32,black,b=.024)
    band(a,.55,3.55,.97,.061,.17,fine,b=.012)
    for u in [-.45,.45]:tube(at(a,3.604,.54,u),at(a,3.566,.54,u),.035,steel,6)
    for u in [-.19,0,.19]:band(a,.573,3.596,.088,.021,.034,mark,u)
# Opaque center spine, broken by metal joints: no full-height bright cylinder.
for y,h,r in [(2.87,3.17,1.12),(6.37,3.25,.97),(9.90,3.24,.91),(13.03,2.54,.99)]:
    ring(y,r,h,paint,r*.94)
    ring(y+h/2-.06,r+.07,.14,steel,r+.05)
    ring(y-h/2+.065,r+.09,.15,fine)
    for i in range(6):
        a=i*math.tau/6
        band(a,y,r+.036,.26,.18,h-.33,smoke,b=.018)
        band(a,y,r+.136,.10,.018,h-.50,react)
        for q in [-1,1]:
            band(a,y+q*(h*.38),r+.15,.27,.12,.17,black,b=.01)
# Six metal pilasters: ground pads, compound taper, servicing covers and visible fastening.
for i in range(6):
    a=i*math.tau/6
    band(a,1.17,2.73,.79,.69,.32,steel,b=.04)
    chain([at(a,2.86,1.26),at(a,2.73,3.25),at(a,2.64,10.05),at(a,2.39,13.50),at(a,1.86,14.25)],.245,paint,6)
    chain([at(a,3.059,1.51),at(a,2.96,3.42),at(a,2.87,10.04),at(a,2.62,13.20)],.045,steel,7)
    for y,r in [(2.08,2.83),(5.55,2.72),(9.15,2.67),(12.48,2.47)]:
        band(a,y,r+.135,.61,.27,.47,fine,b=.032)
        for u in [-.205,.205]:tube(at(a,r+.285,y,u),at(a,r+.239,y,u),.044,steel,6)
    band(a,4.07,2.99,.36,.10,1.48,black,b=.012)
    for k in range(5):band(a,3.61+k*.196,3.054,.26,.022,.030,fine)
    band(a,4.65,3.052,.124,.022,.036,mark)
# Modules and sheathed looms sit visibly inside a service bay between the ribs.
for side in range(6):
    a=(side+.5)*math.tau/6
    for level,y in enumerate([2.31,5.92,9.52,12.58]):
        r=2.19 if level<3 else 1.99
        band(a,y,r,1.45,.64,1.38,paint,b=.063)
        band(a,y,r+.34,1.21,.061,1.23,fine,b=.034)
        band(a,y,r+.38,1.00,.031,.84,black,b=.018)
        for h in [-.24,0,.24]:
            band(a,y+h,r+.408,.85,.063,.109,steel)
            band(a,y+h,r+.449,.28,.022,.031,smoke,.151)
        band(a,y+.49,r+.398,.281,.037,.052,mark,.293)
        for u in [-.56,.56]:tube(at(a,r+.419,y+.54,u),at(a,r+.372,y+.54,u),.024,steel,6)
        for u in [-.37,.37]:
            chain([at(a,r-.38,y-.39,u),at(a,r-.60,y-.77,u),at(a,1.28,y-.65,u)],.059,black,7)
    for u in [-.44,.44]:
        chain([at(a,3.11,.96,u),at(a,2.80,1.25,u),at(a,2.40,1.49,u),at(a,1.48,2.94,u)],.085,wire,8)
# Three solid collector yokes separated into arcs. Their pink indicators are attached.
for y,R in [(3.38,2.88),(7.22,2.76),(11.04,2.65)]:
    for side in range(6):
        a=side*math.tau/6
        p=[at(a+d,R,y) for d in [-.499,-.25,0,.25,.499]]
        chain(p,.118,steel,8)
        line=[at(a+d,R+.054,y+.033) for d in [-.38,-.2,0,.2,.38]]
        chain(line,.026,react,6)
        for d in [-.44,.44]:tube(at(a+d,R-.84,y),at(a+d,R-.05,y),.109,fine,7)
for y,r,h in [(13.92,1.97,.34),(14.16,2.05,.17),(14.34,1.86,.24),(14.58,1.45,.21)]:
    ring(y,r,h,fine if y==14.16 else paint,r-.08)
ring(14.74,1.24,.15,steel,.95)
for side in range(6):
    a=side*math.tau/6
    band(a,14.57,1.60,.48,.30,.15,steel,b=.025)
    band(a,14.57,1.768,.22,.022,.048,mark)
for name,group in parts.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in group:o.select_set(True)
    bpy.context.view_layer.objects.active=group[0];bpy.ops.object.join()
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    bpy.context.object.name='JANUS / '+name
out=Path(sys.argv[sys.argv.index('--')+1]);out.parent.mkdir(parents=True,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',export_materials='EXPORT',export_yup=True)
