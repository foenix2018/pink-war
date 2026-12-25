"""Les quatre enfants / enveloppes du massif. Appeler Blender -b -P station.py -- <répertoire-assets> <master.blend>.
Origine : plan et 111 segments exacts de la campagne, plus matériel CC0 du dépôt; unités en mètres.
Les blocs de référence ne sont pas exportés et ne remplacent pas les 40 modèles de mobilier approuvés."""
import bpy,math,json,gzip,struct,random,sys,os
from pathlib import Path
from math import sin,cos,pi
from mathutils import Vector
from mathutils.bvhtree import BVHTree
args=sys.argv[sys.argv.index('--')+1:];out=Path(args[0]).resolve();master=Path(args[1]).resolve();src=Path(__file__).parent;D=json.loads((src/'native.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.unit_settings.system='METRIC';sc.render.engine='CYCLES';sc.cycles.samples=24
def coll(n,p=None):
 c=bpy.data.collections.new(n);(p.children if p else sc.collection.children).link(c);return c
art=coll('01 / STATION ALPINE — modules exportés');ref=coll('02 / CAMPAGNE — géométrie native de référence');camcol=coll('03 / RELEVÉ — caméras campagne')
mat=bpy.data.materials.new('Massif / atlas PBR du site');mat.use_nodes=True;nt=mat.node_tree;bs=nt.nodes.get('Principled BSDF')
for k in ['albedo','normal','orm','emit']:
 im=bpy.data.images.load(str(out/(k+'.webp')));im.colorspace_settings.name='Non-Color' if k in ['normal','orm'] else 'sRGB';im.pack();tx=nt.nodes.new('ShaderNodeTexImage');tx.label=k;tx.image=im
 if k=='albedo':nt.links.new(tx.outputs[0],bs.inputs['Base Color'])
 elif k=='emit':nt.links.new(tx.outputs[0],bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=.40
 elif k=='normal':
  node=nt.nodes.new('ShaderNodeNormalMap');node.inputs['Strength'].default_value=.48;nt.links.new(tx.outputs[0],node.inputs[1]);nt.links.new(node.outputs[0],bs.inputs['Normal'])
 else:
  node=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(tx.outputs[0],node.inputs[0]);nt.links.new(node.outputs[1],bs.inputs['Roughness']);nt.links.new(node.outputs[2],bs.inputs['Metallic'])
groups={};C=None;OID='';OUTID='';origin=(0,0,0);axes=(0,1);parts=[];dataUV=[];VV=[];FF=[];norms=[]
def begin(zone,name,x,y,z,nx=0,nz=1):
 global C,OID,OUTID,origin,axes,VV,FF,dataUV
 if zone not in groups:groups[zone]=[coll(zone,art),[]]
 C=groups[zone][0];OID=name;OUTID=zone;origin=(x,y,z);axes=(nx,nz);VV=[];FF=[];dataUV=[]
def pt(q):
 u,h,v=q;nx,nz=axes;x,y,z=origin;return (x+nz*u+nx*v,-(z-nx*u+nz*v),y+h)
def face(q,t,uv=None):
 world=[Vector(pt(a)) for a in q]
 if uv is not None or t>=16:
  i=len(VV);VV.extend(world);FF.append(list(range(i,i+len(q))));dataUV.append((t,uv));return
 if len(world)<3:return
 normal=(world[1]-world[0]).cross(world[2]-world[0]);ax=max(range(3),key=lambda j:abs(normal[j]));a,b=((1,2),(0,2),(0,1))[ax]
 scale=[2.6,1.4,1.1,1.1,2.4,1.35,.70,1.3,2.1,1.15,.72,1.4,1.8,.9,1.0,2.2][t]
 P=[(v,v[a]/scale,v[b]/scale) for v in world]
 def clip(vv,k,edge,sg):
  result=[]
  for u,v in zip(vv,vv[1:]+vv[:1]):
   x,y=(u[k]-edge)*sg,(v[k]-edge)*sg
   if x>=-1e-8:result.append(u)
   if (x>=-1e-8)!=(y>=-1e-8):
    h=x/(x-y);result.append((u[0].lerp(v[0],h),u[1]+h*(v[1]-u[1]),u[2]+h*(v[2]-u[2])))
  return result
 U=[q[1] for q in P];V=[q[2] for q in P]
 if max(U)-min(U)<.98 and max(V)-min(V)<.98:
  # Small manufactured part: a fixed-size crop of the scan, not separate tiled subdivision.
  du=max(0,1-(max(U)-min(U)))*(.17+.55*((len(VV)*317)%211)/211);dv=max(0,1-(max(V)-min(V)))*.32
  ii=len(VV);VV.extend(p[0] for p in P);FF.append(list(range(ii,ii+len(P))));dataUV.append((t,[(p[1]-min(U)+du,p[2]-min(V)+dv) for p in P]));return
 for iz in range(math.floor(min(V)+1e-8),max(math.floor(min(V)+1e-8)+1,math.ceil(max(V)-1e-8))):
  for ix in range(math.floor(min(U)+1e-8),max(math.floor(min(U)+1e-8)+1,math.ceil(max(U)-1e-8))):
   poly=clip(clip(clip(clip(P,1,ix,1),1,ix+1,-1),2,iz,1),2,iz+1,-1)
   if len(poly)<3:continue
   cross=(poly[1][0]-poly[0][0]).cross(poly[2][0]-poly[0][0]);L=cross.length
   if L<1e-7: # eliminate consecutive duplicate points at the exact clipping edge
    poly=[p for j,p in enumerate(poly) if (p[0]-poly[j-1][0]).length>1e-7]
   if len(poly)<3:continue
   i=len(VV);VV.extend(p[0] for p in poly);FF.append(list(range(i,i+len(poly))));dataUV.append((t,[(p[1]-ix,p[2]-iz) for p in poly]))
def box(u,h,v,w,H,d,t,ch=0):
 if min(w,H,d)<=.00001:return
 a=w*.5;b=H*.5;c=min(ch,a*.46,b*.46);outline=[(-a,-b+c),(-a+c,-b),(a-c,-b),(a,-b+c),(a,b-c),(a-c,b),(-a+c,b),(-a,b-c)] if c else [(-a,-b),(a,-b),(a,b),(-a,b)]
 A=[(u+x,h+y,v-d*.5) for x,y in outline];B=[(u+x,h+y,v+d*.5) for x,y in outline];face(A[::-1],t);face(B,t)
 for i in range(len(A)):
  j=(i+1)%len(A);face([A[i],A[j],B[j],B[i]],t)
def front(u,h,v,w,H,t,ch=0):
 face([(u-w/2,h-H/2,v),(u+w/2,h-H/2,v),(u+w/2,h+H/2,v),(u-w/2,h+H/2,v)],t,[(0,0),(1,0),(1,1),(0,1)])
def strip(a,b,r,t,n=8,r2=None):
 a,b=Vector(a),Vector(b);d=b-a
 if d.length<.0001:return
 d.normalize();A=d.cross(Vector((0,0,1)) if abs(d.z)<.86 else Vector((1,0,0))).normalized();B=d.cross(A);rr=r if r2 is None else r2
 l=[tuple(a+r*(cos(i*2*pi/n)*A+sin(i*2*pi/n)*B)) for i in range(n)];q=[tuple(b+rr*(cos(i*2*pi/n)*A+sin(i*2*pi/n)*B)) for i in range(n)]
 face(l[::-1],t);face(q,t)
 for i in range(n):
  j=(i+1)%n;face([l[i],l[j],q[j],q[i]],t)
def pipe(pts,r,t=2,n=8):
 for a,b in zip(pts,pts[1:]):strip(a,b,r,t,n)
def finish():
 if not FF:return
 me=bpy.data.meshes.new(OID);me.from_pydata(VV,[],FF);me.materials.append(mat);me.update();uv=me.uv_layers.new(name='Calepin / atlas du massif')
 for i,p in enumerate(me.polygons):
  t,pairs=dataUV[i]
  if pairs is None:
   nn=p.normal;a=max(range(3),key=lambda j:abs(nn[j]));a,b=((1,2),(0,2),(0,1))[a];vals=[me.vertices[v].co for v in p.vertices];xs=[q[a] for q in vals];ys=[q[b] for q in vals];dx=max(.12,max(xs)-min(xs));dy=max(.12,max(ys)-min(ys));ds=max(.35,dx,dy);off=((i*317)%211)/211*.06
   pairs=[(.02+off+.90*(x-min(xs))/ds,.02+.90*(y-min(ys))/ds) for x,y in zip(xs,ys)]
  for li,(x,y) in zip(p.loop_indices,pairs):uv.data[li].uv=((t%8+(6+x*384)/396)/8,1-(t//8+1-(6+y*384)/396)/4)
 ob=bpy.data.objects.new(OID,me);C.objects.link(ob);groups[OUTID][1].append(ob)
def plaque(u,h,v,w,H,t):
 box(u,h,v,w+.04,H+.04,.04,3,.023);front(u,h,v+.021,w,H,t)
def hoop(u,h,v,r,t=2,n=16):
 strip((u,h,v-.018),(u,h,v+.018),r,t,n);strip((u,h,v+.018),(u,h,v+.024),r*.76,3,n)
def slats(u,h,v,w,H,t=2,n=9):
 box(u,h,v,w,H,.046,3,.035)
 for j in range(n):box(u,h+H*(-.42+.84*j/(n-1)),v+.036,w*.92,.038,.06,t)
def cooler(u,h,v,r):
 for k in range(7):
  a=k*2*pi/7;p=(u+r*.20*cos(a),h+r*.20*sin(a),v+.03);m=(u+r*.68*cos(a+.44),h+r*.68*sin(a+.44),v+.035);q=(u+r*.88*cos(a+.32),h+r*.88*sin(a+.32),v+.04);face([p,m,q],7)
 hoop(u,h,v+.08,r*.2,2,12)
 for a in (0,pi/2):
  strip((u-r*cos(a),h-r*sin(a),v+.11),(u+r*cos(a),h+r*sin(a),v+.11),.014,2,6)
def flange(u,h,v,r,t=2):
 strip((u,h-.035,v),(u,h+.035,v),r,t,12)
 for k in range(4):
  a=k*pi/2+.5;strip((u+.80*r*cos(a),h+.032,v+.80*r*sin(a)),(u+.80*r*cos(a),h+.055,v+.80*r*sin(a)),.028,3,6)
def mount(u,h,v,w,H,t):
 box(u,h,v,w,H,.035,t,.04)
 for x in [-1,1]:
  for y in [-1,1]:strip((u+x*(w/2-.06),h+y*(H/2-.06),v+.01),(u+x*(w/2-.06),h+y*(H/2-.06),v+.033),.025,2,6)
skin={'lab':(5,7,5,17),'archives':(5,8,2,18),'pods':(5,12,7,19),'data':(12,3,2,20),'destruct':(0,1,7,21)}
rooms={r['id']:r for r in D['rooms']};cams={};spine=set()
# Wall returns and openings are obtained from the native wall plan, including the observation window.
for i,f in enumerate(D['faces']):
 rm=rooms[f['room']];zid=rm['id'];sect=rm['room'];hi,lo,edge=f['hi'],f['lo'],f['v'];span=hi-lo;sg=f['direction'];ax=f['alongX'];u0=(hi+lo)/2;y0,ym,y1=f['y0'],f['seam'],f['y1'];nx,nz=(0,sg) if ax else (sg,0);x,z=(u0,edge) if ax else (edge,u0);begin(zid,'Panneaux / '+f['wall']+str(i),x,0,z,nx,nz);upper,lower,rail,code=skin[sect]
 # shallow two-ply skin: the world wall owns its sides and collision, so the backs are not drawn.
 lowerH=min(ym,y1)-y0
 if lowerH>.08:
  front(0,y0+lowerH/2,.016,span,lowerH,lower);box(0,y0+.065,.033,span,.115,.057,3)
 upperH=y1-max(ym,y0)
 if upperH>.11:
  a=max(ym,y0);ct=max(1,math.ceil(span/f['profile']['module']));step=span/ct
  front(0,(a+y1)/2,.008,span,upperH,3)
  for j in range(ct):
   u=-span/2+step*(j+.5);w=step-.027;b=min(.06,w*.09)
   # one folded panel face and a folded front lip; near-black shadow seam has actual depth.
   front(u,(a+y1)/2,.035,w,upperH-.014,upper);box(u,a+.065,.040,w-.025,.040,.021,rail)
   if upperH>1.3 and step>.7:
    for side in (-1,1):front(u+side*(w*.5-.065),y1-.085,.037,.036,.034,3)
 if y0<ym<y1:box(0,ym,.045,span,.085,.081,rail,.015)
 if zid not in spine and upperH>1.4 and span>4:
  spine.add(zid);h=ym+.92;u=span*.15
  # The device family and its feeds change with room use; contained within its own wall thickness allowance.
  if sect in ('lab','pods'):
   mount(u,h,.075,1.43,.97,2);slats(u-.33,h+.04,.115,.56,.58,7,6);plaque(u+.33,h+.09,.121,.59,.32,code);box(u,h-.34,.13,1.18,.065,.09,14)
  elif sect=='archives':
   mount(u,h,.072,1.65,.83,8);plaque(u-.15,h,.098,1.12,.51,code);slats(u+.58,h,.1,.22,.59,3,5)
  elif sect=='data':
   mount(u,h,.08,1.72,.92,3);slats(u+.45,h,.12,.55,.69,2,8);plaque(u-.36,h+.07,.11,.73,.32,code)
   for j in range(4):box(u-.64+j*.19,h-.23,.139,.09,.04,.027,14)
  else:
   mount(u,h,.075,1.56,1.03,1);plaque(u+.29,h+.20,.11,.74,.34,code);hoop(u-.38,h+.12,.13,.18);box(u,h-.26,.105,1.32,.08,.08,10)
  for j,mt in enumerate((2,10)):
   u1=u-.58+j*.15;pipe([(u1,y1-.04,.085),(u1,y1-.36,.085),(u1+.11,y1-.47,.085),(u1+.11,h+.47,.085)],.031,mt)
  cams[zid]={'eye':[x+nx*min(4.5,max(2.8,rm['d']*.36))+nz*u,rm['y']+1.66,z+nz*min(4.5,max(2.8,rm['d']*.36))-nx*u],'target':[x+nz*u,h,z-nx*u]}
 finish()
def cover(w,d,t):
 # Casting has a tapered waist, a sloping flood apron, stressed corner plates and recessed lifting sockets.
 profile=[(-d*.49,.04),(-d*.49,.26),(-d*.31,.63),(-d*.225,1.46),(-d*.195,1.54),(d*.195,1.54),(d*.225,1.46),(d*.31,.63),(d*.49,.26),(d*.49,.04)]
 a=[(-w*.5,h,v) for v,h in profile];b=[(w*.5,h,v) for v,h in profile];face(b[::-1],0);face(a,0)
 for j in range(len(a)):
  k=(j+1)%len(a);face([a[j],b[j],b[k],a[k]],0)
 for q in (-1,1):
  for u in (-w*.32,w*.32):
   box(u,.20,q*d*.49,.25,.23,.055,2,.022);box(u,1.32,q*d*.238,.38,.16,.031,9);box(u,1.55,0,.24,.018,.12,3,.035)
  for j in range(3):box(0,.15+j*.03,q*d*.492,1.2,.016,.018,15)
def gear(p):
 k=p['material'];x,z,y,w,d,h=(p[t] for t in ('x','z','y','w','d','h'));zone=p['id'].split('-prop-')[0] if '-prop-' in p['id'] else p['id'].split('-yard')[0]+'-yard'
 if k=='rack':return
 begin(zone,p['id']+' / '+k,x,y,z);lo=0
 if k in ('gate','barrier','generator','coolant','cargo','antenna','cover'):
  # Embed footing at every point sampled from the native heightfield. All thresholds remain outside the collision footprint.
  grid=D['terrain']['grid'];nn=grid['n'];hh=D['terrain']['data']
  def native_h(xx,zz):
   gx=(xx-grid['min'])/grid['step'];gz=(zz-grid['min'])/grid['step'];i=int(gx);j=int(gz);fx=gx-i;fz=gz-j;a,b,c,dv=hh[j*nn+i],hh[(j+1)*nn+i],hh[(j+1)*nn+i+1],hh[j*nn+i+1];return a+(dv-a)*fx+(b-a)*fz if fx+fz<=1 else c+(b-c)*(1-fx)+(dv-c)*(1-fz)
  for ux in [-.32,.32]:
   for vz in [-.29,.29]:
    u,v=w*ux,d*vz;foot=min(.05,native_h(x+u,z+v)-y-.075);box(u,(foot+.23)/2,v,.31,.23-foot,.30,0,.025)
 if k=='cover':cover(w,d,0)
 elif k=='gate':
  box(0,.14,0,w,.28,d,0,.035);box(0,1.59,0,w-.24,2.77,d-.29,3,.12);box(0,h-.19,0,w-.01,.33,d-.08,7,.065)
  for s in (-1,1):
   box(s*(w/2-.17),1.66,0,.22,2.85,d-.26,2,.06);box(0,2.72,s*(d/2-.15),w-.61,.37,.09,12)
   for j in range(8):box(0,.56+j*.235,s*(d*.5-.135),w-.79,.19,.075,1,.028)
   for q in (-1,1):box(q*(w*.5-.38),1.54,s*(d*.5-.125),.24,2.09,.098,2,.035)
   if s>0:plaque(-1.36,1.04,s*(d*.5-.094),.31,.15,16)
  for i in range(7):box(-1.32+i*.44,3.30,0,.17,.055,d*.73,2)
 elif k=='barrier':
  box(0,.10,0,w*.88,.22,.86,0,.05)
  for s in (-1,1):
   box(s*w*.36,.76,0,.34,1.20,.62,3,.065);box(s*w*.36,1.42,0,.42,.12,.64,9,.03);box(s*w*.36,1.51,0,.17,.09,.26,3,.02);box(s*w*.36,1.56,0,.11,.037,.13,9,.012)
  box(0,.91,0,w*.72,.37,.30,2,.025)
  for j in range(8):front(-w*.28+j*w*.08,.91,.154,w*.065,.29,9 if j%2==0 else 3)
 elif k=='coolant':
  box(0,.12,0,w*.97,.24,d*.95,0,.04);box(0,.31,0,w*.90,.17,d*.80,3,.035)
  for u in [-.67,.67]:
   strip((u,.36,0),(u,.58,0),.44,7,14,.60);strip((u,.58,0),(u,1.92,0),.60,7,20);strip((u,1.92,0),(u,2.09,0),.60,2,16,.47)
   for h2 in [.58,1.17,1.88]:flange(u,h2,0,.632)
   pipe([(u,2.06,0),(u,2.22,0),(u,2.35,.17),(u,2.35,.57),(u,2.22,.73),(u,1.32,.73)],.067,10)
   hoop(u,1.59,.60,.21)
  plaque(0,.80,.79,.69,.32,25)
 elif k=='generator':
  box(0,.15,0,w*.95,.30,d*.94,0,.04);box(0,.91,0,w*.77,1.25,d*.66,1,.12)
  for s in (-1,1):
   for j in range(8):box(-1.07+j*.30,.92,s*(d*.36),.095,1.01,.31,2,.035)
  box(0,1.60,0,w*.79,.12,d*.73,7,.045)
  for u in [-.84,0,.84]:
   strip((u,1.64,0),(u,2.32,0),.115,8,12)
   for j in range(4):strip((u,1.70+j*.13,0),(u,1.76+j*.13,0),.23,5,14,.15)
   flange(u,2.32,0,.14,10)
  pipe([(-.84,2.37,0),(0,2.42,0),(.84,2.36,0)],.04,10);plaque(.3,.95,d*.43,.93,.42,26)
 elif k=='antenna':
  box(0,.15,0,w*.82,.30,d*.8,0,.04);strip((0,.30,0),(0,.55,0),.65,3,16,.38);strip((0,.55,0),(0,1.43,0),.19,2,12)
  # Faceted parabolic reflector, 3D rim and feed horn, not a cut-off sphere.
  ctr=(0,1.55,-.10);rad=.93;N=24;ring=[]
  for frac in [0,.28,.61,1.]:
   layer=[]
   for j in range(N):
    a=j*2*pi/N;dx=frac*rad*cos(a);hh=frac*rad*sin(a);dd=.27*frac**2;layer.append((dx,1.55+hh*.90+dd*.36,-.10-hh*.36+dd*.90))
   ring.append(layer)
  for j in range(N):
   k2=(j+1)%N;face([ring[0][j],ring[1][j],ring[1][k2]],7)
   for a in [1,2]:face([ring[a][j],ring[a+1][j],ring[a+1][k2],ring[a][k2]],7 if j%6 else 2)
   strip(ring[-1][j],ring[-1][k2],.024,2,6)
  for i in [3,11,19]:strip(ring[-1][i],(0,1.82,.74),.033,3,6)
  strip((0,1.79,.67),(0,1.86,.85),.076,10,8,.13)
  box(-.86,.57,.53,.58,.61,.62,1,.05);plaque(-.86,.6,.856,.40,.19,24)
 elif k=='cargo':
  box(0,.12,0,w*.92,.23,d*.87,3,.025)
  for u in [-.70,.70]:
   box(u,.74,0,1.32,1.16,d*.72,1,.11);box(u,1.38,0,1.37,.17,d*.77,7,.044)
   for dx in [-.46,.46]:
    box(u+dx,.83,0,.11,1.32,d*.76,3);box(u+dx,1.19,d*.39,.18,.24,.055,2,.025)
   for q in [-1,1]:box(u,.42,q*d*.372,.49,.11,.035,9)
   plaque(u,.90,d*.369,.57,.25,27)
 finish()
 if zone not in cams:cams[zone]={'eye':[x+w*.91,y+1.69,z+d*1.73],'target':[x,y+1.13,z]}
for p in D['objects']:gear(p)
# Gallery: clamped conduits and pinned soffit hangers mounted on the existing truss; no collision changes.
for gi,g in enumerate(D['galleries']):
 zone=g['id'];x1,x2,z,y=g['a'],g['c'],g['z'],g['y'];span=x2-x1;begin(zone,g['name']+' / réseau en sous-face',.5*(x1+x2),y,z-g['side']+.13)
 for j,t in enumerate((2,10,3)):
  v=.21+j*.22;h=4.77-j*.09;pipe([(-span/2,h,v),(-span/2+.35,h+.21,v),(span/2-.35,h+.21,v),(span/2,h,v)],.061 if j else .096,t,10)
 for x in g['frames']:
  u=x-(x1+x2)/2;box(u,4.98,.41,.13,.15,1.10,3,.02);box(u,5.27,.14,.12,.57,.12,2);box(u,5.58,.14,.34,.06,.24,7)
 for j in range(1,3):
  u=g['frames'][round((len(g['frames'])-1)*j/3)]-(x1+x2)/2;box(u,3.55,-.075,.22,.53,.27,2);box(u,3.55,.03,.87,.49,.09,3,.055);plaque(u,3.55,.08,.76,.35,29+gi)
 finish();cams[zone]={'eye':[x1+2.2,y+1.67,z+2.15],'target':[min(x1+11.5,x2-1),y+3.1,z-3.8]}
# Emergency transfer lab: wall-mounted return-air knives & optics service trunk, below fixed roof.
for q in range(4):
 begin('nyx-lab','NYX / filtration de quarantaine '+str(q),60+q*7.7,14,-33.70)
 box(0,4.93,.082,6.70,1.44,.15,12,.12);slats(-.92,4.92,.17,3.67,.90,7,10);mount(1.71,4.89,.18,1.18,.88,2);plaque(1.71,4.96,.21,.97,.38,23);box(0,5.72,.145,6.72,.06,.13,14)
 for j in range(2):pipe([(-3.31,6.11+j*.18,.12),(3.25,6.11+j*.18,.12),(3.37,5.98+j*.18,.12),(3.37,5.54,.12)],.045,2 if j else 10)
 finish()
cams['nyx-lab']={'eye':[70,15.72,-25.1],'target':[67.7,18.55,-33.3]}
# The native trail is exposed alpine scree. Replace only the authored, collidable outcrop positions in their own mesh batch.
def boulder(j,low=False):
 N=12 if low else 16;layers=[(-.83,.56),(-.49,.95),(-.17,.98),(.16,.88),(.44,.67),(.70,.40)];layers=layers[0:2]+layers[3:] if low else layers;line=[];rng=random.Random(510+j)
 for k,(h,r) in enumerate(layers):
  pts=[]
  for i in range(N):
   a=2*pi*i/N+.049*sin(k*.5+j)+.018*sin(i*3.71+j);az=cos(a);bz=sin(a);spl=math.tanh(5*sin(a+1.2*j));ledge=.09*cos(a*2+j)+.045*sin(a*5+j*.7);rad=r*(.96+.12*sin(2*a+.5*j)+.08*cos(4*a+j)+ledge+(.12 if k==2 else -.04)*spl);hh=h+.103*az-.074*bz+.054*sin(3*a+j)+.029*rng.random();pts.append((az*rad+.09*sin(.6*k+j),hh,bz*rad-.031*k))
  line.append(pts)
 face(line[0],15)
 for k in range(len(line)-1):
  for i in range(N):
   ii=(i+1)%N;a,b,c,d=line[k][i],line[k][ii],line[k+1][ii],line[k+1][i];face([a,d,c],15);face([a,c,b],15)
 face(line[-1][::-1],15)
for j in range(3):
 for low in (False,True):
  begin('roc-'+str(j)+('-c' if low else ''),'Schiste alpin / diaclase '+str(j),0,0,0);boulder(j,low);finish()
# Rock variations inherit height, tint, snow cover and locations from native code.
for mid,r in enumerate(D['rocks'][::max(1,len(D['rocks'])//4)]):
 if mid<4:cams['massif-'+str(mid)]={'eye':[r['x']+3.5,r['y']+1.85,r['z']+4.4],'target':[r['x'],r['y']+.28,r['z']]}
exec(compile((src/'large.py').read_text(),'large.py','exec'))
exec(compile((src/'export.py').read_text(),'export.py','exec'))

