"""Octagonal courtyard tree planter and clipped irrigation, local metre scale."""
import sys
from pathlib import Path
from math import cos,sin,pi
sys.path.insert(0,str(Path(__file__).resolve().parent))
from aegis_suites import bpy,gzip,finish,cube,tube,mesh,lathe,steel,black,material,out
stone=material('StoneArmor','596061',.83,.08)
zinc=material('Zinc','85908f',.42,.51)
rust=material('AgedCopper','8f6446',.63,.40)
rubber=material('GardenHose','303f36',.89,.02)
ochre=material('Marking','b88f60',.62,.08)

def ring(rows,m):
 n=8
 vs=[(r*cos((i+.5)*pi/4),y,r*sin((i+.5)*pi/4)) for r,y in rows for i in range(n)]
 fs=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(rows)-1) for i in range(n)]
 return mesh(vs,[f[::-1] for f in fs],m)

def planter(w,d):
 # Separate foot, wall and folded stainless coping, exactly against the old soil ring.
 ring([(2.355,.004),(2.390,.026),(2.395,.094),(2.365,.116)],black)
 ring([(2.365,.089),(2.420,.114),(2.510,.413),(2.555,.476)],stone)
 ring([(2.546,.468),(2.568,.498),(2.565,.529),(2.530,.558),(2.491,.561),(2.462,.548),(2.452,.522)],zinc)
 # Four recessed service plates and obvious anchorage at the outer edge.
 for i in range(8):
  a=i*pi/4;x,z=cos(a),sin(a);tx,tz=-z,x
  def p(r,y,t=0):return (x*r+tx*t,y,z*r+tz*t)
  tube([p(2.215,.134,-.78),p(2.258,.254,-.77),p(2.321,.449,-.76)],.011,black,0)
  for s in [-1,1]:
   tube([p(2.374,.387,s*.340),p(2.395,.452,s*.340)],.012,steel,0)
  if i%2==0:
   v=[p(2.389,.376,-.255),p(2.389,.376,.255),p(2.369,.306,.255),p(2.369,.306,-.255)]
   mesh(v,[(0,1,2,3)],black)
   tube([p(2.394,.371,-.147),p(2.394,.371,.146)],.012,rust,0)
 # Manifold stands on two broad brackets and terminates visibly in the dark hose.
 cube((-1.712,.576,-1.26),(.380,.055,.207),zinc,.014)
 cube((-1.710,.669,-1.241),(.261,.170,.144),rust,.026)
 cube((-1.710,.741,-1.152),(.179,.069,.046),black,.013)
 cube((-1.714,.742,-1.125),(.116,.031,.009),ochre,0)
 tube([(-1.718,.680,-1.235),(-1.718,.852,-1.235),(-1.685,.911,-1.201)],.036,steel)
 tube([(-1.821,.858,-1.229),(-1.621,.858,-1.229)],.027,rust,0)
 branch1=[(-1.81,.664,-1.26),(-1.961,.623,-1.056),(-2.082,.625,-.815),(-2.189,.636,-.229),(-2.176,.663,.235),(-2.032,.664,.774),(-1.846,.646,1.135),(-1.634,.624,1.326)]
 branch2=[(-1.594,.663,-1.251),(-1.438,.62,-1.659),(-.806,.618,-1.987),(-.270,.620,-2.116),(.293,.626,-2.116),(.933,.635,-1.998),(1.386,.634,-1.636),(1.669,.638,-1.359),(1.965,.632,-1.064),(2.053,.613,-.781)]
 for branch in [branch1,branch2]:
  tube(branch,.026,rubber,0)
  for i,(x,y,z) in enumerate(branch[1::2]):
   cube((x,.567,z),(.105,.029,.125),black,.007)
   tube([(x-.047,.576,z),(x-.034,y+.027,z),(x+.034,y+.027,z),(x+.047,.576,z)],.013,steel,0)
  x,y,z=branch[-1]
  tube([(x,.561,z),(x,y,z),(x*.948,y+.041,z*.948)],.020,rust,0)
  lathe([(0,.026,.026),(.029,.033,.033),(.044,.018,.018)],zinc,(x*.948,y+.022,z*.948),8)

finish('cour-planter',planter,5.25,5.25)
file=out/'cour-planter.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
raw=file.read_bytes();file.with_suffix('.glb.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));file.unlink()
print('PLANTER_BYTES',len(raw))
