"""Refuge gym equipment. All dimensions in metres and bases match existing collision volumes."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from aegis_suites import bpy,gzip,finish,cube,tube,upholstered,lathe,wood,black,steel,cloth,soft,bind,white,out,pi,sin,cos

def bench(w,d):
 for z in [-.408,.408]:
  cube((0,.042,z),(.54,.075,.137),black,.025)
  for s in [-1,1]:
   tube([(s*.205,.064,z),(s*.16,.193,z*.86),(s*.152,.384,z*.78)],.027,steel,0)
   cube((s*.161,.401,z*.78),(.089,.058,.103),black,.012)
 tube([(0,.162,-.41),(0,.185,0),(0,.162,.41)],.027,steel,0)
 cube((0,.425,0),(.507,.056,.994),wood,.026)
 upholstered((0,.477,0),.536,.996,.068,soft,.002)
 for s in [-1,1]:
  tube([(s*.246,.474,z) for z in [-.43,-.35,0,.35,.43]],.0033,bind,0)

def storage(w,d):
 # Open face to -X, towards the exercise area, with lit-free powder-coated uprights.
 for z in [-.435,.435]:
  for x in [-.23,.23]:
   cube((x,.525,z),(.054,1.0,.054),black,.013)
   cube((x,.042,z),(.087,.079,.089),steel,.012)
 for y in [.148,.454,.782]:
  cube((0,y,0),(.531,.042,.90),wood,.017)
  for x in [-.235,.235]:
   cube((x,y+.035,0),(.035,.058,.892),black,.008)
 for s in [-1,1]:
  tube([(.234,.24,-s*.425),(.234,.475,0),(.234,.742,s*.426)],.013,steel,0)
 for z in [-.27,.05,.30]:
  for x in [.12,-.11]:
   lathe([(0,0,0),(0,.047,.047),(.017,.051,.051),(.142,.046,.046),(.151,.04,.04),(.157,0,0)],cloth if x>0 else soft,(x,.812,z),12)
 for y in [.194,.252,.315]:
  upholstered((-.029,y,-.185),.36,.32,.058,white,.001)
 for z in [.17,.31]:
  lathe([(0,0,0),(0,.052,.050),(.025,.081,.071),(.118,.067,.055),(.139,.021,.022),(.143,0,0)],black,(-.043,.481,z),14)
  tube([(-.043+.072*sin(a),.584+.084*cos(a),z) for a in [-1.4,-.92,-.45,0,.45,.92,1.4]],.015,steel,0)

def rower(w,d):
 for x in [-.91,.96]:
  cube((x,.085,0),(.141,.094,.613),black,.035)
  for s in [-1,1]:
   cube((x,.048,s*.253),(.169,.071,.128),black,.021)
  tube([(x,.124,0),(x-.04,.198,0),(x,.249,0)],.045,steel,0)
 cube((-.19,.266,0),(1.87,.112,.171),black,.027)
 for z in [-.054,.054]:
  cube((-.19,.326,z),(1.827,.028,.034),steel,.007)
 for x in [-1.08,.56]:
  cube((x,.269,0),(.067,.097,.192),black,.024)
 tube([(.96,.205,0),(.92,.320,0),(.88,.531,0)],.073,black,0)
 tube([(.37,.263,0),(.59,.267,0),(.76,.317,0),(.91,.354,0)],.050,steel,0)
 # Flywheel shroud follows the mechanical cross-section, with steel vents and
 # a raised hub; suppress the old neon outline in favour of material contrast.
 for mat,side,rings in [
  (black,1,[(-.134,0),(-.134,.222),(-.095,.295),(.082,.295),(.137,.234),(.144,0)]),
  (steel,-1,[(.115,.205),(.124,.231),(.137,.230),(.140,.205),(.115,.205)]),
  (steel,1,[(.115,.205),(.124,.231),(.137,.230),(.140,.205),(.115,.205)])]:
  o=lathe([(a,r,r) for a,r in rings],mat,n=24);o.rotation_euler.x=-side*pi/2;o.location=(.88,0,.66)
 for s in [-1,1]:
  for k in range(10):
   a=2*pi*k/10
   tube([(.88+r*cos(a+phase),.66+r*sin(a+phase),s*.139) for r,phase in [(.09,.20),(.143,.10),(.197,0)]],.008,steel,0)
  cube((.372,.313,s*.162),(.275,.055,.129),steel,.019)
  cube((.367,.353,s*.162),(.237,.034,.115),black,.015)
  for t in range(4):cube((.29+t*.046,.375,s*.162),(.019,.011,.088),soft,.002)
  tube([(.4,.364,s*.233),(.41,.429,s*.196),(.414,.449,s*.16),(.41,.428,s*.123),(.40,.365,s*.091)],.015,cloth,0)
 tube([(.59,.495,0),(.52,.721,0),(.36,.943,0),(.24,1.013,0)],.023,steel,0)
 cube((.225,1.022,0),(.125,.118,.218),black,.021)
 cube((.157,1.028,0),(.014,.075,.171),bind,.005)
 for z in [-.050,0,.050]:cube((.149,1.009,z),(.004,.012,.026),black,0)

for name,fn,w,d in [('gym-bench',bench,.58,1.04),('gym-storage',storage,.55,.95),('gym-rower',rower,2.50,.70)]:
 finish(name,fn,w,d)
file=out/'gym.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
raw=file.read_bytes()
file.with_suffix('.glb.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));file.unlink()
print('GYM_BYTES',len(raw))
