"""blender -b Goeland.blend -t 2 -P tools/render-transport.py -- 1200 12 profil face"""
import bpy,sys
from mathutils import Vector
from pathlib import Path
sc=bpy.context.scene;c=sc.camera
views={'profil':((0,-8,0),14.9,3.65),'face':((-8,0,0),9.65,2.38),'arriere':((8,0,0),9.65,2.38),'dessus':((0,0,8),14.9,1.53),'dessous':((0,0,-8),14.9,1.53),'trois-quarts':((-10,-14,6.3),16,1.93),'embarquement':((13,-10,5.2),16.8,1.92),'soute':((9.85,0,-.08),5,1.95)}
args=sys.argv[sys.argv.index('--')+1:]
sc.cycles.samples=int(args[1])
sc.cycles.use_denoising=False
for v in args[2:] or views:
    p,scale,ratio=views[v];p=Vector(p)
    c.location=Vector((0,0,1.52))+p
    c.rotation_euler=(-p).to_track_quat('-Z','Y').to_euler() if v not in ('dessus','dessous') else ((0,0,0)if v=='dessus' else (3.14159265,0,0))
    if v=='arriere':
        c.location=Vector((17,0,1.85))
        c.rotation_euler=(Vector((6,0,1.48))-c.location).to_track_quat('-Z','Y').to_euler()
    c.data.type='PERSP' if v in ('soute','arriere') else 'ORTHO'
    c.data.lens=28 if v=="soute" else 45
    c.data.ortho_scale=scale
    sc.frame_set(61 if v in ('arriere','soute','embarquement') else 1)
    w=int(args[0]);w=round(w*.69)if v in ("face","arriere") else w
    sc.render.resolution_x=w;sc.render.resolution_y=round(w/ratio)
    sc.render.filepath=str(Path(bpy.data.filepath).parent/(v+'.png'))
    bpy.ops.render.render(write_still=True)
