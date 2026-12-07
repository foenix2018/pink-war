"""AEGIS clinic fixtures in metres, all keyed to the existing Planque layout."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from aegis_suites import bpy,gzip,finish,cube,tube,lathe,mesh,upholstered,black,steel,cloth,soft,white,porcelain,out,pi,sin

def wheel(x,z):
 q=lathe([(0,0,0),(0,.055,.055),(.018,.064,.064),(.064,.064,.064),(.079,.050,.050),(.079,0,0)],black,n=12)
 q.rotation_euler.y=pi/2;q.location=(x-.039,-z,.075)
 cube((x,.122,z),(.061,.114,.068),steel,.012)
 cube((x,.092,z+.067),(.057,.023,.042),cloth,.007)

def bed(w,d):
 for z in [-.914,.914]:
  cube((0,.187,z),(.890,.109,.113),black,.031)
  for s in [-1,1]:
   wheel(s*.445,z)
   tube([(s*.39,.193,z),(s*.302,.325,z*.86),(s*.291,.459,z*.65)],.026,steel,0)
 for s in [-1,1]:
  cube((s*.36,.451,-.018),(.097,.104,2.13),black,.026)
  for z in [-.44,.43]:cube((s*.36,.394,z),(.079,.107,.099),steel,.015)
 cube((0,.502,-.026),(.975,.092,2.09),white,.026)
 upholstered((0,.595,-.027),.990,2.084,.150,soft,.005)
 for s in [-1,1]:
  tube([(s*.509,.498,-.56),(s*.535,.637,-.53),(s*.535,.680,-.411),
    (s*.535,.680,.161),(s*.535,.626,.270),(s*.505,.489,.295)],.022,steel,0)
  cube((s*.532,.649,-.126),(.050,.069,.481),cloth,.019)
 cube((0,.562,1.128),(.818,.22,.076),black,.029)
 cube((0,.575,1.169),(.422,.100,.032),white,.019)
 upholstered((0,.683,.653),.901,.70,.069,cloth,.007)
 upholstered((0,.715,-.640),.788,.560,.125,white,.008)

def cabinet(w,d):
 cube((0,.107,-.031),(3.96,.144,.644),black,.021)
 for i in range(-2,3):
  x=i*.786
  cube((x,1.095,-.040),(.775,1.932,.692),porcelain,.027)
  for y in [.535,1.293,1.813]:
   cube((x,y,.323),(.734,.351 if y>1.5 else .671,.071),white,.023)
   cube((x,y+.063,.363),(.461,.054,.010),cloth,.006)
   tube([(x-.112,y-.045,.367),(x-.086,y-.065,.383),(x+.086,y-.065,.383),(x+.112,y-.045,.367)],.012,steel,0)
  for z in [-.273,.274]:
   cube((x,.052,z),(.612,.091,.088),black,.021)
 cube((0,2.086,-.013),(3.994,.087,.757),steel,.026)

def curtain(w,d):
 for s in [-1,1]:
  z=s*.712
  cube((0,.049,z),(.089,.089,.092),black,.018)
  tube([(0,.080,z),(0,1.653,z),(0,1.732,z*.987)],.026,steel,0)
 tube([(0,1.747,z) for z in [-.708,.708]],.026,steel,0)
 n=28;v=[]
 for j in range(3):
  for i in range(n+1):
   t=i/n;z=(t-.5)*1.383
   v.append((.023*sin(t*16*pi+j*.28),[.172+.014*sin(t*17),.894,1.678][j],z))
 f=[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(2) for i in range(n)]
 mesh(v,f,cloth,True)
 for j in range(8):
  z=(j-3.5)*.177
  tube([(0,1.709,z),(0,1.768,z)],.012,steel,0)

def sink(w,d):
 for s in [-1,1]:
  cube((s*.409,.128,-.044),(.058,.239,.062),black,.012)
  cube((s*.445,.483,0),(.083,.672,.548),porcelain,.025)
 cube((0,.381,-.243),(.859,.518,.058),porcelain,.014)
 cube((0,.274,.007),(.855,.057,.527),porcelain,.015)
 for x in [-.214,.214]:
  cube((x,.531,.278),(.408,.482,.051),white,.025)
  tube([(x-.083,.638,.3),(x-.064,.621,.325),(x+.064,.621,.325),(x+.083,.638,.3)],.012,steel,0)
 for x in [-.412,.412]:cube((x,.824,0),(.171,.066,.619),steel,.026)
 cube((0,.823,-.272),(.713,.068,.093),steel,.017)
 cube((0,.823,.288),(.715,.068,.062),steel,.017)
 # Recessed basin and drain; countertop has a real opening rather than a slab over it.
 lathe([(0,.18,.13),(.008,.309,.203),(.051,.339,.222),(.068,.342,.223),(.070,.297,.178),(.052,.274,.166),(.015,.185,.109),(.014,.032,.026)],porcelain,(0,.827,.035),24)
 lathe([(0,0,0),(0,.030,.023),(.004,.030,.023),(.007,0,0)],steel,(0,.841,.035),16)
 tube([(.25,.852,-.222),(.25,.964,-.22),(.223,1.023,-.209),(.163,1.054,-.179),(.078,1.046,-.139),(.055,1.026,-.132)],.019,steel,1)
 cube((.25,.913,-.203),(.057,.031,.102),black,.013)

for name,fn,w,d in [('clinic-bed',bed,1.15,2.4),('clinic-cabinet',cabinet,4,.8),('clinic-curtain',curtain,.10,1.55),('clinic-sink',sink,1.03,.67)]:
 finish(name,fn,w,d)
file=out/'clinique.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
raw=file.read_bytes()
file.with_suffix('.glb.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));file.unlink()
print('CLINIC_BYTES',len(raw))
