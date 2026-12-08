"""AEGIS companion dock fittings; the game owns fluid, charge lights and vortex."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from aegis_suites import bpy,gzip,finish,cube,tube,lathe,black,steel,cloth,white,out,pi,sin,cos

def hexring(x,y,z,r,h,m=steel):
 lathe([(0,0,0),(0,r,r),(h-.003,r,r),(h,r*.87,r*.87),(h,0,0)],m,(x,y,z),6 if r<.06 else 8)

def hose(points,r):
 # Smooth spline without adding subdivisions along the straight parts.
 fine=[]
 for i in range(len(points)-1):
  a,b,c,d=points[max(0,i-1)],points[i],points[i+1],points[min(len(points)-1,i+2)]
  for f in [0,.5]:
   fine.append(tuple(.5*(2*B+(-A+C)*f+(2*A-5*B+4*C-D)*f*f+(-A+3*B-3*C+D)*f**3) for A,B,C,D in zip(a,b,c,d)))
 fine.append(points[-1])
 tube(fine,r,cloth,0)
 for idx in [1,len(fine)-2]:
  tube(fine[idx-1:idx+1],r*1.16,steel,0)

def dock(side):
 rx,rz=side*.66,-.225
 cube((rx,.88,rz-.076),(.242,1.04,.132),black,.032)
 for y in [.49,1.26]:
  # Chamfered collet broad at the mounting plate and narrow at the sight glass.
  lathe([(0,0,0),(0,.121,.121),(.011,.142,.142),(.065,.142,.142),(.084,.117,.117),(.093,.110,.110),(.093,0,0)],steel,(rx,y-.048,rz),12)
  for s in [-1,1]:
   cube((rx+s*.10,y+.024,rz-.032),(.056,.136,.080),black,0)
   cube((rx+s*.089,y+.075,rz+.011),(.031,.015,.029),steel,0)
 for y in [.585,.794,1.225]:
  lathe([(0,.099,.099),(.0,.118,.118),(.019,.126,.126),(.032,.118,.118),(.032,.099,.099)],steel,(rx,y,rz),10)
 for a in [-.99,.99,pi]:
  x,z=rx+.116*sin(a),rz+.116*cos(a)
  tube([(x,.540,z),(x,.602,z),(x,.999,z),(x,1.288,z)],.011,black,0)
 hexring(rx,1.345,rz,.106,.045)
 hexring(rx,1.390,rz,.049,.043)
 hexring(rx,.392,rz,.052,.054)
 tx,tz=side*.22,-.235
 hose([(rx,1.432,rz),(rx,1.52,rz+.005),(rx-side*.084,1.58,rz+.011),(rx-side*.24,1.58,tz),(tx,1.52,tz),(tx,1.433,tz)],.027)
 cube((tx,1.376,tz-.047),(.115,.12,.107),black,.019)
 hexring(tx,1.378,tz,.051,.056)
 hose([(rx,.405,rz),(rx,.355,rz+.021),(rx,.323,rz+.105),(rx-side*.047,.309,rz+.18),(rx-side*.104,.309,rz+.196)],.024)
 hexring(rx-side*.105,.278,rz+.193,.055,.054,black)
 for s in [-1,1]:
  X=s*.39;endX=s*.499
  cube((X,.68,-.301),(.239,.25,.135),black,.028)
  cube((X,.685,-.224),(.175,.164,.036),steel,.015)
  y=.646
  # The hose connection has a machined elbow, not an open cut.
  tube([(X,y,-.217),(X,y,-.185),(X+s*.017,y-.005,-.151)],.053,steel,0)
  hose([(X,y,-.145),(X+s*.089,.590,-.061),(X+s*.153,.442,.043),
     (X+s*.173,.296,.153),(X+s*.155,.245,.245),(endX,.27,.310)],.038)
  hexring(endX,.180,.310,.071,.089,black)
  hexring(endX,.264,.310,.057,.032)
  hexring(endX,.295,.310,.039,.028,white)
  for j in [-1,1]:
   cube((endX+j*.069,.222,.310),(.048,.052,.089),steel,.015)
   hexring(endX+j*.083,.245,.310,.016,.018,black)
 for a in [-.95,.95,pi]:
  X,Z=.615*sin(a),.615*cos(a)
  hexring(X,.316,Z,.064,.057)
  hexring(X,.367,Z,.048,.045,black)
 cube((0,1.055,-.251),(.487,.174,.064),black,.021)
 cube((0,1.064,-.208),(.435,.132,.032),steel,.016)
 cube((-.068,1.078,-.186),(.229,.065,.020),black,.008)
 for i in range(3):cube((.121+i*.023,1.062,-.178),(.012,.036,.012),black,0)

finish('dock-gaby',lambda w,d:dock(-1),1.6,1.3)
finish('dock-cara',lambda w,d:dock(1),1.6,1.3)
file=out/'bornes.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
raw=file.read_bytes()
file.with_suffix('.glb.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));file.unlink()
print('DOCK_BYTES',len(raw))
