"""AEGIS departure and return furnishings, independent of moving leaves."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from aegis_suites import bpy,gzip,finish,cube,tube,mesh,steel,black,wood,material,out
enamel=material('SlateEnamel','365966',.55,.29)
rubber=material('Rubber','25282c',.88)
copper=material('Copper','b87544',.58,.44)

def section(points,z0,z1,m):
 # Counterclockwise in the local XY section. All interior seams are concealed.
 vs=[(x,y,z) for z in [z0,z1] for x,y in points];n=len(points)
 fs=[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 return mesh(vs,fs,m)

def reception(w,d):
 for s in [-1,1]:
  x=s*1.03
  for z in [-.246,.258]:cube((x,.046,z),(.14,.090,.145),rubber,.019)
  cube((x,.452,0),(.143,.757,.686),enamel,.055)
  cube((x,.126,.041),(.18,.078,.571),steel,.017)
  for y in [.321,.616]:cube((x,y,.337),(.089,.043,.033),steel,.010)
  cube((x,.811,.012),(.200,.111,.690),steel,.020)
 cube((0,.171,.194),(2.035,.152,.174),black,.021)
 cube((0,.456,.250),(2.025,.426,.129),enamel,.028)
 for y in [.359,.566]:cube((0,y,.312),(1.916,.034,.039),steel,.011)
 for s in [-1,1]:
  for j in range(3):
   x=s*(.690+j*.097)
   tube([(x,.368,.330),(x+s*.031,.534,.330)],.011,black,0)
 cube((0,.872,-.009),(2.22,.092,.725),black,.028)
 cube((0,.938,-.008),(2.345,.076,.809),wood,.035)
 cube((0,.923,.389),(2.281,.042,.044),steel,.013)

def console(w,d):
 cube((0,.052,-.015),(.866,.104,.73),black,.024)
 cube((0,.131,-.073),(.740,.095,.55),steel,.024)
 cube((0,.491,-.093),(.569,.688,.433),enamel,.062)
 for s in [-1,1]:
  x=s*.357
  section([(x-.064,.174),(x+.064,.174),(x+.066,.756),(x+.043,.903),(x-.045,.903),(x-.065,.754)],-.23,.199,steel)
  tube([(x,.178,-.203),(x,.533,-.197),(x,.658,-.139),(x,.846,-.103)],.025,rubber)
  for y in [.237,.541,.8]:cube((x,y,.203),(.044,.045,.011),black,0)
 cube((0,.713,.206),(.652,.170,.310),black,.022)
 cube((0,.795,.202),(.590,.027,.240),rubber,.009)
 # The display itself stays in the renderer; the backplate and bezels are structural.
 cube((0,.980,.008),(.741,.411,.151),enamel,.037)
 for s in [-1,1]:cube((s*.376,.983,.084),(.051,.383,.146),steel,.015)
 cube((0,1.18,.071),(.753,.070,.171),black,.017)
 cube((0,1.206,-.004),(.746,.050,.234),steel,.010)
 cube((0,.902,.101),(.704,.049,.166),black,.014)
 cube((0,.480,.165),(.489,.303,.088),steel,.014)
 for j in range(6):cube((0,.383+.040*j,.210),(.417,.014,.010),black,0)

def jamb(w,d,side=1):
 # Anchor is the exact edge of the opening; all solid details are at local x >= 0.
 points=[(.011,.013),(.163,.013),(.220,.114),(.220,2.407),(.295,2.57),(.295,2.681),(.007,2.681),(.007,2.551),(.033,2.431),(.033,.127)]
 section(points if side>0 else [(-x,y) for x,y in reversed(points)],-.183,.183,enamel)
 cube((side*.109,.091,.012),(.201,.161,.388),steel,.014)
 cube((side*.118,1.277,.197),(.134,2.239,.049),black,.011)
 for y in [.321,1.280,2.192,2.453]:
  cube((side*.115,y,.226),(.154,.127,.067),steel,.013)
  cube((side*.110,y,.260),(.036,.039,.022),black,0)
 cube((side*.039,1.36,-.194),(.043,2.21,.031),rubber,.008)
 for i in range(4):cube((side*.117,.708+i*.091,.226),(.070,.023,.014),copper,0)

def lintel(w,d):
 cube((0,2.722,0),(1,.206,.389),enamel,.02)
 cube((0,2.694,.203),(.929,.095,.059),black,.01)
 cube((0,2.745,-.193),(.87,.094,.054),steel,.008)

for name,fn,w,d in [('sas-reception',reception,2.40,.85),('sas-console',console,.92,.78),('sas-jamb-r',jamb,.30,.48),('sas-jamb-l',lambda w,d:jamb(w,d,-1),.30,.48),('sas-lintel',lintel,1,.48)]:
 finish(name,fn,w,d)
file=out/'service-sas.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
raw=file.read_bytes();file.with_suffix('.glb.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));file.unlink()
print('SAS_BYTES',len(raw))
