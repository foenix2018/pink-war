"""Trois bancs de recherche AEGIS. À inclure dans build.py avant la rotation du bâtiment.
Unités : m. Tous les éléments sont liés à la collection 'lab', dans le volume des établis.
Les pièces présentées sont des études de carénage sans dispositif fonctionnel.
"""
C=lab
def _rdworkstations():
 import math
 from math import sin,cos,pi
 # Ring contours in clockwise XZ viewed from above; winding follows build.py::lathe.
 def loft(n,rings,m):
  nn=len(rings[0]); vs=[v for r in rings for v in r]
  faces=[tuple(range(nn)),tuple(reversed(range(len(vs)-nn,len(vs))))]
  faces.extend((k*nn+j,(k+1)*nn+j,(k+1)*nn+(j+1)%nn,k*nn+(j+1)%nn) for k in range(len(rings)-1) for j in range(nn))
  return obj(n,vs,faces,m)
 def shell(n,x,z,levels,m,nn):
  return loft(n,[[(x+rx*cos(j*2*pi/nn),z+shift+rz*sin(j*2*pi/nn),h) for j in range(nn)] for h,rx,rz,shift in levels],m)
 def bent(n,pts,r,m,nn=5): return line(n,pts,r,m,nn)
 def station(x,label,ink):
  z=35.6
  # Folded metal bench, free knee space in middle, one shallow drawer bank.
  for sign in (-1,1):
   sx=x+sign*.94
   box('Établi | semelle antidérapante',sx,z,.055,.25,.72,.10,dark,.06)
   box('Établi | longeron d’appui',sx,z,.125,.17,.65,.08,edge,.035)
   for dz in (-.22,.22):
    bent('Établi | montant incliné',[(sx,z+dz,.14),(sx-sign*.12,z+dz,.42),(sx-sign*.10,z+dz,.92)],.047,edge,4)
  box('Établi | traverse de liaison',x,z+.27,.37,1.79,.075,.09,metal)
  box('Établi | plateau à lèvre',x,z,.945,2.18,.83,.095,edge,.085)
  box('Établi | tapis conducteur',x,z,.999,1.95,.685,.018,dark,.065)
  box('Établi | cassette outils',x+.60,z,.737,.57,.60,.29,metal,.05)
  for yy in (.68,.79):
   box('Établi | façade de tiroir',x+.60,z-.308,yy,.52,.025,.089,armorplate,.015)
   bent('Établi | poignée',[(x+.53,z-.328,yy),(x+.54,z-.349,yy+.018),(x+.68,z-.349,yy+.018),(x+.69,z-.328,yy)],.009,edge)
  for i in (-1,1): bent('Établi | arceau lampe',[(x+i*.93,z+.26,1.0),(x+i*.93,z+.31,1.74),(x+i*.86,z+.29,1.91)],.024,metal,6)
  box('Établi | traverse signalée',x,z+.28,1.86,1.79,.078,.18,metal,.035)
  text('Établi | désignation',label,x,z+.227,1.86,.114,paper).data.resolution_u=1
  box('Établi | diffuseur continu',x,z+.245,1.757,1.69,.06,.03,lamp)
  box('Établi | témoin d’activité',x-.85,z+.225,1.86,.026,.008,.072,ink)
  # A few properly seated inspection tools, in a tray on the left.
  box('Établi | réceptacle ajusté',x-.75,z-.015,1.022,.33,.41,.035,armorplate,.038)
  for i in range(2):
   xx=x-.83+i*.10
   bent('Outil | manche moulé',[(xx,z-.14,1.059),(xx,z-.067,1.059),(xx+.018,z+.015,1.059)],.022,dark,7)
   bent('Outil | tige acier',[(xx+.018,z+.015,1.059),(xx+.035,z+.13,1.059)],.008,edge,6)
 # Official stage VI geometry from GHJU native game capture, locally archived.
 # Capture is rest mesh with material groups, meters in native Three axes.
 import json,gzip
 source=json.loads(gzip.decompress((dest/'official_gear_capture.json.gz').read_bytes()))
 def extract_part(n,rec,sel,shift,mp,budget):
  # Preserve original game triangles; split paired glove batches by their side,
  # rotate as static showcase parts, then simplify only Blender geometry for mobile.
  points=[tuple(rec['p'][i:i+3]) for i in range(0,len(rec['p']),3)]
  mapping={};vs=[];faces=[]
  for j in range(0,len(rec['i']),3):
   tri=rec['i'][j:j+3]
   if not all(sel(points[k]) for k in tri):continue
   f=[]
   for k in tri:
    if k not in mapping:
     mapping[k]=len(vs);vs.append(shift(*points[k]))
    f.append(mapping[k])
   faces.append(tuple(reversed(f)))
  if not faces:return
  o=obj(n,vs,faces,mp)
  for face in o.data.polygons:face.use_smooth=True
  if len(faces)>budget:
   bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
   mod=o.modifiers.new('LOD exposition mobile','DECIMATE');mod.ratio=budget/len(faces);bpy.ops.object.modifier_apply(modifier=mod.name)
 station(-5.3,'GANTS',cyan)
 for side in (-1,1):
  xx=-5.3+side*.22
  for r in source:
   k=r['batch']
   if k<27:continue
   m={27:edge,28:metal,29:armorplate,30:metal,31:dark,32:pink,33:edge,34:metal,35:armorplate,36:edge,37:dark,38:edge}[k]
   extract_part('Gants officiels T6 | lot %s côté %s'%(k,side),r,
    lambda p:side*p[0]>.2,
    lambda x,y,z:(xx+x-side*.27,35.63+y-.87,1.115+z),m,60 if k not in (29,31,34,35,37) else 120)
 station(0,'CASQUE',pink)
 x=0;z=35.61
 drum('Casque | pied de contrôle',x,z,1.038,.16,.058,edge,16)
 drum('Casque | col appui',x,z,1.12,.085,.12,dark,12)
 for r in source:
  k=r['batch']
  if k>15:continue
  m={10:glass,11:dark,12:pink,13:pink,14:armorplate,15:edge}[k]
  extract_part('Casque officiel T6 GHJU | lot %s'%k,r,lambda p:True,lambda x,y,z:(x,35.61+z,1.17+y-1.455),m,320)
 station(3.55,'JETPACK',cyan)
 # Twin capped pods secured in a static maintenance jig. No flight/engine implementation.
 x=3.55;z=35.63
 box('Dorsal | berceau',x,z,1.041,.72,.42,.065,metal,.075)
 for sg in (-1,1):
  bent('Dorsal | sabot courbe',[(x+sg*.31,z+.12,1.06),(x+sg*.30,z+.17,1.30),(x+sg*.24,z+.15,1.44)],.025,edge,6)
 box('Dorsal | coque centrale',x,z,1.315,.31,.14,.42,metal,.065)
 for yy in [1.19,1.27,1.35,1.43]:box('Dorsal | plaque de liaison',x,z-.085,yy,.25,.035,.038,armorplate,.012)
 for sg in (-1,1):
  xx=x+sg*.187
  shell('Dorsal | nacelle profilée',xx,z,[(1.105,.073,.064,0),(1.146,.100,.093,0),(1.209,.108,.099,.009),(1.401,.092,.084,.023),(1.484,.075,.074,.022),(1.502,.039,.037,.020)],armorplate,14)
  for yy,rr in [(1.135,.098),(1.206,.110),(1.385,.097)]:drum('Dorsal | ceinture',xx,z+.010,yy,rr,.018,dark,16,rr*.88)
  box('Dorsal | indicateur de banc',xx,z-.086,1.28,.026,.012,.075,cyan,.004)
 # Bench for visual inspection of a static model of the actual NOX-1 asset.
 station(7.35,'ANALYSE ROBOT',cyan)
 x=7.35;z=35.6
 box('Analyse | berceau isolé',x,z,1.027,.69,.52,.045,metal,.065)
 for sg in (-1,1):
  bent('Analyse | bras de maintien',[(x+sg*.25,z+.15,1.065),(x+sg*.23,z+.18,1.20),(x+sg*.16,z+.13,1.25)],.022,edge,6)
 # NOX is a CARG1 mesh with an official runtime black/green variant.
 # Display its recognizable *head assembly*, not a crushed whole-body silhouette.
 # The original GLB is imported in REST; existing head triangles are isolated by
 # their physical height (head and visor z>=.7286). This is a static exhibit.
 from mathutils import Matrix,Vector
 import bmesh
 original=set(bpy.data.objects)
 bpy.ops.import_scene.gltf(filepath=str(root/'dist/assets/nox/nox-1.glb'))
 imported=list(set(bpy.data.objects)-original)
 for ob in imported:
  if ob.type=='ARMATURE':
   ob.animation_data_clear();ob.data.pose_position='REST'
 bpy.context.view_layer.update()
 src=next(o for o in imported if o.type=='MESH' and o.name.startswith('CAR-G1_Corps'))
 ng=mt('NOX | néon vert',(.018,.64,.105),.22,.35,1.8)
 nb=mt('NOX | composite noir',(.032,.039,.043),.55,.29)
 nv=mt('NOX | visière éteinte',(.009,.014,.017),.12,.21)
 # Preserve original visor-facing proportions; turn 180° so the face is
 # visible from the lab access aisle. Scale matches the head cradle.
 source=src.data; cutoff=.729; top=.951
 print('NOX_SRC',src.name,[(min(v.co[k] for v in source.vertices),max(v.co[k] for v in source.vertices))for k in range(3)],len(source.polygons),flush=True)
 maps=[nb,nb,nb,dark,metal,nv,ng,ng,ng]
 budgets={0:160,1:54,2:54,3:135,4:130,5:92,6:100,7:64,8:56}
 baked=[]
 for i,mp in enumerate(maps):
  vs=[];fs=[];mpidx={}
  for f in source.polygons:
   if f.material_index!=i:continue
   pts=[source.vertices[j].co for j in f.vertices]
   if not all(cutoff<=v.z<=top for v in pts):continue
   face=[]
   for j in f.vertices:
    if j not in mpidx:
     v=source.vertices[j].co;mpidx[j]=len(vs)
     face_xyz=(x-v.x*1.35,z+v.y*1.35,1.063+(v.z-cutoff)*1.35)
     vs.append(face_xyz)
    face.append(mpidx[j])
   fs.append(tuple(reversed(face)))
  if not fs:continue
  ob=obj('NOX-1 | tête officielle statique / '+source.materials[i].name,vs,fs,mp)
  bm=bmesh.new();bm.from_mesh(ob.data);bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.0003);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(ob.data);bm.free()
  n=sum(len(f.vertices)-2 for f in ob.data.polygons)
  if n>budgets[i]:
   bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob
   dec=ob.modifiers.new('LOD fixe tête','DECIMATE');dec.ratio=budgets[i]/n;bpy.ops.object.modifier_apply(modifier=dec.name)
  for f in ob.data.polygons:f.use_smooth=True
  baked.append(ob)
 # The game overlays angled green digital eyes; use the same expression as
 # detached surface in front of actual black visor, centered on head axis.
 for sg in (-1,1):
  xx=x+sg*.067
  obj('NOX-1 | regard vert',[(xx-.040,z-.207,1.221+sg*.01),(xx+.040,z-.207,1.221-sg*.01),(xx+.034,z-.207,1.185-sg*.01),(xx-.034,z-.207,1.185+sg*.01)],[(0,1,2,3)],ng)
 bent('NOX-1 | bouche lumineuse',[(x-.030,z-.209,1.162),(x,z-.210,1.157),(x+.030,z-.209,1.162)],.004,ng,4)
 for sg in (-1,1):
  xx=x+sg*.118
  drum('NOX-1 | pied antenne',xx,z-.021,1.35,.028,.022,metal,8)
  bent('NOX-1 | antenne courte',[(xx,z-.021,1.36),(xx+sg*.027,z-.035,1.45)],.009,nb,6)
  drum('NOX-1 | voyant antenne',xx+sg*.027,z-.035,1.454,.011,.015,ng,6)
 for o in imported:bpy.data.objects.remove(o,do_unlink=True)
 coords=[v.co.copy() for o in baked for v in o.data.vertices]
 print('NOX_HEAD_BOUNDS',[(round(min(v[k] for v in coords),3),round(max(v[k] for v in coords),3))for k in range(3)],'tris',sum(len(f.vertices)-2 for o in baked for f in o.data.polygons),flush=True)
_rdworkstations()
