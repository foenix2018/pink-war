"""Contrasting public fronts and wall-mounted ventilation on the AEGIS bridge."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from aegis_suites import bpy,gzip,finish,cube,tube,mesh,steel,black,material,out
command=material('CommandEnamel','594b3d',.54,.35)
clinic=material('ClinicEnamel','406177',.46,.32)
warm=material('SignalAmber','f8bc74',.48,.21)
cool=material('SignalBlue','8fc5ff',.46,.21)
light=material('PorcelainLight','ccdadb',.42,.15)

def section(points,z0,z1,m):
 n=len(points);v=[(x,y,z) for z in [z0,z1] for x,y in points]
 f=[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 return mesh(v,f,m)

def build_front(w,d,medical):
 coat,mark=(clinic,cool) if medical else (command,warm)
 # Folded cover wraps the original stiles, not the opening.
 for s in [-1,1]:
  lo,hi=1.623,1.816
  points=[(lo,.06),(hi,.06),(hi+.006,2.218),(1.926,2.572),(1.879,2.735),(1.698,2.683),(1.641,2.488),(lo,2.214)]
  if medical:
   points=[(lo,.06),(hi,.06),(hi,2.247),(1.846,2.494),(1.782,2.651),(1.658,2.650),(lo,2.478)]
  section(points if s==1 else [(-x,y) for x,y in reversed(points)],.15,.297,coat)
  x=s*1.720
  cube((x,.137,.210),(.188,.244,.193),black,.019)
  cube((x,2.206,.280),(.161,.338,.098),steel,.021)
  for y in [.304,1.235,2.345]:
   cube((x,y,.325),(.040,.049,.015),black,.005)
  if medical:
   # Split white and blue lens in a shallow sealed mounting.
   cube((x,1.865,.309),(.086,.308,.038),black,.014)
   cube((x,1.865,.333),(.038,.238,.015),light,.005)
   cube((x,1.737,.333),(.039,.032,.016),mark,0)
   tube([(s*1.728,2.564,.281),(s*1.795,2.744,.445),(s*1.831,2.854,.656)],.030,steel)
  else:
   cube((x,1.852,.306),(.088,.175,.038),black,.011)
   cube((x,1.853,.330),(.045,.126,.016),mark,.005)
   for yy in [1.821,1.880]:cube((x,yy,.345),(.064,.013,.024),steel,0)
   tube([(s*1.718,2.421,.247),(s*1.836,2.607,.392),(s*1.934,2.839,.752)],.040,steel)
   tube([(s*1.800,3.176,.063),(s*1.868,3.022,.330),(s*1.965,2.886,.789)],.023,black)
 # Shallow enclosure tied into the actual wall; space beneath stays >2.60m.
 outline=[(-2.01,2.71),(2.01,2.71),(1.994,2.904),(1.67,3.157),(-1.67,3.157),(-1.994,2.904)]
 if medical:outline=[(-1.88,2.709),(1.88,2.709),(1.919,2.839),(1.834,3.049),(1.566,3.119),(-1.566,3.119),(-1.834,3.049),(-1.919,2.839)]
 section(outline,.111,.665 if medical else .771,coat)
 front=.711 if medical else .827
 cube((0,2.953,front),(2.947,.359,.105),black,.024)
 for s in [-1,1]:
  cube((s*1.438,2.953,front+.059),(.026,.248,.021),mark,.005)
  cube((s*1.595,2.927,front+.014),(.162,.181,.113),steel,.019)
  cube((s*1.594,2.923,front+.078),(.053,.057,.020),black,0)
 cube((0,2.694,(front+.162)*.5),(2.898,.087,front-.162),black,.013)
 cube((0,2.645,front-.20),(2.566,.021,.063),light,.006)
 if medical:
  for s in [-1,1]:cube((s*1.704,2.877,.581),(.161,.107,.194),mark,.019)

def vent(w,d,medical):
 coat=clinic if medical else command
 cube((0,0,.019),(1.173,.385,.066),black,.025)
 cube((0,0,.047),(1.105,.337,.056),coat,.011)
 cube((0,0,.077),(.991,.261,.019),black,.012)
 # Slats have an overhang and a lip; five continuous profiles, no alpha texture.
 for j in range(5):
  y=-.102+j*.052
  x0,x1=-.473,.473;v=[(x,yy+y,z) for x in [x0,x1] for yy,z in [(-.011,.089),(.019,.089),(.011,.118),(-.003,.118)]]
  mesh(v,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],steel if medical else coat)
 for s in [-1,1]:
  for y in [-.121,.122]:cube((s*.518,y,.085),(.027,.037,.019),steel,0)
 cube((.407,.147,.089),(.090,.017,.007),cool if medical else warm,0)

for name,fn,w,d in [('cour-command',lambda w,d:build_front(w,d,False),4.04,.93),('cour-clinic',lambda w,d:build_front(w,d,True),3.84,.83),('command-vent',lambda w,d:vent(w,d,False),1.18,.13),('clinic-vent',lambda w,d:vent(w,d,True),1.18,.13)]:
 finish(name,fn,w,d)
file=out/'cour-sides.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
raw=file.read_bytes();file.with_suffix('.glb.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));file.unlink()
print('SIDES_BYTES',len(raw))
