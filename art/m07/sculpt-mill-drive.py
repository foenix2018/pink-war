"""Static mill drive laid out in game metres. The attached old wheel is not replaced."""
import math,sys,random,bpy
from pathlib import Path
src=Path(__file__).with_name('build_m07_blender.py')
# Reuse the pack's coordinate conversion and hand-built material helpers,
# without running its four unrelated asset exports.
sys.argv.extend(['--',str(Path(__file__).resolve().parents[2]/'dist/assets/m07-moulin')])
exec(compile(src.read_text().split("for n,f in [('moulin-roue'",1)[0],str(src),'exec'))
rng=random.Random(9843)
stone=mat('Grès meulier',(.36,.337,.287),.93)
chalk=mat('Socle de pierre à chaux',(.27,.257,.218),.94)
plate=mat('Fonte ternie des paliers',(.15,.16,.154),.64,.58)
patina=mat('Fer brun piqué',(.21,.125,.082),.78,.41)
# The outer asset's axle ends at x=.21 relative to this origin.
tube((.045,0,0),(2.14,0,0),.132,iron,14)
for x in [.69,1.92]:
 tube((x-.125,0,0),(x+.125,0,0),.233,plate,18)
 tube((x-.16,0,0),(x-.118,0,0),.181,zinc,20)
 tube((x+.116,0,0),(x+.159,0,0),.181,patina,20)
 # Purlins on masonry shoes; forks rise into both bearing housings.
 cube((x,-1.57,0),(.68,.21,1.38),chalk,.035)
 cube((x,-.27,0),(.47,.22,.79),wood[1],.023)
 for z in [-.285,.285]:
  cube((x,-.94,z),(.23,1.22,.21),wood[0],.024)
  bar((x-.32,-1.43,z), (x+.13,-.39,z),.125,.14,wood[2],.013)
  cube((x,-.37,z),(.43,.063,.17),plate,.009)
  cap(x,-.307,z,.056,.067,patina,6)
# Large pit wheel with real curved rim sectors, narrow independent teeth and pegs.
cx=1.48
for i in range(13):
 a=math.tau*i/13
 sector(cx,.194,.643,.897,a-.226,a+.226,wood[i%4])
 sector(cx-.132,.055,.792,.897,a-.244,a+.244,iron)
for i in range(37):
 a=math.tau*i/37
 # Lost/broken teeth at irregular locations; useful history, not clutter.
 e=.092 if i in (3,17,28) else .19
 sector(cx+.125,e,.801,.945+(rng.random()-.5)*.021,a-.050,a+.050,wood[(i+2)%4])
 if i%4==0:
  y=.738*math.cos(a);z=.738*math.sin(a);tube((cx-.132,y,z),(cx+.104,y,z),.027,patina,8)
for i in range(6):
 a=math.tau*i/6;cy=math.cos(a);sz=math.sin(a)
 bar((cx,.16*cy,.16*sz),(cx,.73*cy,.73*sz),.126,.169,wood[i%4],.015)
tube((cx-.126,0,0),(cx+.139,0,0),.332,wood[2],18)
for x in [cx-.158,cx+.144]:tube((x-.026,0,0),(x+.026,0,0),.256,plate,18)
# Lantern pinion on a perpendicular vertical shaft; its staves meet the
# lower teeth of the great wheel. The granite bed stones are carried above it.
px=2.24
cap(px,-.814,0,.382,.105,plate,22);cap(px,-1.083,0,.371,.097,wood[1],22)
tube((px,-1.337,0),(px,.070,0),.105,iron,14)
for i in range(12):
 a=math.tau*i/12;x=px+.315*math.cos(a);z=.315*math.sin(a)
 tube((x,-1.038,z),(x,-.846,z),.048,wood[(i+1)%4],8)
for s in [-1,1]:
 for z in [-.61,.61]:
  cube((px+s*.53,-1.56,z),(.33,.21,.37),chalk,.044)
  cube((px+s*.53,-.985,z),(.184,1.12,.195),wood[1],.023)
for z in [-.61,.61]:
 cube((px,-.465,z),(1.54,.20,.18),wood[0],.025)
 bar((px-.47,-1.44,z),(px+.49,-.54,z),.124,.126,wood[2],.015)
cap(px,-.34,0,.638,.155,stone,36)
cap(px,-.181,0,.622,.143,stone,36,.595)
cap(px,-.096,0,.15,.035,plate,18)
# Faint sector tooling on the stone and separate iron hoop.
for i in range(8):
 t=math.tau*i/8
 bar((px+.207*math.cos(t),-.102,.207*math.sin(t)),(px+.559*math.cos(t+.18),-.102,.559*math.sin(t+.18)),.018,.007,chalk,.003)
cap(px,-.393,0,.629,.039,patina,34)
# Group geometry by material for affordable instancing/export.
for m in [*wood,iron,rust,zinc,stone,chalk,plate,patina]:
 bpy.ops.object.select_all(action='DESELECT')
 objs=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.data.materials and o.data.materials[0]==m]
 if not objs:continue
 for o in objs:o.select_set(True)
 bpy.context.view_layer.objects.active=objs[0]
 if len(objs)>1:bpy.ops.object.join()
 bpy.context.object.name='Transmission · '+m.name
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=str(out/'transmission-ancienne.glb'),export_format='GLB',use_selection=True)
