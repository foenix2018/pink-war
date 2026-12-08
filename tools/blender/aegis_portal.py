"""One articulated sliding leaf style, shared across all doors. Blender metres."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import aegis_suites as shop
from aegis_suites import bpy,gzip,finish,mesh,cube,tube,steel,black,glass,light,out

def contour(w,h,c,y=0):
 return [(w,y+h-c),(w-c,y+h),(-w+c,y+h),(-w,y+h-c),(-w,y-h+c),(-w+c,y-h),(w-c,y-h),(w,y-h+c)]
def rail(m,sections):
 v=[(x,y,z) for w,h,c,z in sections for x,y in contour(w,h,c)]
 f=[]
 for r in range(len(sections)):
  nxt=(r+1)%len(sections)
  for i in range(8):f.append((r*8+i,r*8+(i+1)%8,nxt*8+(i+1)%8,nxt*8+i))
 obj=mesh(v,f,m)
 # Make the closed ring outward-facing irrespective of profile handedness.
 bm=shop.bmesh.new();bm.from_mesh(obj.data);shop.bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);bm.to_mesh(obj.data);bm.free()
 return obj
def frame(_w,_d):
 rail(steel,[(.496,1.259,.023,-.030),(.504,1.265,.024,-.023),(.504,1.265,.024,.021),
            (.484,1.248,.021,.042),(.453,1.198,.024,.029),(.444,1.192,.024,.017),
            (.444,1.192,.024,-.017),(.454,1.200,.023,-.029)])
 # Joint sleeves and screws are always within the rigid leaf envelope.
 for x in [-.469,.469]:
  for y in [-1.219,1.219]:
   for z in [-.036,.036]:
    cube((x,y,z),(.041,.045,.009),steel,.003)
 for s in [-1,1]:
  cube((s*.48,-.94,.035),(.021,.164,.012),steel,.003)
  cube((s*.48,.86,.036),(.024,.135,.010),steel,.003)
def seal(_w,_d):
 rail(black,[(.460,1.207,.024,-.023),(.464,1.208,.024,.022),(.458,1.202,.024,.027),
             (.444,1.190,.026,.028),(.442,1.186,.026,-.024)])
def pane(_w,_d):
 w,h,c=.452,1.195,.021
 v=[(x,y,z) for z in [-.017,.017] for x,y in contour(w,h,c)]
 f=[tuple(reversed(range(8))),tuple(range(8,16))]
 f.extend((i,(i+1)%8,(i+1)%8+8,i+8) for i in range(8))
 obj=mesh(v,f,glass)
 bm=shop.bmesh.new();bm.from_mesh(obj.data);shop.bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);bm.to_mesh(obj.data);bm.free()
def lamp(_w,_d):
 for s in [-1,1]:
  for y in [.531,.623,.715,.807]:
   for z in [-.044,.044]:cube((s*.466,y,z),(.008,.066,.007),light,.001)
def grip(_w,_d):
 rail(steel,[(.053,.125,.021,-.006),(.057,.120,.021,.005),(.045,.109,.019,.016),
            (.029,.087,.013,.018),(.027,.084,.013,-.009)])
def inlay(_w,_d):
 cube((0,0,.001),(.064,.184,.014),black,.006)
for key,fn in [('DoorPane',pane),('DoorFrame',frame),('DoorSeal',seal),('DoorLight',lamp),('DoorGrip',grip),('DoorGripInlay',inlay)]:
 finish(key,fn,1,1)
file=out/'portes.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
raw=file.read_bytes()
file.with_suffix('.glb.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));file.unlink()
print('PORTAL_BYTES',len(raw))
