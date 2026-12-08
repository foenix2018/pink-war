"""AEGIS seated workstations, independent of the tactical map and signage."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from aegis_suites import bpy,gzip,finish,cube,tube,lathe,upholstered,black,steel,cloth,soft,bind,light,out,pi,cos,sin

def desk(w,d):
 # Worktop stays at seat height, the monitor at the existing eye line.
 for s in [-1,1]:
  x=s*.703
  cube((x,.049,0),(.138,.083,.650),black,.025)
  tube([(x,.083,-.222),(x,.309,-.193),(x*.976,.610,-.146),(x*.927,.714,.13)],.041,steel,0)
  cube((x*.94,.682,.117),(.127,.105,.339),black,.019)
 cube((0,.681,-.224),(1.389,.082,.118),black,.018)
 cube((0,.733,-.012),(1.613,.067,.692),steel,.026)
 cube((0,.769,-.004),(1.546,.018,.628),soft,.012)
 cube((0,.69,-.270),(1.32,.081,.090),black,.017)
 tube([(.018,.764,-.274),(.043,.724,-.284),(.086,.608,-.276),(.15,.591,-.257)],.011,cloth,0)
 cube((0,.808,-.219),(.279,.066,.148),black,.024)
 tube([(0,.827,-.241),(0,.873,-.233),(0,.959,-.264)],.032,steel,0)
 cube((0,1.019,-.253),(.612,.264,.073),black,.025)
 cube((0,1.020,-.207),(.562,.215,.024),cloth,.014)
 for i in range(3):
  cube((-.132+i*.129,1.054-i*.034,-.193),(.09,.009,.006),light,0)
 cube((0,.800,.031),(.412,.030,.131),black,.013)
 for i in range(8):
  cube(((i-3.5)*.043,.819,.031),(.035,.009,.087),steel,.002)
 cube((.332,.794,.079),(.062,.025,.085),black,.013)

def chair(w,d):
 for i in range(5):
  a=i*2*pi/5
  x,z=.207*cos(a),.207*sin(a)
  tube([(0,.121,0),(x*.66,.098,z*.66),(x,.057,z)],.017,steel,0)
  lathe([(0,0,0),(0,.029,.029),(.043,.029,.029),(.047,0,0)],black,(x,.011,z),10)
 lathe([(0,0,0),(0,.047,.047),(.215,.047,.047),(.229,.035,.035),(.301,.035,.035),(.313,0,0)],steel,(0,.113,0),12)
 cube((0,.423,0),(.410,.058,.413),black,.029)
 upholstered((0,.480,-.025),.472,.450,.085,soft,.005)
 for x in [-.142,.142]:
  tube([(x,.429,.113),(x,.496,.176),(x,.709,.185)],.020,steel,0)
 # As with the original, positive Z faces away from the table.
 cube((0,.738,.171),(.422,.349,.099),black,.031)
 upholstered((0,.740,.114),.403,.101,.307,cloth,.007)
 for s in [-1,1]:
  tube([(s*.171,.766,.098),(s*.165,.832,.107),(s*.127,.873,.122)],.004,bind,0)

finish('aegis-command-desk',desk,1.62,.72)
finish('aegis-command-chair',chair,.49,.51)
file=out/'commandement.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
raw=file.read_bytes()
file.with_suffix('.glb.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));file.unlink()
print('COMMAND_BYTES',len(raw))
