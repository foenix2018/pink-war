"""AEGIS reserve: open steel shelving, walk-behind electric tug and charging cabinet."""
import sys
from pathlib import Path
from math import cos,sin,pi
sys.path.insert(0,str(Path(__file__).resolve().parent))
from aegis_suites import bpy,gzip,finish,cube,tube,mesh,steel,black,material,out
coat=material('SlateCoat','5e737a',.67,.29)
rubber=material('Rubber','181b20',.88)
amber=material('Amber','c58a44',.58,.08)
status=material('Charge','8fe6bd',.44,.05)

def tyre(x,y,z,side):
 for rings,m in [([(-.105,.188),(-.088,.232),(-.04,.245),(.05,.245),(.092,.226),(.105,.175)],rubber),
                 ([(.103,.152),(.112,.148),(.111,.129),(.096,.117),(.103,.070),(.133,.067),(.139,.028),(.139,.001)],steel)]:
  n=16
  vs=[(x+side*a,y+r*cos(k*2*pi/n),z+r*sin(k*2*pi/n)) for a,r in rings for k in range(n)]
  # Order follows the axle on the right, and reverses on the left.
  fs=[(j*n+k,(j+1)*n+k,(j+1)*n+(k+1)%n,j*n+(k+1)%n) for j in range(len(rings)-1) for k in range(n)]
  if side>0:fs=[q[::-1] for q in fs]
  mesh(vs,fs,m,True)

def tug(w,d):
 # Chamfered motor cradle, differentiated battery and operator end.
 cube((0,.318,-.03),(1.08,.24,2.38),black,.063)
 cube((0,.46,-.37),(1.34,.26,1.52),coat,.082)
 cube((0,.594,-.36),(1.26,.085,1.46),steel,.026)
 cube((0,.644,-.36),(1.14,.041,1.25),rubber,.013)
 for s in [-1,1]:
  for z in [-.79,.79]:tyre(s*.622,.245,z,s)
  cube((s*.631,.508,-.39),(.112,.081,1.32),black,.018)
  for z in [-1.03,.22]:
   cube((s*.639,.569,z),(.11,.15,.08),steel,.019)
  tube([(s*.565,.617,-1.055),(s*.565,.728,-.98),(s*.565,.746,-.93),(s*.565,.746,.16),(s*.565,.724,.211),(s*.565,.62,.235)],.021,steel)
  cube((s*.455,.36,-1.305),(.16,.075,.026),amber,.009)
 cube((0,.337,-1.24),(1.34,.142,.27),rubber,.044)
 cube((0,.363,1.21),(1.31,.154,.311),black,.042)
 cube((0,.366,1.295),(.34,.098,.16),steel,.022)
 cube((0,.383,1.376),(.143,.039,.037),black,.009)
 cube((0,.573,.66),(.77,.409,.81),coat,.086)
 cube((0,.795,.66),(.67,.075,.71),black,.031)
 cube((0,.84,.604),(.32,.021,.22),steel,.009)
 cube((.067,.852,.597),(.139,.009,.071),status,0)
 tube([(0,.78,.853),(0,.961,.93),(0,1.119,1.025),(0,1.173,1.107)],.036,steel)
 tube([(-.239,1.158,1.11),(-.159,1.19,1.11),(.159,1.19,1.11),(.239,1.158,1.11)],.033,rubber)
 for i in range(5):cube(((i-2)*.103,.632,1.065),(.074,.022,.021),black,.007)
 cube((.397,.45,-1.057),(.09,.092,.13),black,.010)

def charger(w,d):
 cube((0,.141,-.027),(.53,.282,.18),black,.011)
 for s in [-1,1]:cube((s*.21,.031,0),(.137,.060,.261),steel,.012)
 cube((0,.901,-.006),(.635,1.195,.272),coat,.04)
 cube((0,1.122,.113),(.547,.562,.057),black,.018)
 cube((0,1.248,.142),(.296,.125,.014),rubber,0)
 cube((0,1.259,.151),(.204,.018,.009),status,0)
 for s in [-1,1]:cube((s*.183,1.047,.149),(.042,.029,.017),amber,0)
 cube((0,.713,.129),(.483,.259,.023),steel,.008)
 for i in range(5):cube((0,.621+i*.043,.141),(.388,.018,.012),black,0)
 tube([(0,.62,-.119),(0,.62,-.215)],.026,steel)
 cube((.211,.543,.133),(.086,.098,.060),rubber,.013)
 # Lead slopes down and stays close to the floor inside the parking bay.
 tube([(.211,.539,.153),(.235,.462,.197),(.263,.256,.259),(.293,.121,.355),(.326,.071,.509),(.366,.097,.711),(.390,.192,.909),(.398,.321,1.043),(.398,.450,1.123)],.021,rubber)
 cube((.398,.437,1.123),(.046,.089,.056),amber,.009)

def rack(w,d):
 for s in [-1,1]:
  for z in [-.604,.604]:
   cube((s*.802,.018,z),(.096,.036,.126),steel,.008)
   cube((s*.802,1.349,z),(.058,2.66,.067),coat,.012)
   for y in [.34,.70,1.06,1.42,1.78,2.14,2.50]:
    cube((s*.802,y,z+.035),(.021,.031,.007),black,0)
  tube([(s*.801,.14,-.601),(s*.801,1.39,.601),(s*.801,2.655,-.601)],.017,steel,0)
 for j in range(6):
  y=.09+j*(2.7-.17)/5
  # The top of each deck exactly matches the original shelf surface.
  cube((0,y+.016,0),(1.569,.025,1.237),steel,.005)
  for z in [-.601,.601]:
   cube((0,y-.025,z),(1.612,.082,.057),coat,.008)
   for s in [-1,1]:cube((s*.759,y-.025,z+.029),(.028,.030,.016),steel,0)
 tube([(-.781,.12,-.608),(.781,2.56,-.608)],.024,black,0)
 tube([(.781,.12,-.628),(-.781,2.56,-.628)],.024,black,0)

for name,fn,w,d in [('logistics-tug',tug,1.55,2.79),('logistics-charger',charger,.65,.29),('logistics-rack',rack,1.7,1.35)]:
 finish(name,fn,w,d)
file=out/'logistics.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
raw=file.read_bytes();file.with_suffix('.glb.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));file.unlink()
print('LOGISTICS_BYTES',len(raw))
