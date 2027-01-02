"""Pink Wars, dormant réversible de refuge. Run: blender -b -P <script> -- <output-root>
All source geometry is authored here in Blender as watertight ruled profiles.
Coordinates below are Three.js (X along horizontal opening, Y up, Z door normal).
Source .blend uses Blender's native right-handed Z-up coordinates. No external assets.
"""
from pathlib import Path
import sys,struct,base64,json,bpy,bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree
ROOT=Path(sys.argv[sys.argv.index('--')+1]).resolve() if '--' in sys.argv else Path(__file__).resolve().parents[2]
for d in ['dist','tools/blender','tests']:(ROOT/d).mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.length_unit='METERS'
mat=bpy.data.materials.new('AEGIS · élastomère graphite mat');mat.diffuse_color=(.019,.028,.034,1);mat.use_nodes=True
bsdf=mat.node_tree.nodes.get('Principled BSDF');bsdf.inputs['Base Color'].default_value=mat.diffuse_color;bsdf.inputs['Roughness'].default_value=.94;bsdf.inputs['Metallic'].default_value=.06
kit=bpy.data.collections.new('01 · Dormant trois mètres / seuil de plain-pied');scene.collection.children.link(kit)
profiles=bpy.data.collections.new('02 · Profilés de raccord indépendants');scene.collection.children.link(profiles)
objects={}
def b(p):x,y,z=p;return(x,-z,y)
def t(p):return(p.x,p.z,-p.y)
def mesh(role,name,v,f):
 m=bpy.data.meshes.new('AEGIS · '+name);m.from_pydata([b(p) for p in v],[],f);m.validate(verbose=True);m.update()
 bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));assert all(e.is_manifold for e in bm.edges),role
 assert bm.calc_volume(signed=True)>0,role;bm.to_mesh(m);bm.free();m.calc_loop_triangles()
 o=bpy.data.objects.new(name,m);(kit if role=='frame' else profiles).objects.link(o);o.data.materials.append(mat);o['role']=role;o['visual_fixture_only']=True;o['no_collision']=True;o['modelled_with']='Blender '+bpy.app.version_string;o.asset_mark();objects[role]=o;return o
# Symmetric section stations: flanged shoulders in masonry, a recessed channel
# on each face, and a final soft return towards the arresting surface.
# z, outer side overlap, side inward lip, top reveal overlap, upper outer return,
# floor rise, lower outer extent (all metres). Finite faces close both sides.
section=[(.101,.020,.006,.062,.025,.005,.006),(.095,.027,.010,.068,.032,.009,.012),(.076,.031,.010,.068,.036,.014,.017),(.071,.031,.016,.075,.036,.018,.017),(.061,.030,.016,.075,.035,.021,.017),(.056,.026,.021,.082,.034,.024,.017),(.044,.026,.021,.082,.034,.026,.018),(.039,.025,.024,.086,.034,.026,.018)]
# Mobile bake: four section stations per face preserve the reveal, relief and fillet silhouette.
section=[section[i] for i in (0,2,4,7)]
stations=[(-z,*p) for z,*p in section]+[(z,*p) for z,*p in reversed(section)]
def ring(x,bottom,top,cham,z):
 y0,y1=bottom,top;c=cham
 return [(-x+c,y0,z),(x-c,y0,z),(x,y0+c,z),(x,y1-c,z),(x-c,y1,z),(-x+c,y1,z),(-x,y1-c,z),(-x,y0+c,z)]
v=[];f=[]
for z,out,inside,gap,cap,threshold,under in stations:
 v+=ring(1.5+out,-under,2.65+cap,.004,z)+ring(1.5-inside,threshold,2.65-gap,.005,z)
for j in range(len(stations)):
 a=j*16
 for i in range(8):
  n=(i+1)%8
  if j==0 or j==len(stations)-1:f.append([a+i,a+n,a+8+n,a+8+i]);
  if j+1<len(stations):
   f.append([a+i,a+n,a+n+16,a+i+16]);f.append([a+8+i,a+8+n,a+24+n,a+24+i])
mesh('frame','D01 · dormant continu à feuillure et seuil biseauté',v,f)
# Profile shells. Distinct from the full frame for portals which only leak on
# their top/bottom edge: never replace their existing Blender motors or skins.
def ruled(role,name,poly,axis,length=1,bottom=0,top=0):
 def point(p,h):return (p[0],h,p[1]) if axis=='y' else (h,p[0],p[1]);
 lo=bottom if axis=='y' else -length/2;hi=(length-top if axis=='y' else length/2)
 v=[point(p,h) for h in (lo,hi) for p in poly];n=len(poly);f=[list(range(n)),list(range(n,2*n))]
 for i in range(n):j=(i+1)%n;f.append([i,j,n+j,n+i]);
 return mesh(role,name,v,f)
# Concave profiles are triangulated by Blender before export (no runtime
# ear-clipping on iPhone). Keep only silhouette-changing depth stations.
def flank(inner,outer): return [(outer(p),p[0]) for p in stations]+[(inner(p),p[0]) for p in reversed(stations)]
ruled('vertical','D02 · montant de réception latéral',flank(lambda p:-p[2],lambda p:p[1]),'y')
ruled('head','D03 · traverse haute étagée',flank(lambda p:-p[3],lambda p:p[4]),'x')
ruled('threshold','D04 · seuil de plain-pied double rampe',flank(lambda p:-p[6],lambda p:p[5]),'x')
ruled('leading','D05 · couvre-joint souple de rencontre',[(-.022,-.042),(.009,-.042),(.013,-.038),(.013,-.031),(.020,-.028),(.020,.028),(.014,.032),(.014,.038),(.009,.042),(-.022,.042),(-.024,.039),(-.024,-.039)],'y',bottom=.003,top=.003)
ruled('sweep','D06 · joint bas de vantail',[(-.002,-.027),(.003,-.036),(.012,-.038),(.017,-.034),(.031,-.032),(.037,-.026),(.037,.026),(.031,.032),(.017,.034),(.012,.038),(.003,.036),(-.002,.027)],'x')
# Optional profile inspection layout outside assembled door; transforms are not
# baked into game geometries. Fully independent assets with meaningful origins.
for i,r in enumerate(['vertical','head','threshold','leading','sweep']):objects[r].location=b((2.25+(i%2)*.9,(i//2)*.43,0))
scene['authoring']='Blender 4.3 · PINK WARS · ajustage refuge';scene['world_units']='mètres';scene['tested_opening_m']='3.00 × 2.65';scene['fixed_lip_side_mm']=24;scene['threshold_max_mm']=26
for a in bpy.context.screen.areas if bpy.context.screen else []:
 if a.type=='VIEW_3D':a.spaces.active.region_3d.view_distance=6.9;a.spaces.active.region_3d.view_location=(.8,0,1.35)
source=ROOT/'tools/blender/aegis_door_seal_kit.blend';bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=str(source),compress=True)
# Tests against actual Blender meshes: every fixed edge is two-sided, no closed
# fixture face is present across the open interior; contacts at every hold line.
mesh0=objects['frame'].data;mesh0.calc_loop_triangles();tree=BVHTree.FromPolygons([v.co.copy() for v in mesh0.vertices],[tuple(l.vertices) for l in mesh0.loop_triangles],all_triangles=True)
def hit(x,y,sign):o=Vector(b((x,y,1.*sign)));d=Vector(b((0,0,-1.*sign)));return tree.ray_cast(o,d,2.)[0] is not None
present=[(-1.492,2.60),(1.492,2.60)]+[(s*1.488,y) for s in(-1,1) for y in (.023,.07,.29,.8,1.3,1.9,2.46,2.55)]+[(x,y) for x in(-1.47,-1.2,-.84,-.41,0,.49,.82,1.2,1.47) for y in(.011,2.59,2.64)]
open_points=[(x,y) for x in(-1.469,-1,-.77,0,.77,1,1.469) for y in(.04,.11,.5,1.2,1.9,2.5,2.55)]
assert all(hit(x,y,s) for x,y in present for s in(-1,1)),[(x,y,s) for x,y in present for s in(-1,1) if not hit(x,y,s)]
assert not any(hit(x,y,s) for x,y in open_points for s in(-1,1))
def enc(arr,fmt):return base64.b64encode(struct.pack('<'+str(len(arr))+fmt,*arr)).decode('ascii')
out={};stats={}
for role,o in objects.items():
 m=o.data;m.calc_loop_triangles();vs=[round(c*1000) for v in m.vertices for c in t(v.co)];idx=[n for tri in m.loop_triangles for n in tri.vertices];out[role]={'p':enc(vs,'h'),'i':enc(idx,'H')};stats[role]={'vertices':len(vs)//3,'triangles':len(idx)//3}
js='''// Generated by Blender: tools/blender/aegis_door_seal_kit.py. Closed manifold trim, millimetres. No texture, network or physics dependency.
const raw=__DATA__;
export const DOOR_SEAL_STATS=Object.freeze(__STATS__);
const bin=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
/** Axes: X width, Y vertical, Z normal. Stretch the end stations ONLY (millimetre profiles preserved).
 * frame: floor centre, 3 x 2.65 default; vertical: right jamb edge, rubber wraps negative X; length Y=height.
 * head: place at lintel bottom, threshold: at floor; both length X=width. leading: on ONE moving meeting edge only, length Y=height.
 * sweep: at panel bottom, width along X. Rotate Y+PI to mirror side jambs, not a negative instance scale.
 * All shapes are fixtures, not colliders; door/movement/hours remain the host's responsibility. */
export function createDoorSealGeometry(T,role,{width,height,depthScale=1}={}){
 const s=raw[role];if(!s)throw Error('Profil AEGIS inconnu: '+role);
 const nominalW=role==='frame'?3:1,nominalH=role==='frame'?2.65:1;
 const w=width??nominalW,h=height??nominalH;if(!Number.isFinite(w)||w<=.05||!Number.isFinite(h)||h<=.05||!Number.isFinite(depthScale)||depthScale<=0)throw RangeError('Dimensions de profil invalides');
 const vv=bin(s.p),ii=bin(s.i),vd=new DataView(vv.buffer),id=new DataView(ii.buffer),positions=new Float32Array(vv.length/2),indices=new Uint16Array(ii.length/2);
 for(let k=0;k<positions.length;k+=3){let x=vd.getInt16(2*k,true)*.001,y=vd.getInt16(2*k+2,true)*.001,z=vd.getInt16(2*k+4,true)*.001;
  if(role==='frame'||role==='head'||role==='threshold'||role==='sweep')x+=Math.sign(x)*(w-nominalW)*.5;
  if((role==='frame'||role==='vertical'||role==='leading')&&y>nominalH*.5)y+=h-nominalH;
  positions[k]=x;positions[k+1]=y;positions[k+2]=z*depthScale;
 }
 for(let k=0;k<indices.length;k++)indices[k]=id.getUint16(k*2,true);
 const src=new T.BufferGeometry();src.setAttribute('position',new T.BufferAttribute(positions,3));src.setIndex(new T.BufferAttribute(indices,1));
 const g=src.toNonIndexed();src.dispose();g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();g.name='AEGIS Blender / '+role;return g;
}
export function createDoorSealKit(T){const out={};for(const role of Object.keys(raw))out[role]=createDoorSealGeometry(T,role);out.meeting=out.leading;out.dispose=()=>{for(const r of Object.keys(raw))out[r].dispose();};return out;}
'''.replace('__DATA__',json.dumps(out,separators=(',',':'))).replace('__STATS__',json.dumps(stats,separators=(',',':')))
(ROOT/'dist/aegis-door-seal-kit.js').write_text(js)
print('AEGIS_DOORS_QA',json.dumps({'blender':bpy.app.version_string,'material':'Opaque graphite, no emission, no new texture','profile_stats':stats,'two_sided_fixed_hits':2*len(present),'two_sided_clear_aperture_rays':2*len(open_points),'nominal_closed_frame_only':'1 mesh / 1 draw material shared per batch','packed_JS_bytes':len(js.encode()),'blend_bytes':source.stat().st_size},ensure_ascii=False))
