"""Pink Wars · AEGIS local door visual controls. Blender 4.3 native authored meshes.
blender -b -P tools/blender/aegis_door_control_kit.py -- <output-root>
Three axes: X jamb / Y height above floor / Z outward from wall. Purely cosmetic.
"""
from pathlib import Path
from math import cos,sin,pi,sqrt
import bpy,bmesh,base64,json,struct,sys,math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
ROOT=Path(sys.argv[sys.argv.index('--')+1]).resolve();(ROOT/'dist').mkdir(parents=True,exist_ok=True);(ROOT/'previews').mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True);scene=bpy.context.scene
scene.unit_settings.system='METRIC';scene.unit_settings.length_unit='METERS'
kit=bpy.data.collections.new('AEGIS · commandes locales / modèles sources');scene.collection.children.link(kit)
def srgb(c):return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
def material(name,rgb,metal=.4,rough=.58,em=0):
 c=tuple(srgb(v/255) for v in bytes.fromhex(rgb));m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=m.diffuse_color;p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 if em:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=em
 return m
cast=material('A01 · aluminium moulé anthracite','465059',.61,.64);rail=material('A02 · acier patiné','939DA5',.67,.43);black=material('A03 · joint nitrile graphite','1A252B',.06,.87);insert=material('A04 · platine anodisée','586973',.46,.60);bronze=material('A05 · bague cuivre / signal','B29162',.62,.45);keyDark=material('A06 · capuchon verni','354751',.2,.56);keyWarm=material('A07 · acquittement couleur ambre','B47E42',.24,.51);cableMat=material('A08 · gaine noire','303E47',.06,.88);ledMat=material('A09 · indication état (couleur dynamique dans le jeu)','86E4BB',.05,.26,2.)
parts={}
def b(p):x,y,z=p;return(x,-z,y)
def t(p):return(p.x,p.z,-p.y)
def mesh(role,name,v,f,m):
 data=bpy.data.meshes.new(name);data.from_pydata([b(p) for p in v],[],f);data.validate();data.update();bm=bmesh.new();bm.from_mesh(data);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));assert all(e.is_manifold for e in bm.edges),name;assert bm.calc_volume(signed=True)>0,name;bm.to_mesh(data);bm.free();data.calc_loop_triangles();o=bpy.data.objects.new(name,data);kit.objects.link(o);o.data.materials.append(m);o['role']=role;o['visual_fixture_only']=True;o['no_collision']=True;o['modelled_with']='Blender '+bpy.app.version_string;parts.setdefault(role,[]).append(o);return o
# A watertight, ruled component with stepped/chamfered section (no box primitives).
def loft(role,name,loops,m,closed=False):
 n=len(loops[0]);f=[];v=[p for lp in loops for p in lp];maxj=len(loops) if closed else len(loops)-1
 for j in range(maxj):
  a=j*n;c=((j+1)%len(loops))*n
  for i in range(n):k=(i+1)%n;f.append([a+i,a+k,c+k,c+i])
 if not closed:f.extend([list(range(n)),list(range((len(loops)-1)*n,len(v)))])
 return mesh(role,name,v,f,m)
def rect(cx,cy,w,h,c,z):
 x=w/2;y=h/2;c=min(c,x*.95,y*.95)
 return [(cx+u,cy+v,z) for u,v in [(-x+c,-y),(x-c,-y),(x,-y+c),(x,y-c),(x-c,y),(-x+c,y),(-x,y-c),(-x,-y+c)]]
def block(role,name,cx,cy,w,h,z0,z1,m,bevel=.004,cham=.01):
 # Smaller fittings use a two-station chamfer silhouette; large castings retain a shoulder.
 loops=[rect(cx,cy,w,h,cham,z0),rect(cx,cy,w-2*bevel,h-2*bevel,cham,z1)]
 if role=='case' and 'corps coque' in name:loops.insert(1,rect(cx,cy,w,h,cham,z1-bevel))
 return loft(role,name,loops,m)
def rect_ring(role,name,cx,cy,sections,m):
 if len(sections)==6:sections=[sections[i] for i in [0,2,3,5]] if 'écran' not in name else [sections[i] for i in [0,2,3,4,5]]
 return loft(role,name,[rect(cx,cy,w,h,ch,z) for w,h,ch,z in sections],m,True)
def round_lp(cx,cy,rx,ry,z,n=10,ang=pi/10):return [(cx+rx*cos(i*2*pi/n+ang),cy+ry*sin(i*2*pi/n+ang),z) for i in range(n)]
def disc(role,name,x,y,sections,m,n=8):return loft(role,name,[round_lp(x,y,rx,ry,z,n) for rx,ry,z in (sections if len(sections)<4 else [sections[i] for i in [0,2,3]])],m)
def round_ring(role,name,x,y,sections,m,n=8):
 n=min(n,7 if role=='buttons' else 7 if role=='led' else 8);sections=[sections[i] for i in [0,2,3,5]] if len(sections)==6 else sections[:3] if role=='led' else sections
 return loft(role,name,[round_lp(x,y,rx,ry,z,n) for rx,ry,z in sections],m,True)
# Mount, shadow line, forged shell and integrated panel surface. Original
# envelope x ±168 mm, bottom 1.03, top 1.55 m, same hole and screen center.
block('case','01 · semelle vissée au dormant',0,1.289,.336,.520,.003,.026,rail,.006,.035)
block('case','02 · joint périphérique d’étanchéité',0,1.289,.325,.506,.020,.034,black,.003,.030)
block('case','03 · corps coque aluminium moulé',0,1.289,.319,.499,.030,.096,cast,.010,.030)
# Decorative recessed channel with accent strip, avoids touching display.
rect_ring('bezels','04 · bord chanfreiné, rainure périmétrique',0,1.289,[(.303,.482,.028,.095),(.309,.489,.03,.098),(.309,.489,.03,.102),(.299,.478,.026,.107),(.287,.466,.024,.107),(.291,.470,.026,.099)],rail)
# Inner recess for the existing .255 x .163 CanvasTexture plane at z=.118.
block('bezels','05 · fond du logement écran',0,1.386,.295,.216,.093,.104,black,.003,.014)
rect_ring('bezels','06 · cadre écran en acier / chanfrein intérieur',0,1.386,[(.300,.220,.016,.100),(.300,.220,.016,.105),(.290,.210,.014,.124),(.273,.190,.007,.124),(.259,.167,.0015,.1185),(.259,.167,.0015,.103)],rail)
rect_ring('bezels','07 · joint de verre noir',0,1.386,[(.272,.190,.007,.115),(.267,.183,.005,.123),(.260,.171,.002,.123),(.257,.165,.001,.119),(.257,.165,.001,.108)],black)
# Lower operator area, two different raised keys set into serial plate.
block('buttons','08 · platine de commande, fixation fraisée',0,1.118,.265,.133,.095,.113,insert,.005,.013)
for i,(x,col) in enumerate([(-.066,keyDark),(.066,keyWarm)],1):
 round_ring('buttons',f'09.{i} · siège de bouton / joint',x,1.117,[(.051,.045,.109),(.050,.044,.116),(.045,.039,.123),(.039,.035,.123),(.038,.034,.114),(.038,.034,.109)],black,8)
 round_ring('buttons',f'10.{i} · bague moletée de témoin',x,1.117,[(.047,.041,.117),(.045,.039,.127),(.041,.035,.130),(.036,.030,.130),(.036,.030,.119),(.042,.036,.116)],rail,8)
 disc('buttons',f'11.{i} · bouton réel bombé et collet',x,1.117,[(.035,.030,.120),(.035,.030,.131),(.030,.025,.140),(.025,.021,.142)],col,8)
 # Emblem tactile embossed in cap: opening opposed chevrons, closing central
 # diamond, real raised surfaces rather than bitmap text.
 for j,dx in enumerate([-.009,.009]):
  q=x+dx;sgn=(-1 if j==0 else 1)*(1 if i==1 else -1)
  points=[(-.008,-.006),(.003,-.006),(.008,0),(.003,.006),(-.008,.006),(-.002,0)]
  lp=lambda z:[(q+sgn*u,1.117+v,z) for u,v in points]
  loft('buttons',f'12.{i}.{j} · relief pictogramme', [lp(.142),lp(.144)], rail)
 round_ring('led',f'13.{i} · segment lumineux autour de la touche',x,1.117,[(.040,.034,.128),(.0385,.0325,.131),(.0365,.0305,.131),(.036,.030,.128)],ledMat,8)
# Linear phase indicator preserved at y=1.236; status color follows existing d.open.
block('bezels','14 · réservation témoin de cycle',0,1.236,.237,.036,.096,.117,black,.004,.006)
block('led','15 · fenêtre de signal linéaire',0,1.236,.207,.016,.115,.120,ledMat,.0015,.003)
# Edge screw heads in six lobes, one shallow slot scored by dark bridge.
def screw(role,name,x,y,z):
 disc(role,name,x,y,[(.0115,.0115,z),(.008,.008,z+.007)],rail,6)
 loft(role,name+' / empreinte fendue', [[(x-.005,y-.001,z+i),(x+.005,y-.001,z+i),(x+.005,y+.001,z+i),(x-.005,y+.001,z+i)] for i in [.007,.008]],black)
for x,y in [(-.137,1.091),(.137,1.091),(-.137,1.491),(.137,1.491)]:screw('fasteners','16 · vis acier',x,y,.101)
# Non-functional kneepads and surface ribs around console. All visible elements
# have true profiles; no face sits in front of the active display area.

# Tube along a bent route using transport frames; Blender triangulates the true
# continuous closed mesh. It is an aesthetic cable housing, not a wiring diagram.
def tube(role,name,pts,rs,m,n=8):
 V=[Vector(p) for p in pts];loops=[]
 for i,p in enumerate(V):
  a=V[max(0,i-1)];d=V[min(len(V)-1,i+1)];f=(d-a).normalized();u=Vector((0,0,1)).cross(f).normalized();q=f.cross(u).normalized();r=rs[i] if isinstance(rs,list) else rs
  loops.append([tuple(p+r*(cos(j*2*pi/n)*u+sin(j*2*pi/n)*q)) for j in range(n)])
 return loft(role,name,loops,m)
for j,(x,r,mat) in enumerate([(-.083,.022,cableMat),(.083,.015,bronze)]):
 # connector glands rising from top of shell. Base symmetrical so mirrored
 # wiring routes remain aligned on both faces without arbitrary negative scale.
 tube('wiring',f'18.{j} · presse-étoupe étagé',[(x,1.530,.048),(x,1.549,.048),(x,1.589,.048),(x,1.606,.048)], [r*1.30,r*1.44,r*1.32,r*.98],rail,6)
 end=(.195 if j==0 else .292);top=2.64 if j==0 else 2.64
 tube('wiring',f'19.{j} · gaine rigide coudée',[(x,1.586,.048),(x,1.704,.048),(end-.045,1.94,.054),(end,2.025,.054),(end,top,.054)],r,mat,5)
 for yy in [2.105,2.465]:
  block('wiring',f'20 · collier sur ancrage haut {j}',end,yy,r*2.8,.038,.020,.088,rail,.004,.006)

# Service-node case, staggered ribs and two sockets on underside.
block('wiring','22 · capot boîtier de service',.244,2.72,.181,.170,.008,.127,cast,.010,.015)
rect_ring('wiring','23 · cadre capot boîtier de service',.244,2.72,[(.153,.143,.012,.111),(.154,.144,.012,.120),(.141,.130,.009,.132),(.119,.108,.008,.132),(.119,.108,.008,.117)],rail)
for i in range(3):
 z1,z2=.124,.130;cy=2.685+i*.032;x=.244;loft('wiring','24 · rainure aérée capot', [[(x-.051,cy-.005,z),(x+.051,cy-.005,z),(x+.051,cy+.005,z),(x-.051,cy+.005,z)] for z in [z1,z2]],black)

# Source scene only real meshes, named materials; no runtime texture, network or drivers.
for o in kit.objects:o.asset_mark()
scene['authoring']='Blender '+bpy.app.version_string+' · PINK WARS · AEGIS';scene['display_slot']='existing CanvasTexture 0.255 x 0.163 @ (0, 1.386, .118)';scene['ui']='cosmetic only; preserve caller interaction/R1';scene['mobile']='one merged static + screen + instanced LED';scene['units']='metres / actual game scale'
for a in bpy.context.screen.areas if bpy.context.screen else []:
 if a.type=='VIEW_3D':a.spaces.active.region_3d.view_distance=1.9;a.spaces.active.region_3d.view_location=(0,0,1.6)
source=ROOT/'tools/blender/aegis_door_control_kit.blend';bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=str(source),compress=True)
# QA against native Blender geometry. The existing display plane must not be
# hidden by the new chamfered bezel at any of the sampled screen points.
static=[o for r,p in parts.items() if r not in ('led','wiring') for o in p]
verts=[];polys=[]
for o in static:
 start=len(verts);verts += [v.co.copy() for v in o.data.vertices];polys += [tuple(start+i for i in tr.vertices) for tr in o.data.loop_triangles]
tree=BVHTree.FromPolygons(verts,polys,all_triangles=True);checks=0
for x in [-.125,-.10,-.075,-.04,0,.04,.075,.10,.125]:
 for y in [1.306,1.320,1.345,1.38,1.41,1.45,1.466]:
  hit=tree.ray_cast(Vector(b((x,y,.6))),Vector(b((0,0,-1))),1)[0];assert hit is not None;assert t(hit)[2]<.1181,(x,y,t(hit));checks+=1
# Every key has body and lip near original control reach; beautiful profile is
# independent of state. Panel remains inside original object x/y clearance.
static_coords=[t(v.co) for o in static for v in o.data.vertices];assert max(abs(p[0]) for p in static_coords)<=.16801;assert min(p[1] for p in static_coords)>=1.028;assert max(p[1] for p in static_coords)<=1.551;assert max(p[2] for p in static_coords)<=.146
# Compact export: normalized per-face normals, sRGB colors encoded and decoded
# to linear in Three. Deduplicate vertex corners by exact normal/color seams.
def enc(a,f):return base64.b64encode(struct.pack('<'+str(len(a))+f,*a)).decode()
def linear_to_srgb(c):return max(0,min(255,round(255*(12.92*c if c<=.0031308 else 1.055*c**(1/2.4)-.055))))
raw={};stats={}
for role,objs in parts.items():
 positions=[];normals=[];cols=[];indices=[];unique={}
 for o in objs:
  m=o.data;m.calc_loop_triangles();col=tuple(linear_to_srgb(c) for c in m.materials[0].diffuse_color[:3]);
  for tr in m.loop_triangles:
   norm=tuple(round(c*127) for c in t(tr.normal))
   for idx in tr.vertices:
    p=tuple(round(c*10000) for c in t(m.vertices[idx].co));key=(p,norm,col)
    if key not in unique:
     unique[key]=len(positions)//3;positions.extend(p);normals.extend(norm);cols.extend(col)
    indices.append(unique[key])
 assert len(positions)//3<65535
 raw[role]={'p':enc(positions,'h'),'n':enc(normals,'b'),'c':enc(cols,'B'),'i':enc(indices,'H')};stats[role]={'vertices':len(positions)//3,'triangles':len(indices)//3,'objects':len(objs)}
js='''// Generated from actual Blender 4.3 authoring mesh: tools/blender/aegis_door_control_kit.py.
// Local door frame: +Z front, +Y up, +X left/right along jamb. Cosmetic fixture only.
const raw=__DATA__;
export const DOOR_CONTROL_STATS=Object.freeze(__STATS__);
export const DOOR_CONTROL_DISPLAY=Object.freeze({x:0,y:1.386,z:.118,width:.255,height:.163});
const roles=['case','bezels','buttons','fasteners'];
const bins=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const lin=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;};
/** panel: all 4 static housing roles / wiring: mirrorable cable housings / led:
 *   one instanced phase set (strip + two rings) in original doorPanelFrame coords.
 * Paint screen separately using DOOR_CONTROL_DISPLAY and the existing CanvasTexture.
 * Panel + wiring share one MeshStandardMaterial with vertexColors=true. No colliders,
 * no extra lights/textures, no raycast/action/door state changes. LED uses BasicMaterial.
 */
export function createDoorControlGeometry(T,role='panel',{toward=1}={}){
 const chosen=role==='panel'?roles:[role];if(chosen.some(x=>!raw[x]))throw Error('AEGIS / unknown control role '+role);
 const count=chosen.reduce((n,x)=>n+DOOR_CONTROL_STATS[x].vertices,0),icount=chosen.reduce((n,x)=>n+3*DOOR_CONTROL_STATS[x].triangles,0);
 const pos=new Float32Array(count*3),normal=new Float32Array(pos.length),color=new Float32Array(pos.length),idx=new Uint16Array(icount);let off=0,ioff=0;
 for(const a of chosen){const s=raw[a],p=bins(s.p),d=new DataView(p.buffer),n=bins(s.n),nd=new DataView(n.buffer),c=bins(s.c),ib=bins(s.i),id=new DataView(ib.buffer);
  const flip=a==='wiring'&&toward<0?-1:1,verts=p.length/6;
  for(let k=0;k<verts*3;k++){let sign=k%3===0?flip:1;pos[3*off+k]=d.getInt16(2*k,true)*.0001*sign;normal[3*off+k]=nd.getInt8(k)/127*sign;color[3*off+k]=lin(c[k]);}
  for(let k=0;k<ib.length/2;k+=3){idx[ioff+k]=off+id.getUint16(k*2,true);idx[ioff+k+1]=off+id.getUint16((k+(flip>0?1:2))*2,true);idx[ioff+k+2]=off+id.getUint16((k+(flip>0?2:1))*2,true);}off+=verts;ioff+=ib.length/2;
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(normal,3));if(role!=='led')g.setAttribute('color',new T.BufferAttribute(color,3));g.setIndex(new T.BufferAttribute(idx,1));g.computeBoundingBox();g.computeBoundingSphere();g.name='AEGIS Blender / '+role;return g;
}
export function createDoorControlKit(T,{toward=1}={}){const panel=createDoorControlGeometry(T,'panel'),wiring=createDoorControlGeometry(T,'wiring',{toward}),led=createDoorControlGeometry(T,'led');return{panel,wiring,led,dispose(){panel.dispose();wiring.dispose();led.dispose();}};}
'''.replace('__DATA__',json.dumps(raw,separators=(',',':'))).replace('__STATS__',json.dumps(stats,separators=(',',':')))
(ROOT/'dist/aegis-door-control-kit.js').write_text(js)
print('DOOR_CONTROL_QA',json.dumps({'blender':bpy.app.version_string,'components':stats,'screen_clear_rays':checks,'panel_bounds':[[min(p[k] for p in static_coords),max(p[k] for p in static_coords)] for k in range(3)],'JS_bytes':len(js.encode()),'blend_bytes':source.stat().st_size},ensure_ascii=False),flush=True)
# Studio render: use a staged neutral wall and a sample blank glass display to
# inspect native surfaces. Preview objects intentionally excluded from .blend and JS.
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,.07,1.68));wall=bpy.context.object;wall.scale=(1.15,.17,2.30);wall.data.materials.append(material('Studio / paroi mate','283945',.10,.81))
block('preview','écran vitré de contrôle / aperçu',0,1.386,.255,.163,.114,.118,material('Studio / surface écran','17404B',.10,.3,.3),.001,.003)
for i in range(3):block('preview','barres affichage de contrôle',0,1.425-i*.040,.205 if i==0 else .153,.006,.118,.119,material('Studio / signal UI fictif '+str(i),'78B4C0',.1,.4,.7),.0004,.001)
def camera(name,loc,at,ortho):
 data=bpy.data.cameras.new(name);o=bpy.data.objects.new(name,data);scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(at)-o.location).to_track_quat('-Z','Y').to_euler();data.type='ORTHO';data.ortho_scale=ortho;scene.camera=o;return o
camera('Portrait contrôle',(1.05,-2.8,1.72),(0,-.015,1.29),.72)
def light(name,loc,at,energy,color,size):
 d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.color=color;d.shape='DISK';d.size=size;o=bpy.data.objects.new(name,d);scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(at)-o.location).to_track_quat('-Z','Y').to_euler()
light('Key',(-.75,-1.25,2.15),(0,0,1.25),90,(.85,.94,1),.6);light('Rim',(1,-.65,1.7),(0,0,1.38),45,(.52,.83,1),.5);light('Warm fill',(.3,-.6,.6),(0,0,1.28),16,(1,.79,.60),.5)
scene.world=bpy.data.worlds.new('Studio');scene.world.use_nodes=True;scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.09,.12,.17,1);scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.45
scene.render.engine='CYCLES';scene.cycles.samples=3;scene.cycles.use_denoising=False;scene.cycles.max_bounces=2;scene.cycles.diffuse_bounces=1;scene.cycles.glossy_bounces=1;scene.render.resolution_x=440;scene.render.resolution_y=532;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='JPEG';scene.render.image_settings.quality=86;scene.view_settings.view_transform='AgX';scene.render.filepath=str(ROOT/'previews/pupitre_detail.jpg');bpy.ops.render.render(write_still=True)
camera('Console et gaine',(.85,-3.1,2.45),(.05,0,1.9),2.02);scene.render.resolution_x=360;scene.render.resolution_y=532;scene.render.filepath=str(ROOT/'previews/pupitre_raccord.jpg');bpy.ops.render.render(write_still=True)
