"""blender -b Shaheen-C.blend -t 2 -P tools/render-shaheen-c.py -- 1400 16 face profil dessus"""
import bpy,sys
from mathutils import Vector
from pathlib import Path
sc=bpy.context.scene;c=sc.camera
views={'profil':((0,-8,.1),8.64,3.55),'face':((-11,0,1.58),5.08,1.92),
 'arriere':((11,0,2.47),5.08,1.92),'dessus':((0,0,8),8.69,1.70),
 'dessous':((0,0,-8),8.69,1.7),'trois-quarts':((-8,-11,5.1),8.64,1.84),
 'cockpit':((-4,-8,5.7),9.14,1.52),'poupe':((7,-10,5),8.9,1.83)}
args=sys.argv[sys.argv.index('--')+1:]
sc.cycles.samples=int(args[1])
for v in args[2:] or views:
    p,scale,ratio=views[v];p=Vector(p)
    target=Vector((0 if v in ("face","arriere")else -.19,0,.68 if v=='arriere' else .78 if v in ("face","arriere")else 1.02 if v!='cockpit'else 2.11))
    c.location=target+p
    c.rotation_euler=(-p).to_track_quat('-Z','Y').to_euler() if v not in ('dessus','dessous') else ((0,0,0)if v=='dessus'else(3.14159265,0,0))
    c.data.type='PERSP' if v in ('face','arriere') else 'ORTHO'
    c.data.lens=61
    c.data.ortho_scale=scale
    sc.frame_set(62 if v=='cockpit' else 1)
    w=int(args[0]);sc.render.resolution_x=w;sc.render.resolution_y=round(w/ratio)
    sc.render.filepath=str(Path(bpy.data.filepath).parent/(v+'.png'))
    bpy.ops.render.render(write_still=True)
