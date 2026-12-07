"""Refuge intake counter and stores, inside the original walkable forum."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from aegis_suites import bpy,gzip,finish,cube,tube,upholstered,lathe,wood,black,steel,cloth,white,edge,out

def desk(w,d):
 # A lowered service pass and a high standing station share the same kickboard.
 for x in [-1.60,1.58,-.16,.19]:
  for z in [-.320,.329]:
   cube((x,.050,z),(.124,.093,.198),black,.023)
   cube((x,.107,z),(.107,.037,.143),steel,.008)
 for x,w,h in [(-.966,1.895,.84),(.960,1.903,1.13)]:
  cube((x,.185,-.011),(w-.122,.176,.701),black,.025)
  for s in [-1,1]:
   cube((x+s*(w*.5-.043),(h+.007)*.502,-.010),(.065,h-.153,.817),cloth,.017)
   cube((x+s*(w*.5-.082),(h-.12)*.53,.417),(.101,h-.229,.092),steel,.021)
   cube((x+s*(w*.5-.071),.227,.472),(.060,.102,.016),edge,.006)
  cube((x,(h+.09)*.5,.368),(w-.13,h-.219,.116),cloth,.022)
  cap=cube((x,h-.043,0),(w,.085,.988),wood,.035)
  cube((x,h-.087,.443),(w-.071,.037,.084),steel,.014)
  for y in [.307,.507]:
   cube((x,y,.437),(w-.186,.016,.027),black,.005)
  for q in range(-4,5):
   cube((x+q*.134,.376,.436),(.016,.095,.013),black,.004)
  # Recessed working side: service modules end above the floor.
  cube((x,h*.58,-.337),(w-.161,h*.53,.112),black,.028)
  for dx in [-w*.23,w*.23]:
   cube((x+dx,h*.56,-.415),(w*.42,h*.32,.056),cloth,.018)
   tube([(x+dx-.09,h*.66,-.447),(x+dx-.072,h*.654,-.466),
     (x+dx+.072,h*.654,-.466),(x+dx+.09,h*.66,-.447)],.011,steel,0)
 # The existing reception terminal and its cable must still sit on the same top.

def storage(w,d):
 cube((0,1.141,-.252),(1.777,2.025,.113),cloth,.024)
 for x in [-.849,.849]:
  cube((x,.067,.017),(.11,.120,.697),black,.017)
  for z in [-.331,.372]:cube((x,1.134,z),(.062,2.039,.078),steel,.015)
 for y in [.169,.761,1.42,2.123]:
  cube((0,y,.003),(1.798,.055,.805),steel,.014)
  cube((0,y+.016,.391),(1.764,.042,.044),black,.010)
  for x in [-.815,.815]:cube((x,y+.011,.412),(.063,.048,.016),edge,.005)
 for x in [-.52,0,.52]:
  cube((x,.407,-.010),(.462,.415,.602),edge,.031)
  cube((x,.634,-.009),(.480,.064,.623),black,.021)
  cube((x,.445,.296),(.267,.109,.016),white,.008)
  tube([(x-.064,.532,.304),(x-.048,.539,.332),(x+.048,.539,.332),(x+.064,.532,.304)],.012,steel,0)
  for row in range(3):
   upholstered((x+.005*(row-1),.840+row*.086,.014),.414-row*.012,.452-row*.015,.081,cloth if row!=1 else white,.005)
  lathe([(0,0,0),(0,.111,.108),(.022,.129,.124),(.166,.130,.124),(.211,.108,.103),(.25,.068,.064),(.251,0,0)],cloth,(x,1.449,-.013),14)
  lathe([(0,0,0),(0,.064,.058),(.03,.065,.060),(.034,0,0)],steel,(x,1.701,-.013),12)

for name,fn,w,d in [('forum-desk',desk,3.85,1.02),('forum-storage',storage,1.82,.86)]:
 finish(name,fn,w,d)
file=out/'forum.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
raw=file.read_bytes()
file.with_suffix('.glb.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));file.unlink()
print('FORUM_BYTES',len(raw))
