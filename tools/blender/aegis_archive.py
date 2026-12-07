"""Refuge archive cabinets and reading desks, built in Blender in metres."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from aegis_suites import bpy,gzip,finish,cube,tube,wood,edge,black,steel,out

def stack(w,d):
 # Open to -Z. Shelf top planes and the first row retain the old book heights.
 h=2.58
 for s in [-1,1]:
  x=s*(w/2-.043)
  cube((x,h/2,.006),(.085,h,d-.024),edge,.014)
  cube((x-s*.013,1.30,-.258),(.064,2.50,.038),steel,0)
  cube((x-s*.075,1.28,-.109),(.028,2.40,.037),black,0)
  for y in [.11,.58,1.06,1.54,2.02,2.48]:
   cube((x-s*.076,y,-.133),(.041,.032,.024),steel,0)
 for x in [-.44,.44]:
  cube((x,1.29,.254),(.868,2.48,.058),wood,0)
 cube((0,.042,-.13),(w-.17,.073,.278),black,.010)
 for j in range(6):
  yy=.09+j*(h-.17)/5
  cube((0,yy,0),(w-.168,.057,d-.052),wood,0)
  cube((0,yy-.005,-.273),(w-.152,.040,.035),edge,0)
  for s in [-1,1]:
   cube((s*.832,yy-.048,-.166),(.071,.044,.138),steel,0)
 cube((0,h-.112,-.267),(w-.15,.118,.049),black,.013)
 cube((0,h-.211,-.243),(w-.31,.034,.054),edge,0)
 for x in [-.70,.70]:
  cube((x,h-.111,-.291),(.113,.041,.007),steel,.003)

def desk(w,d,h,index):
 # Recessed footwell and cable tray. Keep the existing lamp and screen on top.
 for x in [-w*.440,w*.440]:
  for z in [-.374,.374]:
   xx=x*.982
   tube([(xx,.049,z),(x,.164,z*.984),(x,h-.095,z*.922)],.031,steel,1)
   cube((xx,.025,z),(.103,.047,.097),black,.011)
  tube([(x,.208,-.338),(x,.208,.338)],.021,black,1)
  tube([(x,.507,.334),(x,.272,-.323)],.019,black,0)
 cube((0,h-.142,.236),(w-.27,.097,.192),black,.013)
 cube((0,h-.09,0),(w-.022,.061,d-.027),edge,.022)
 cube((0,h-.032,0),(w,.064,d),wood,.023)
 for x in [-w*.407,w*.407]:
  front=-.340 if index else .343
  cube((x,h-.253,.036),(.407,.267,.641),edge,.021)
  for j in range(2):
   yy=h-.197-j*.111
   cube((x,yy,front),(.368,.099,.022),wood,.012)
   tube([(x-.091,yy,front+(.015 if not index else -.015)),(x-.067,yy,front+(.035 if not index else -.035)),(x+.067,yy,front+(.035 if not index else -.035)),(x+.091,yy,front+(.015 if not index else -.015))],.011,steel,0)
 if index:
  for x in [-.669,.669]:cube((x,h-.056,.402),(.188,.026,.072),black,.009)

def reading(w,d):desk(w,d,.82,False)
def index(w,d):desk(w,d,.90,True)
for args in [('archive-stack',stack,1.94,.59),('archive-reading',reading,3.,1.05),('archive-index',index,2.8,1.05)]:
 finish(*args)
file=out/'archive.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
raw=file.read_bytes()
file.with_suffix('.glb.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));file.unlink()
print('ARCHIVE_BYTES',len(raw))
