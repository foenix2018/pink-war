"""blender -b -t 2 -P tools/blender/astra/build.py -- /tmp/Astra"""
import os,sys,bpy,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from formes import *
from casque import helmet
dest=sys.argv[sys.argv.index('--')+1]
os.makedirs(dest,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
helmet()
if '--helmet' not in sys.argv:
 from corps import armor
 armor()
 from ajustement import gorgerin,fit,doublure
 gorgerin()
 doublure()
 fit(parts)
start=time.time()
objects=finish()
print('Tri',sum(len(o.data.polygons)for o,k in objects),'objets',len(objects),'assemblage',time.time()-start)
from sortie import export
export(objects,dest)
