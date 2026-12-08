"""Blender kit for horizontal rails on AEGIS mezzanines and landings."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from aegis_suites import bpy,gzip,finish,cube,tube,mesh,steel,black,material,out

zinc=material('Zinc','69747a',.63,.37)

def socket(w,d):
 # Plate and post sit at the original rail centreline.
 cube((0,.027,0),(.143,.054,.190),black,0)
 cube((0,.092,0),(.102,.102,.107),steel,0)
 x,z,c=.031,.032,.006
 q=[(-x+c,-z),(-x,-z+c),(-x,z-c),(-x+c,z),(x-c,z),(x,z-c),(x,-z+c),(x-c,-z)]
 v=[(a,y,b) for y in [.096,1.04] for a,b in q]
 mesh(v,[tuple(reversed(range(8))),tuple(range(8,16))]+[(i,(i+1)%8,(i+1)%8+8,i+8) for i in range(8)],zinc)
 cube((0,1.052,0),(.090,.088,.096),steel,0)
 for s in [-1,1]:
  cube((s*.049,.056,s*.068),(.026,.015,.025),zinc,0)
 # Two folded gussets conceal the weld at the base.
 for s in [-1,1]:
  tip=s*.068;inner=s*.027
  v=[(a,b,z) for z in [-.017,.017] for a,b in [(tip,.054),(inner,.054),(inner,.157)]]
  f=[(2,1,0),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)]
  if s<0:f=[tuple(reversed(g)) for g in f]
  mesh(v,f,steel)

def span(w,d):
 # Ends meet the posts and adjacent spans without any telescoping overlap.
 cube((0,1.096,0),(1,.073,.077),steel,.014)
 cube((0,.711,0),(1,.031,.038),zinc,.007)
 cube((0,.386,0),(1,.035,.038),zinc,.007)
 cube((0,.118,0),(1,.051,.056),black,.008)
 # Edge channel sits just below the floor as a junction cover, not a step.
 cube((0,-.071,0),(1,.085,.089),black,.011)
 cube((0,-.109,0),(1,.029,.110),zinc,.006)

finish('landing-post',socket,.145,.190)
finish('landing-span',span,1,.110)
file=out/'landings.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
raw=file.read_bytes()
file.with_suffix('.glb.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));file.unlink()
print('LANDING_BYTES',len(raw))
