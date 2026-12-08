"""One shallow folded canopy for AEGIS' central residence entrance."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from aegis_suites import bpy,gzip,finish,cube,tube,mesh,steel,black,material,out
coat=material('SlateEnamel','3c545b',.59,.48)
light=material('PorcelainLight','dacad0',.38,.13)
warm=material('Copper','c38d50',.58,.44)

def section(points,z0,z1,m):
 n=len(points);v=[(x,y,z) for z in [z0,z1] for x,y in points]
 f=[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 return mesh(v,f,m)

def plate(s,z,c):
 assert s in [-1,1]
 points=[(1.663,.075),(1.856,.075),(1.872,.224),(1.842,2.095),(1.923,2.423),(1.909,2.638),(1.696,2.638),(1.702,2.418),(1.663,2.103)]
 section(points if s==1 else [(-x,y) for x,y in reversed(points)],z+.150,z+.306,c)

def entry(w,d):
 # Stiles fit the existing jamb solids and leave the full 3.30 metre opening.
 for s in [-1,1]:
  plate(s,0,coat)
  x=s*1.771
  cube((x,.138,.235),(.199,.237,.212),black,.020)
  cube((x,2.413,.234),(.207,.197,.211),steel,.019)
  for y in [.357,1.229,2.343]:cube((x,y,.310),(.051,.055,.014),steel,0)
  cube((x,1.814,.313),(.067,.224,.029),black,.010)
  cube((x,1.817,.329),(.029,.157,.012),light,0)
  tube([(s*1.813,2.530,.258),(s*1.866,2.680,.370),(s*1.994,2.856,.618)],.037,steel)
  tube([(s*1.959,3.236,.091),(s*1.981,3.09,.348),(s*2.087,2.886,.711)],.026,steel)
 # Continuous sheet-metal band section and rear flashing; not layered storefronts.
 p=[(-2.323,2.741),(-2.299,2.917),(-1.715,3.328),(-.895,3.429),(.895,3.429),(1.715,3.328),(2.299,2.917),(2.323,2.741)]
 for shape,z0,z1,c in [(p,.130,.684,coat), ([(x*.993,y-.015) for x,y in p],.684,.772,steel)]:
  inner=[(x*.937,y-(.145 if abs(x)<2 else .019)) for x,y in reversed(shape)]
  # Points descend around the lower cut-out, then return up over the arch.
  section((shape+inner)[::-1],z0,z1,c)
 # Central closed rail carrying one identification plate and downward light.
 cube((0,3.116,.733),(2.879,.448,.124),black,.023)
 cube((0,3.117,.794),(2.736,.386,.023),coat,.011)
 cube((0,2.892,.695),(2.664,.065,.258),black,.012)
 cube((0,2.869,.764),(2.408,.024,.038),light,.004)
 for s in [-1,1]:
  cube((s*1.312,3.113,.810),(.021,.235,.011),warm,.003)
  cube((s*1.448,3.118,.780),(.10,.266,.033),steel,.012)
  for j in [-1,1]:cube((s*1.449,3.117+j*.085,.801),(.028,.028,.012),black,0)
  tube([(s*1.449,3.13,.683),(s*1.624,3.205,.467),(s*1.888,3.242,.119)],.021,black,0)

finish('cour-entry',entry,4.7,.85)
file=out/'cour-entry.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
raw=file.read_bytes();file.with_suffix('.glb.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));file.unlink()
print('COUR_BYTES',len(raw))
