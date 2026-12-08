"""One metric Blender stair for the two identical AEGIS circulation flights."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from aegis_suites import bpy,gzip,finish,cube,tube,mesh,material,steel,black,out

traction=material('Traction','393f43',.92,.08)
warm=material('SafetyPaint','ae7930',.79,.02)
fastener=material('Fastener','727b80',.55,.65)

N,H,L,W=27,4.6,12.2,3.65
run=L/N
rise=H/N

def prism(x0,x1,outline,m):
 # Outline is listed in the y,z plane; its signed area fixes the outward normals.
 pts=list(outline)
 if sum(y*pts[(i+1)%len(pts)][1]-z*pts[(i+1)%len(pts)][0] for i,(y,z) in enumerate(pts))<0:pts.reverse()
 n=len(pts)
 vertices=[(x,y,z) for x in [x0,x1] for y,z in pts]
 faces=[list(reversed(range(n))),list(range(n,n*2))]
 faces += [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 return mesh(vertices,faces,m)

def stairs(w,d):
 # Unobstructed run, with each tread top exactly on Navigation.stairY.
 # Surface is a continuous folded sheet. Split the traction band away from
 # the steel top along shared edges: no nearly coplanar stacked tread faces.
 profile=[(0,0)]
 kinds=[]
 for i in range(N):
  top=-i*rise
  za=i*run;zb=(i+1)*run
  profile.extend([(top,zb-.068),(top,zb-.015),(top-.015,zb),(top-rise,zb)])
  kinds.extend([steel,traction,steel,steel])
  if i%4==0 or i in [N-1]:
   for sx in [-1,1]:
    cube((sx*(w/2-.224),top+.003,zb-.043),(.21,.006,.035),warm,0)
 profile.extend([(-H-.348,d),(-.348,0)])
 kinds.extend([black,black,black])
 # Closed ends and underside are separate from the walking skin.
 ordered=profile
 n=len(ordered)
 mesh([(-w/2,y,z) for y,z in ordered]+[(w/2,y,z) for y,z in ordered],
      [tuple(reversed(range(n))),tuple(range(n,n*2))],black)
 for mat in [steel,traction,black]:
  verts=[];faces=[]
  for i,typ in enumerate(kinds):
   if typ!=mat:continue
   y,z=profile[i]; yn,zn=profile[(i+1)%len(profile)]
   k=len(verts);verts.extend([(-w/2,y,z),(w/2,y,z),(w/2,yn,zn),(-w/2,yn,zn)])
   faces.append((k,k+3,k+2,k+1))
  mesh(verts,faces,mat)
 for s in [-1,1]:
  xx=s*(w/2-.116)
  prism(xx-.088,xx+.088,[(-.405,0),(-.172,0),(-H-.172,d),(-H-.405,d)],black)
  for off in [-.405,-.186]:
   prism(xx-.126,xx+.126,[(off-.029,0),(off,0),(-H+off,d),(-H+off-.029,d)],steel)
  x=s*w/2
  for i in range(0,N+1,3):
   z=min(d-.047,max(.047,i*run))
   plate=-min(i,N-1)*rise
   crown=1.10-H*z/d
   cube((x,plate+.031,z),(.16,.062,.092),black,.007)
   cube((x,plate+.093,z),(.062,.12,.064),steel,.008)
   cube((x,(plate+.120+crown)/2,z),(.052,crown-plate-.120,.058),fastener,.010)
   for xx in [x-.050,x+.050]:
    cube((xx,plate+.066,z),(.020,.012,.020),fastener,0)
   # Bracket under the grip; no stock sticking into the walking corridor.
   prism(x-.018,x+.018,[(crown-.176,z-.044),(crown-.075,z-.044),(crown-.075,z+.043)],steel)
  start=.050;end=d-.050
  high=lambda z:1.10-H*z/d
  tube([(x,high(start)-.069,start),(x,high(start),start+.047),(x,high(end-.047),end-.047),(x,high(end)-.069,end)],.034,steel,1)
  tube([(x,high(start)-.614,start),(x,high(end)-.614,end)],.020,fastener,0)
  tube([(x,high(start)-.812,start),(x,high(end)-.812,end)],.018,fastener,0)

finish('aegis-main-stair',stairs,W,L)
file=out/'stairs.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
raw=file.read_bytes()
file.with_suffix('.glb.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));file.unlink()
print('STAIR_BYTES',len(raw))
