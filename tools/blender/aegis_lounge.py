"""Common AEGIS lounge (lower level), local origins in metres."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from aegis_suites import bpy,gzip,finish,cube,tube,upholstered,wood,edge,black,steel,cloth,soft,white,bind,out

def sofa(w,d):
 # Facing -Z, toward the existing media wall. A shared frame supports three seats.
 for x in [-1.57,0,1.57]:
  tube([(x,.061,-.375),(x,.055,-.311),(x,.22,-.237)],.027,steel,1)
  tube([(x,.061,.379),(x,.057,.305),(x,.22,.232)],.027,steel,1)
  for z in [-.375,.379]:cube((x,.025,z),(.096,.038,.092),black,.011)
 cube((0,.265,0),(w-.083,.233,.926),edge,.026)
 cube((0,.407,-.028),(w-.39,.096,.768),black,.021)
 cube((0,.285,-.412),(w-.12,.078,.099),wood,.017)
 cube((0,.498,.387),(w-.15,.476,.207),black,.040)
 for i in [-1,0,1]:
  x=i*1.092
  upholstered((x,.541,-.102),1.061,.710,.216,soft,.011)
  upholstered((x,.637,.279),1.063,.273,.34,soft,.011)
  tube([(x-.48,.569,-.441),(x-.29,.580,-.455),(x+.27,.580,-.455),(x+.48,.569,-.441)],.0046,bind,0)
  tube([(x-.48,.762,.204),(x-.29,.790,.183),(x+.27,.790,.183),(x+.48,.762,.204)],.0047,bind,0)
 for s in [-1,1]:
  cube((s*1.775,.427,-.015),(.192,.305,.873),edge,.025)
  upholstered((s*1.775,.612,-.021),.211,.894,.128,soft,.010)
  upholstered((s*1.365,.644,.011),.343,.261,.243,cloth if s<0 else white,.011)
  tube([(s*1.23,.717,-.093),(s*1.37,.738,-.113),(s*1.50,.704,-.086)],.0038,bind,0)

def table(w,d):
 # Top is exactly at 0.51 m so existing remote and reading items rest on it.
 for x in [-.852,.852]:
  tube([(x-.032,.047,-.348),(x,.391,-.336),(x,.411,-.265),(x,.411,.265),(x,.391,.336),(x+.032,.047,.348)],.027,steel,1)
  for z in [-.348,.348]:cube((x,.028,z),(.090,.039,.096),black,.010)
 for z in [-.267,.267]:tube([(-.84,.151,z),(-.78,.177,z),(.78,.177,z),(.84,.151,z)],.016,steel,0)
 cube((0,.191,0),(1.697,.047,.573),edge,.026)
 for i in [-1,0,1]:cube((i*.55,.225,.011),(.510,.025,.544),wood,.012)
 cube((0,.438,0),(w-.053,.078,d-.057),edge,.026)
 cube((0,.481,0),(w,.058,d),wood,.027)
 for s in [-1,1]:tube([(s*.977,.471,-.335),(s*1.006,.478,-.263),(s*1.006,.478,.263),(s*.977,.471,.335)],.0042,steel,0)

for name,fn,w,d in [('lounge-sofa',sofa,3.8,1.04),('lounge-table',table,2.1,.9)]:
 root=finish(name,fn,w,d)
 if name=='lounge-sofa':
  for obj in root.children:
   for vertex in obj.data.vertices:vertex.co.y*=.88
file=out/'lounge.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
raw=file.read_bytes()
file.with_suffix('.glb.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));file.unlink()
print('LOUNGE_BYTES',len(raw))
