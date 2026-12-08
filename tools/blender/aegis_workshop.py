"""AEGIS workshop decor: screen supports, service tank shell and electronics cradle."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from aegis_suites import bpy,gzip,finish,cube,tube,lathe,black,steel,cloth,light,out,pi,cos,sin

def tank(w,d):
 # Removable mounting feet, split bands and index window keep liquid and FX separate.
 cube((0,.026,0),(.426,.045,.428),black,.035)
 for x in [-.147,.147]:
  for z in [-.144,.144]:
   lathe([(0,0,0),(0,.030,.030),(.010,.030,.030),(.013,0,0)],steel,(x,.051,z),8)
 for y in [.069,.637]:
  lathe([(0,.121,.121),(0,.177,.177),(.016,.184,.184),(.039,.182,.182),(.062,.161,.161),(.069,.145,.145),(.060,.121,.121),(0,.121,.121)],steel,(0,y,0),20)
 for side in [-1,1]:
  tube([(side*.12,.10,.111),(side*.139,.159,.119),(side*.134,.578,.12),(side*.114,.635,.10)],.019,black,0)
  for y in [.191,.549]:cube((side*.137,y,.13),(.044,.045,.028),steel,.008)
 for i in range(7):
  cube((-.088,.185+i*.064,.137),(.022+(i%2)*.026,.004,.009),light if i%2==0 else steel,0)
 # Upper grip and non-functional connection to the existing visible conduit.
 tube([(-.086,.700,-.005),(-.084,.737,-.002),(-.066,.764,.0),(.066,.764,.0),(.085,.737,.0),(.087,.700,.0)],.015,black,0)
 tube([(.137,.134,.011),(.176,.138,.011),(.198,.128,.011)],.029,steel,0)
 cube((.190,.130,.011),(.028,.075,.069),black,.008)

def base(w,d):
 for x in [-.184,.184]:
  cube((x,.025,-.027),(.134,.049,.245),black,.023)
  tube([(x,.052,-.107),(x*.59,.086,-.10),(x*.47,.193,-.061),(x*.34,.242,-.039)],.031,steel,0)
  lathe([(0,0,0),(0,.021,.021),(.009,.021,.021),(.010,0,0)],steel,(x,.05,.052),8)
 cube((0,.122,-.082),(.122,.129,.068),black,.017)
 tube([(.073,.051,-.099),(.102,.078,-.135),(.119,.197,-.101),(.085,.229,-.060)],.008,cloth,0)

def screen(w,d):
 cube((0,0,-.013),(.581,.354,.053),black,.031)
 for s in [-1,1]:
  cube((s*.261,0,.027),(.031,.307,.041),steel,.012)
  for a in range(4):cube((s*.271,-.043+a*.027,-.038),(.027,.008,.012),steel,.003)
 for y in [-.158,.158]:
  cube((0,y,.031),(.518,.031,.039),steel,.010)
 for x in [-.24,.24]:
  cube((x,-.157,.054),(.016,.013,.009),black,.003)
 cube((0,-.155,.054),(.097,.006,.003),light,0)

def stand(w,d):
 for z in [-.084,.084]:
  cube((0,.019,z),(.39,.036,.048),black,.013)
  cube((0,.044,z),(.354,.013,.019),steel,.003)
 for x in [-.118,.118]:
  tube([(x,.041,-.086),(x,.055,-.015),(x*.87,.096,.018),(x,.049,.079)],.023,steel,0)
  cube((x*.92,.096,.006),(.059,.04,.075),black,.011)
 for x in [-.16,.16]:
  for z in [-.086,.086]:
   lathe([(0,0,0),(0,.013,.013),(.008,.013,.013),(.010,0,0)],steel,(x,.037,z),6)

for name,fn,w,d in [('atelier-cuve',tank,.45,.45),('atelier-support',base,.56,.255),('atelier-cadre',screen,.59,.36),('atelier-berceau',stand,.39,.24)]:
 finish(name,fn,w,d)
file=out/'atelier.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
raw=file.read_bytes()
file.with_suffix('.glb.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));file.unlink()
print('ATELIER_BYTES',len(raw))
