"""Five fitted storage bays in the AEGIS outfit room, with separate accessory displays."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from aegis_suites import bpy,gzip,finish,cube,tube,black,steel,cloth,white,edge,out

def wall(w,d):
 # Structural legs, toe recess and shelf fronts drawn as folds, not cubic blocks.
 cube((0,1.30,-.280),(4.13,2.38,.115),black,.020)
 for x in [-2.025,-1.23,-.41,.41,1.23,2.025]:
  cube((x,.052,.086),(.105,.099,.390),black,.016)
  cube((x,1.284,-.204),(.066,2.36,.097),steel,.019)
  cube((x,1.287,.281),(.052,2.42,.09),black,.017)
  for y in [.27,2.304]:
   cube((x,y,.322),(.072,.095,.026),steel,.006)
   cube((x,y,.337),(.036,.024,.004),edge,0)
 for y in [.205,.868,1.54,2.16,2.449]:
  cube((0,y,.009),(4.11,.041,.622),steel,.009)
  cube((0,y+.004,.327),(4.11,.071,.038),black,.007)
  for j in range(-2,3):cube((j*.82,y+.025,.053),(.739,.013,.475),cloth,0)
 cube((0,.091,-.05),(4.12,.071,.398),black,.012)
 cube((0,2.397,.222),(4.03,.044,.058),steel,.011)
 # Two glove cradles rest on the display shelf and reach the original cuffs.
 for x in [1.503,1.757]:
  cube((x,.906,.133),(.146,.029,.186),black,.013)
  tube([(x,.915,.082),(x,.956,.084),(x,1.040,.123)],.017,steel,0)
  cube((x,1.005,.139),(.077,.037,.089),cloth,.009)
 # Keep the existing light strip, displays and labels at their original coordinates.

def case(w,d):
 x=0
 cube((x,.493,-.026),(.683,.518,.508),white,.037)
 cube((x,.758,-.019),(.718,.069,.551),black,.021)
 cube((x,.805,-.013),(.690,.026,.519),white,.010)
 for s in [-1,1]:
  cube((x+s*.284,.732,.251),(.072,.092,.032),steel,.009)
  cube((x+s*.288,.707,.272),(.039,.039,.018),edge,.006)
 tube([(x-.094,.544,.246),(x-.094,.504,.270),(x-.063,.490,.292),(x+.063,.490,.292),(x+.094,.504,.270),(x+.094,.544,.246)],.016,black,0)
 cube((x,.384,.241),(.563,.179,.037),black,.008)
 cube((x,.225,.244),(.636,.018,.019),edge,0)
 # Upper pull-out bin has visible open volume, back and sides.
 cube((x,1.632,-.151),(.683,.043,.245),white,.011)
 cube((x,1.768,-.269),(.684,.252,.029),white,.011)
 for s in [-1,1]:
  cube((x+s*.327,1.743,-.152),(.038,.211,.242),steel,.012)
 cube((x,1.707,-.035),(.666,.137,.037),white,.012)
 tube([(x-.087,1.716,-.016),(x-.071,1.696,.009),(x+.071,1.696,.009),(x+.087,1.716,-.016)],.012,black,0)
finish('tenues-casiers',wall,4.16,.69)
finish('tenues-bac',case,.74,.58)
file=out/'tenues.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
raw=file.read_bytes()
file.with_suffix('.glb.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));file.unlink()
print('LOCKERS_BYTES',len(raw))
