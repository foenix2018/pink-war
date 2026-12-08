"""AEGIS community kitchen: independent modules, a twin sink and dining table."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from aegis_suites import bpy,gzip,finish,cube,tube,lathe,wood,black,steel,cloth,white,out

def cabinet(w,d,top=True):
 for x in [-w*.42,w*.42]:
  for z in [-.31,.31]:
   lathe([(0,0,0),(0,.055,.055),(.034,.060,.060),(.061,.041,.041),(.071,0,0)],black,(x,.004,z),8)
   tube([(x,.061,z),(x,.193,z)],.032,steel,0)
 cube((0,.215,0),(w-.052,.094,.844),black,.024)
 for x in [-w*.464,w*.464]:cube((x,.601,0),(.066,.734,.869),cloth,.018)
 cube((0,.638,-.417),(w-.09,.650,.056),cloth,.016)
 cube((0,.605,.006),(w-.098,.765,.813),cloth,.020)
 cube((0,.943,.426),(w-.021,.082,.043),steel,.018)
 if top:cube((0,1.005,0),(w,.066,.916),steel,.030)
 for x in [-w*.305,w*.305]:
  cube((x,.621,.427),(w*.371,.586,.045),cloth,.018)
  for y in [.386,.418,.449]:cube((x,y,.452),(w*.30,.015,.010),black,.002)
  s=w*.079
  tube([(x-s,.806,.447),(x-s*.79,.797,.48),(x+s*.79,.797,.48),(x+s,.806,.447)],.014,steel,0)

def wash(w,d):
 cabinet(w,d,top=False)
 # Real counter openings made by the folded front/rear and three webs.
 for z in [-.335,.351]:cube((0,1.000,z),(w,.071,.207),steel,.025)
 for l,r in [(-1.365,-.98),(-.34,.019),(.661,1.365)]:
  cube(((l+r)*.5,1.001,.03),(r-l,.063,.527),steel,.013)
 for x in [-.66,.34]:
  lathe([(0,.05,.044),(0,.191,.14),(.067,.317,.222),(.096,.332,.231),(.108,.336,.237),(.108,.305,.207),(.077,.283,.187),(.019,.156,.110),(.011,.026,.026)],steel,(x,.923,.03),20)
  lathe([(0,0,0),(0,.028,.028),(.011,.028,.028),(.011,0,0)],black,(x,.931,.03),10)
  tube([(x+.191,1.044,-.243),(x+.191,1.215,-.251),(x+.167,1.363,-.234),(x+.123,1.425,-.201),(x+.053,1.448,-.128),(x+.004,1.412,-.067)],.024,steel,1)
  cube((x+.187,1.14,-.230),(.092,.044,.089),black,.012)
  tube([(x+.179,1.177,-.201),(x+.281,1.184,-.194),(x+.301,1.170,-.187)],.012,white,0)

def table(w,d):
 for x in [-1.051,1.051]:
  cube((x,.057,0),(.075,.088,.693),black,.023)
  for z in [-.249,.249]:
   tube([(x,.093,z),(x*.938,.328,z*.88),(x*.907,.716,z*.93)],.033,steel,0)
   cube((x*.902,.696,z*.93),(.111,.071,.117),steel,.014)
 tube([(-1.045,.356,0),(1.045,.356,0)],.034,steel,0)
 for z in [-.337,.337]:cube((0,.709,z),(2.411,.063,.065),black,.020)
 cube((0,.772,0),(2.596,.076,.850),wood,.035)
 for x in [-1.21,1.21]:cube((x,.774,0),(.171,.056,.812),steel,.018)

for name,fn,w,d in [('canteen-counter',cabinet,1.38,.92),('canteen-wash',wash,2.73,.92),('canteen-table',table,2.60,.86)]:
 finish(name,fn,w,d)
file=out/'refectoire.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
raw=file.read_bytes()
file.with_suffix('.glb.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));file.unlink()
print('CANTEEN_BYTES',len(raw))
