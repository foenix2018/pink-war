"""Refuge lower-floor changing room. Civil storage and counter, authored in metres."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from aegis_suites import bpy,gzip,finish,cube,tube,mesh,upholstered,steel,black,cloth,white,out,material
sage=material('SageEnamel','52635d',.54,.18)
slate=material('SlateEnamel','48575e',.56,.18)
rubber=material('Rubber','25282c',.85)
alum=material('Aluminium','8d979a',.42,.61)

def pull(x,y,z,w):
 tube([(x-w/2,y,z),(x-w*.39,y,z+.034),(x+w*.39,y,z+.034),(x+w/2,y,z)],.011,steel,0)

def foot(x,z):
 cube((x,.048,z),(.102,.093,.13),black,.014)

def vents(x,y,z):
 for j in range(3):cube((x,y-j*.040,z),(.195,.013,.008),black,0)

def locker(w,d):
 # Three bays: two ventilated cabinets and a dry open equipment bay.
 for s in [-1,1]:
  for t in [-1,1]:foot(s*.785,t*.277)
  cube((s*.871,1.375,0),(.054,2.52,.715),slate,.012)
 cube((0,1.372,-.337),(1.70,2.43,.040),black,.008)
 for h in [.161,2.594]:
  cube((0,h,0),(1.785,.083,.706),slate,.017)
  cube((0,h-.031,.338),(1.756,.022,.041),alum,0)
 for x in [-.291,.291]:cube((x,1.37,0),(.045,2.42,.695),steel,.008)
 for s in [-1,1]:
  x=s*.581
  cube((x,1.341,.310),(.540,2.247,.075),sage,.026)
  vents(x,2.305,.351);vents(x,.421,.351)
  cube((x-s*.181,1.294,.345),(.062,.164,.022),black,.011)
  cube((x-s*.181,1.302,.355),(.034,.079,.023),steel,.010)
  cube((x,1.977,.348),(.142,.075,.009),alum,0)
  cube((x,1.977,.354),(.114,.049,.004),black,0)
  for y in [.65,2.07]:cube((x+s*.255,y,.347),(.022,.11,.015),steel,0)
 for y in [.38,.89,1.41,1.98]:
  cube((0,y,0),(.536,.049,.65),steel,.012)
  cube((0,y-.014,.311),(.526,.046,.035),alum,.008)
 # Folded textiles, tailored fabric roll and soft carrying bag.
 for yy,z,w1 in [(.43,.025,.338),(.483,.011,.324),(.531,-.017,.314)]:
  upholstered((0,yy,z),w1,.345,.083,white)
 upholstered((0,.963,.026),.398,.338,.145,cloth)
 for s in [-1,1]:tube([(s*.116,.95,.191),(s*.116,1.027,.149),(s*.116,1.047,-.117)],.012,black,0)
 upholstered((.004,1.478,.055),.377,.345,.102,rubber)
 cube((0,2.058,-.003),(.389,.102,.41),sage,.034)
 pull(0,2.053,.212,.12)

def counter(w,d):
 # Space for a standing attendant remains open behind the worktop.
 for s in [-1,1]:
  for t in [-1,1]:foot(s*2.174,t*.454)
 cube((0,.886,0),(4.895,.108,1.153),slate,.034)
 cube((0,.838,.526),(4.79,.070,.075),steel,.013)
 cube((0,.443,.467),(4.64,.602,.062),sage,.028)
 cube((0,.19,.427),(4.60,.085,.064),black,.012)
 cube((0,.735,.505),(4.62,.054,.021),alum,.006)
 for s in [-1,1]:
  x=s*2.23
  cube((x,.446,0),(.109,.720,1.021),slate,.016)
  cube((s*1.63,.454,-.041),(1.065,.685,.772),black,.023)
  for y in [.276,.468,.66]:
   cube((s*1.63,y,-.436),(.958,.160,.037),sage,.014)
   # Drawer pulls face the attendant, away from the aisle.
   cube((s*1.63,y,-.463),(.211,.036,.034),steel,.010)
  cube((s*1.28,.945,0),(1.51,.018,.734),rubber,.008)
 for n in [-1,0,1]:
  cube((n*1.165,.518,.508),(.56,.094,.018),black,.008)
  cube((n*1.165,.518,.520),(.466,.026,.008),alum,0)
 cube((.014,.945,-.213),(.631,.012,.318),rubber,.004)
 cube((.014,.952,-.213),(.466,.008,.256),slate,0)

for name,fn,w,d in [('service-locker',locker,1.8,.73),('service-counter',counter,4.9,1.16)]:
 finish(name,fn,w,d)
file=out/'service-vestiaire.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
raw=file.read_bytes();file.with_suffix('.glb.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));file.unlink()
print('VEST_BYTES',len(raw))
