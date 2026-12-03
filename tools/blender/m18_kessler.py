"""Original articulated portrait of Adrian Kessler, a fictional HELIX researcher. Blender -b -t 2 -P this_file."""
import bpy, math, sys
from pathlib import Path
from mathutils import Vector
from math import cos,sin,pi
out=Path(__file__).resolve().parents[2]/'dist/assets/m18-convergence'
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mat(name,c,r=.85,m=0):
 a=bpy.data.materials.new(name);a.diffuse_color=(*c,1);a.use_nodes=True
 n=a.node_tree.nodes.get('Principled BSDF');n.inputs['Base Color'].default_value=(*c,1)
 n.inputs['Roughness'].default_value=r;n.inputs['Metallic'].default_value=m
 return a
weave=mat('Tissu · arêtes',(.19,.178,.14))
boot=mat('Équipement · caoutchouc',(.035,.045,.050))
steel=mat('Équipement · boucles',(.36,.34,.28),.45,.63)
pale=mat('Détails · rétro-réfléchissant',(.58,.52,.33),.52)
hair=mat('Cheveux · brun',(.073,.047,.034))
def empty(name,parent=None,pos=(0,0,0)):
 o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);o.parent=parent;o.location=pos;return o
def mesh(name,verts,faces,parent,m,soft=True):
 data=bpy.data.meshes.new(name);data.from_pydata(verts,[],faces);data.update()
 o=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(o);o.parent=parent;o.data.materials.append(m)
 for p in data.polygons:p.use_smooth=soft and len(p.vertices)==4
 return o
def loft(parent,name,rings,m,n=10):
 verts=[]
 for z,w,d,x,y in rings:
  for i in range(n):
   a=2*pi*i/n;verts.append((x+w*cos(a),y+d*sin(a),z+.0035*cos(a*3+z*13)))
 faces=[tuple(reversed(range(n)))]+[(r*n+i,r*n+(i+1)%n,(r+1)*n+(i+1)%n,(r+1)*n+i) for r in range(len(rings)-1) for i in range(n)]
 faces.append(tuple((len(rings)-1)*n+i for i in range(n)))
 return mesh(name,verts,faces,parent,m)
def bead(parent,name,pos,scale,m,n=10):
 x,y,z=pos;w,d,h=scale
 return loft(parent,name,[(z+h*f,w*r,d*r,x,y) for f,r in [(-.98,.25),(-.66,.72),(0,1),(.67,.78),(.98,.26)]],m,n)
def band(parent,name,a,b,w,d,m):
 a,b=Vector(a),Vector(b);delta=b-a
 axis=delta.normalized();normal=Vector((0,-1,0));side=axis.cross(normal).normalized()
 corners=[tuple(p+q*side*w+t*normal*d) for p in [a,b] for q,t in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 return mesh(name,corners,[(1,0,3,2),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],parent,m,False)
def bind_cases(parent):
 reed=mat('Sac · tissu armé',(.16,.135,.093),.91)
 case=loft(parent,'Sac de soins rembourré',[(.02,.16,.07,0,.0),(.05,.18,.09,0,0),(.25,.16,.09,0,0),(.30,.135,.065,0,0)],reed,10)
 for sx in (-.11,.11):band(parent,'Sangle', (sx,-.091,.055),(sx,-.081,.254),.018,.006,boot)
 band(parent,'Bande claire',(0,-.093,.21),(0,-.094,.12),.053,.009,pale)
 band(parent,'Poignée',(0,-.017,.301),(0,-.018,.344),.046,.012,weave)
profiles=[('ADRIAN_KESSLER',(.34,.36,.33),(.075,.111,.125),(.47,.329,.257),1.81,'analyst')]
for name,jacket,pants,skin,h,role in profiles:
 C=mat(name+' · manteau PBR',jacket,.86);P=mat(name+' · pantalon PBR',pants,.89);S=mat(name+' · peau',skin,.76)
 root=empty(name);root.scale=(h/1.76,)*3
 pelvis=empty(name+'_Pelvis',root,(0,0,.89))
 loft(pelvis,'Jupe du manteau',[(-.10,.201,.112,0,.014),(-.047,.209,.118,0,.01),(.075,.195,.107,0,.012),(.15,.193,.103,0,0)],C,14)
 body=empty(name+'_Chest',pelvis,(0,0,.15))
 loft(body,'Manteau matelassé',[(0,.192,.105,0,0),(.11,.178,.108,0,0),(.25,.217,.117,0,0),(.39,.231,.107,0,.004),(.46,.196,.098,0,.017),(.493,.103,.071,0,.01)],C,14)
 loft(body,'Col isolant',[(.439,.114,.091,0,.004),(.47,.115,.084,0,.005),(.527,.094,.069,0,.005)],weave,12)
 for si in [-1,1]:
  band(body,'Glissière centrale',(.006*si,-.120,.065),(.006*si,-.107,.436),.0055,.0031,weave)
  z=.18+(.075 if si>0 else 0)
  band(body,'Poche biais',(si*.10,-.103,z),(si*.163,-.087,z+.042),.012,.003,weave)
  band(body,'Sangle avant',(si*.151,-.086,.075),(si*.136,-.093,.432),.011,.006,boot)
 bead(body,'Sac dorsal textile',(0,.124,.240),(.148,.097,.223),weave,10)
 for j in range(2):band(body,'Boucle',(0,-.119,.32-j*.20),(.025,-.119,.32-j*.20),.0055,.006,steel)
 head=empty(name+'_Head',body,(0,-.005,.517))
 loft(head,'Visage',[(0,.046,.048,0,.003),(.031,.075,.069,0,-.008),(.077,.090,.079,0,-.010),(.13,.094,.078,0,.0),(.181,.087,.070,0,.013),(.216,.070,.057,0,.019),(.236,.027,.039,0,.023)],S,14)
 bead(head,'Nez',(0,-.081,.106),(.020,.024,.035),S,8)
 for si in [-1,1]:
  bead(head,'Oreille',(si*.091,-.001,.101),(.014,.019,.027),S,8)
  bead(head,'Œil',(si*.040,-.080,.132),(.014,.007,.0065),boot,8)
  band(head,'Sourcil',(si*.034,-.077,.148),(si*.055,-.074,.146),.0042,.0027,hair)
 band(head,'Lèvres',(-.024,-.075,.064),(.025,-.075,.064),.004,.003,hair)
 if role=='hood':
  loft(head,'Capuche imperméable',[(.026,.100,.074,0,.028),(.115,.108,.085,0,.033),(.210,.097,.071,0,.026),(.25,.052,.044,0,.019)],C,14)
 elif role=='cap':
  loft(head,'Bonnet torsadé',[(.172,.095,.075,0,.014),(.188,.099,.077,0,.014),(.231,.085,.067,0,.017),(.265,.043,.045,0,.018)],P,14)
 else:
  loft(head,'Coiffure courte',[(.159,.088,.072,0,.023),(.183,.092,.075,0,.022),(.23,.079,.063,0,.020),(.25,.03,.046,0,.021)],hair,14)
  band(body,'Marquage brassard de secours',(-.193,-.065,.36),(-.171,-.082,.35),.017,.009,pale)
 for i,si in enumerate([-1,1]):
  tag='L' if si<0 else 'R'
  arm=empty(name+'_Upper'+tag,body,(si*.213,.009,.397))
  loft(arm,'Manche épaule',[(-.267,.067,.062,si*.052,-.007),(-.176,.071,.067,si*.046,0),(-.081,.086,.079,si*.038,0),(.055,.078,.073,si*.011,.003)],C,10)
  elbow=empty(name+'_Elbow'+tag,arm,(si*.051,-.002,-.269))
  loft(elbow,'Manche avant-bras',[(-.218,.044,.043,0,.0),(-.165,.052,.050,0,.0),(-.051,.065,.060,0,.0),(.022,.065,.059,0,.0)],C,10)
  loft(elbow,'Poignet de tissu',[(-.231,.043,.04,0,0),(-.194,.047,.043,0,0)],weave,8)
  bead(elbow,'Main',(.001,-.004,-.256),(.047,.031,.061),S,10)
  bead(elbow,'Pouce',(-si*.026,-.026,-.242),(.026,.015,.029),S,8)
  if role=='medic' and si>0:bind_cases(empty('Poignée saisie',elbow,(.003,-.03,-.52)))
  leg=empty(name+'_Thigh'+tag,pelvis,(si*.105,0,-.015))
  loft(leg,'Pantalon toile',[(-.403,.077,.077,0,0),(-.31,.081,.082,0,.004),(-.18,.096,.096,0,.006),(-.02,.106,.102,0,.0),(.047,.103,.097,0,0)],P,10)
  knee=empty(name+'_Knee'+tag,leg,(0,-.006,-.40))
  loft(knee,'Bas de toile',[(-.421,.061,.061,0,.023),(-.287,.073,.069,0,.02),(-.142,.081,.087,0,.017),(-.03,.076,.073,0,.005)],P,10)
  foot=empty(name+'_Foot'+tag,knee,(0,.012,-.394))
  loft(foot,'Chaussure à semelle crantée',[(-.077,.081,.131,0,-.057),(-.042,.082,.132,0,-.057),(-.018,.073,.126,0,-.052),(.040,.068,.093,0,-.027),(.088,.063,.071,0,0)],boot,12)
  for n in range(3):band(foot,'Laçage',(-.037,-.078+n*.017,.036+n*.01),(.038,-.078+n*.017,.041+n*.01),.0035,.0029,weave)
 if role=='analyst':
  # Slim research coat, quadrangular glasses, grey hair at the temples and
  # an asymmetrical badge with a recessed fastener.
  grey=mat('Cheveux · gris fumé',(.274,.268,.252),.81)
  lens=mat('Lunettes · reflets verts',(.059,.096,.086),.30,.65)
  whiteid=mat('HELIX · badge passif',(.48,.65,.58),.50,.28)
  lip=mat('Visage · ton doux',(.317,.194,.146),.83)
  loft(head,'Cheveux grisonnants',[(.167,.091,.070,0,.022),(.185,.095,.075,0,.023),(.224,.083,.059,0,.023),(.249,.037,.040,-.007,.014)],grey,16)
  for si in [-1,1]:
   bead(head,'Tempe argentée',(si*.081,.027,.161),(.016,.043,.028),grey,10)
   f=si*.041
   for z in [.117,.151]:
    band(head,'Monture',(f-.029,-.094,z),(f+.029,-.094,z),.0032,.0042,lens)
   for x in [f-.030,f+.030]:
    band(head,'Monture',(x,-.093,.118),(x,-.093,.150),.0034,.0042,lens)
   band(head,'Branche',(f+si*.029,-.092,.147),(si*.093,-.012,.133),.0025,.0039,lens)
   band(head,'Ride',(f-.014,-.074,.167),(f+.007,-.072,.167),.0014,.0020,lip)
  band(head,'Pont',(-.012,-.094,.139),(.012,-.094,.139),.0028,.0032,lens)
  for si in [-1,1]:
   band(body,'Revers de laboratoire',(si*.047,-.099,.451),(si*.091,-.118,.246),.026,.007,whiteid)
   for d in [.105,.165,.225]:
    bead(body,'Pression textile',(.012,-.116,d),(.012,.006,.010),steel,8)
  band(body,'Porte-badge',(-.139,-.110,.267),(-.139,-.112,.348),.027,.007,boot)
  band(body,'Plaque HELIX',(-.162,-.120,.324),(-.120,-.120,.324),.018,.004,whiteid)
  for y in [.307,.296]:band(body,'Micro-inscription HELIX',(-.154,-.125,y),(-.128,-.125,y),.0026,.0019,steel)
# One vertex-colored mesh per moving pivot. Tailor materials remain legible
# without 100 small draws or an atlas fetched over the network.
shared=mat('HELIX · textile et peau',(.96,.96,.96),.78)
node=shared.node_tree.nodes.new('ShaderNodeVertexColor');node.layer_name='Veste et peau'
shared.node_tree.links.new(node.outputs['Color'],shared.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
for pv in [o for o in bpy.context.scene.objects if o.type=='EMPTY']:
 old=[o for o in pv.children if o.type=='MESH']
 if len(old)<1: continue
 verts=[];faces=[];normals=[];cols=[]
 for o in old:
  offset=len(verts);c=tuple(o.data.materials[0].diffuse_color)
  verts.extend(tuple(o.matrix_basis@v.co) for v in o.data.vertices)
  cols.extend([c]*len(o.data.vertices))
  faces.extend(tuple(offset+j for j in f.vertices) for f in o.data.polygons)
  normals.extend(f.use_smooth for f in o.data.polygons)
 combined=mesh(pv.name+' · volume',verts,faces,pv,shared)
 colors=combined.data.color_attributes.new(name='Veste et peau',type='BYTE_COLOR',domain='POINT')
 combined.data.color_attributes.active_color=colors
 colors.data.foreach_set('color',[v for c in cols for v in c])
 for poly,soft in zip(combined.data.polygons,normals):poly.use_smooth=soft
 for o in old:bpy.data.objects.remove(o,do_unlink=True)
out.mkdir(parents=True,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(out/'adrian-kessler.glb'),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
