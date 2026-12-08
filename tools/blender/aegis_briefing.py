"""Civil furniture for AEGIS' briefing room, distinct from the command centre."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from aegis_suites import bpy,gzip,finish,cube,tube,mesh,steel,black,wood,material,out
coat=material('SlateEnamel','495e62',.62,.25)
satin=material('EdgeTrim','7e9193',.48,.46)
felt=material('Felt','524c54',.86)
mapdark=material('MapGround','224550',.65,.16)
water=material('MapWater','438895',.55,.14)
pale=material('MapStreets','8a9e97',.68)
ochre=material('MapMarkers','cc9b67',.60)

def profile_x(points,x0,x1,m):
 # Sweep an oriented side section between the extruded ends.
 if sum(a*d-b*c for (a,b),(c,d) in zip(points,points[1:]+points[:1]))<0:points=points[::-1]
 n=len(points);v=[(x,y,z) for x in [x0,x1] for z,y in points]
 f=[tuple(range(n)),tuple(reversed(range(n,n*2)))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
 return mesh(v,f,m)

def bench(w,d):
 for x in [-1.80,0,1.80]:
  for s in [-1,1]:
   cube((x,.023,s*.248),(.154,.044,.126),black,.015)
   tube([(x,.039,s*.240),(x,.241,s*.208),(x,.459,s*.160)],.038,steel)
  tube([(x,.425,.196),(x,.575,.236),(x,.728,.259),(x,.842,.236)],.029,coat)
  cube((x,.461,-.024),(.111,.077,.453),satin,.013)
 cube((0,.447,0),(4.34,.116,.103),coat,.019)
 cube((0,.466,.184),(4.34,.083,.086),coat,.016)
 for x in [-1.50,0,1.50]:
  # Formed wood with softly curved front edge, separated into serviceable seats.
  p=[(-.292,.476),(-.270,.545),(-.222,.572),(.181,.573),(.257,.559),(.283,.530),(.226,.490)]
  profile_x(p,x-.727,x+.727,wood)
  cube((x,.574,-.018),(1.344,.021,.365),felt,.009)
  p=[(.183,.632),(.169,.672),(.199,.785),(.235,.862),(.278,.862),(.301,.824),(.252,.640)]
  profile_x(p,x-.727,x+.727,wood)
  for s in [-1,1]:cube((x+s*.623,.738,.195),(.021,.049,.015),satin,0)
 for s in [-1,1]:cube((s*2.15,.452,.183),(.087,.091,.105),black,.014)

def table(w,d):
 for s in [-1,1]:
  x=s*1.319
  for t in [-1,1]:cube((x,.048,t*.579),(.231,.094,.267),black,.029)
  profile_x([(-.704,.091),(-.562,.091),(-.205,.65),(-.299,.850),(-.145,.959),(.222,.959),(.333,.810),(.231,.611),(.665,.091),(.502,.091),(.045,.569),(-.056,.569)],x-.151,x+.151,coat)
  cube((x,.141,0),(.143,.132,1.126),steel,.019)
  cube((x,.854,0),(.278,.149,1.724),satin,.027)
 cube((0,.738,.075),(2.739,.215,.714),black,.043)
 for s in [-1,1]:
  cube((0,.968,s*.857),(4.17,.102,.382),wood,.035)
  cube((s*1.900,.969,0),(.398,.100,1.557),wood,.023)
  cube((0,.956,s*.997),(4.07,.043,.081),satin,.009)
  cube((s*2.058,.949,0),(.070,.053,1.54),steel,.012)
 cube((0,.916,0),(3.459,.090,1.385),black,.025)
 cube((0,.958,0),(3.346,.031,1.286),mapdark,.010)
 # A hand-drawn map of fictional Vesper: contrasting river and streets,
 # low enough to keep the opposite side and room visible at standing height.
 zs=[-.594,-.451,-.286,-.111,.087,.270,.408,.602]
 xs=[-.615,-.527,-.348,-.216,-.136,-.193,-.014,.196]
 vs=[(x+s*(.118+.02*(i%3)),.976,z) for i,(x,z) in enumerate(zip(xs,zs)) for s in [-1,1]]
 mesh(vs,[(i,i+2,i+3,i+1) for i in range(0,len(vs)-2,2)],water)
 marks=[(-1.28,-.38),(-.98,.271),(.357,-.35),(.977,.31),(1.287,-.17)]
 for i,(x,z) in enumerate(marks):
  for j in range(3):
   for k in range(2):
    if (i+j+k)%4!=1:cube((x+(j-1)*.112,.992,z+(k-.5)*.136),(.086,.033+((i+j)%3)*.008,.109),pale,.006)
  cube((x+.167,1.003,z),(.054,.034,.054),ochre,.006)
 for s in [-1,1]:
  for z in [-.584,.584]:cube((s*1.546,1.006,z),(.189,.029,.045),satin,.006)
  cube((s*1.821,1.008,-.511),(.103,.023,.174),black,.008)
  cube((s*1.821,1.022,-.509),(.047,.006,.116),water,0)
 for x,z,xx,zz in [(-1.50,-.181,-.691,-.181),(-1.48,.408,-.385,.408),(.19,-.497,1.551,-.497),(.244,.110,1.534,.110),(.573,-.456,.573,.539),(1.187,-.572,1.187,.509)]:
  tube([(x,.980,z),(xx,.980,zz)],.009,pale,0)

for name,fn,w,d in [('briefing-bench',bench,4.6,.64),('briefing-map',table,4.2,2.1)]:finish(name,fn,w,d)
file=out/'briefing.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
raw=file.read_bytes();file.with_suffix('.glb.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));file.unlink()
print('BRIEF_BYTES',len(raw))
