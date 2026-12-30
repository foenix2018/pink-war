"""blender -b AEGIS-T01.blend -t 2 -P tools/render-aegis-t01.py -- 1200 12 profil face"""
import bpy,sys
from mathutils import Vector
from pathlib import Path
sc=bpy.context.scene;c=sc.camera
views={'profil':((0,-8,0),5.86,2.24),'face':((-8,0,0),2.71,1.1),'arriere':((8,0,0),2.71,1.1),'dessus':((0,0,8),5.86,2.24),'dessous':((0,0,-8),5.86,2.24),'trois-quarts':((-6,-9,3.8),6.12,1.79),'plateau':((5.9,8,4.2),6.1,1.77)}
args=sys.argv[sys.argv.index('--')+1:]
sc.cycles.samples=int(args[1])
sc.cycles.use_denoising=False
for v in args[2:] or views:
    p,scale,ratio=views[v];p=Vector(p)
    c.location=Vector((0,0,1.04))+p
    c.rotation_euler=(-p).to_track_quat('-Z','Y').to_euler() if v not in ('dessus','dessous') else ((0,0,0)if v=='dessus' else (3.14159265,0,0))
    c.data.ortho_scale=scale
    w=int(args[0]);w=round(w*.59)if ratio<1.5 else w
    sc.render.resolution_x=w;sc.render.resolution_y=round(w/ratio)
    sc.render.filepath=str(Path(bpy.data.filepath).parent/(v+'.png'))
    bpy.ops.render.render(write_still=True)
