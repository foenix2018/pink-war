"""Refuge apartment salon: original Blender upholstery and joinery."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from aegis_suites import bpy,gzip,finish,cube,tube,upholstered,wood,edge,black,steel,cloth,soft,white,bind,out

def sofa(w,d):
 # Facing +Z; back is deliberately low so it stays below the wall television.
 for x in [-1.04,1.04]:
  for z in [-.28,.28]:
   cube((x,.081,z),(.125,.124,.119),black,.022)
   cube((x,.146,z),(.148,.036,.140),steel,.008)
 cube((0,.199,0),(w-.034,.143,d-.080),edge,.026)
 cube((0,.254,.344),(w-.066,.085,.097),wood,.017)
 for j in [-1,0,1]:
  x=j*.734
  upholstered((x,.326,.122),.721,.51,.159,soft,.009)
  upholstered((x,.540,-.265),.720,.257,.377,soft,.013)
  tube([(x-.326,.341,.367),(x-.235,.348,.374),(x,.351,.378),(x+.232,.348,.374),(x+.326,.342,.368)],.0045,bind,0)
  tube([(x-.298,.679,-.213),(x-.216,.703,-.192),(x,.713,-.187),(x+.214,.703,-.192),(x+.298,.678,-.213)],.004,bind,0)
 for s in [-1,1]:
  cube((s*1.168,.334,-.029),(.170,.294,.746),edge,.028)
  upholstered((s*1.166,.484,-.019),.182,.736,.103,soft,.008)
  pillow=upholstered((s*.899,.476,-.014),.336,.229,.191,cloth,.010)
  tube([(s*.768,.566,.048),(s*.840,.587,.060),(s*.914,.588,.063),(s*.993,.560,.039)],.0042,white,0)
def table(w,d):
 for x in [-.289,.289]:
  for z in [-.507,.507]:
   tube([(x*.92,.038,z*.96),(x,.169,z),(x*.95,.390,z*.95)],.029,steel,1)
   cube((x*.92,.028,z*.96),(.063,.023,.058),black,.008)
 for z in [-.459,.459]:
  tube([(-.284,.154,z),(.284,.154,z)],.019,black,0)
 cube((0,.205,-.015),(w-.142,.045,d-.189),edge,.017)
 cube((0,.394,0),(w-.012,.079,d-.028),wood,.027)
 cube((0,.438,0),(w-.023,.024,d-.040),wood,.014)
 for x in [-1,1]:
  tube([(x*.365,.443,-.552),(x*.367,.447,-.477),(x*.367,.447,.477),(x*.365,.443,.552)],.0052,steel,0)
for name,fn,w,d in [('salon-sofa',sofa,2.52,.85),('salon-table',table,.81,1.394)]:
 finish(name,fn,w,d)
file=out/'salon.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
raw=file.read_bytes()
file.with_suffix('.glb.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));file.unlink()
print('SALON_BYTES',len(raw))
