"""Atelier Astra. Tracés développés en mm sur une coque ou un membre du rig natif."""
from math import *
import bpy, bmesh, os, sys
from mathutils import Vector
from mathutils.geometry import tessellate_polygon
from collections import defaultdict
C='Porcelaine'; W='Biseau'; S='Cendre'; D='Graphite'; K='Soufflet'; M='Titane'; B='Joint'; R='Rubis'; G='Or'; V='Visiere'; A='Ambre'; H='Laiton'
colors={C:'d3c5b6',W:'ede1d1',S:'97877e',D:'383438',K:'211e24',M:'685f59',B:'110f13',R:'ffffff',G:'ffb916',V:'8f4706',A:'713500',H:'bba486'}
parts=defaultdict(lambda:[[],[],[]])
bone='Head';title='01 • heaume';sg=1
def bind(b,t,side=1):
 global bone,title,sg
 bone=b;title=t;sg=side
def emit(v,f,mat):
 p,q,m=parts[(bone,title)]
 base=len(p);p.extend((sg*x*1,z,y) for x,y,z in v)
 for face in f:
  q.append([base+i for i in face]);m.append(mat)
def stitch(rings,mats,cap=True,loop=True):
 n=len(rings[0]);f=[];m=[]
 for j in range(len(rings)-1):
  for i in range(n if loop else n-1):
   a=j*n+i;b=j*n+(i+1)%n;f.append([a,b,b+n,a+n]);m.append(mats[j])
 if cap:
  k=(len(rings)-1)*n;f.extend([list(range(n-1,-1,-1)),[k+i for i in range(n)]]);m.extend([mats[0],mats[-1]])
 v,q,w=parts[(bone,title)];off=len(v);v.extend((sg*x*1,z,y) for ring in rings for x,y,z in ring);q.extend([[off+i for i in face] for face in f]);w.extend(m)
def mix(rows,y):
 if y<=rows[0][0]:return rows[0][1:]
 for lo,hi in zip(rows,rows[1:]):
  if y<=hi[0]:
   t=(y-lo[0])/(hi[0]-lo[0]);return [a+(b-a)*t for a,b in zip(lo[1:],hi[1:])]
 return rows[-1][1:]
def surface(rows,r,angle=0,exp=1):
 # Développé cylindrique. Les sections sont superelliptiques aux pieds et au thorax.
 def pt(u,y,h=0):
  a=u/r+angle;x,z,w,d=mix(rows,y);l=(abs(sin(a))**(2/exp)+abs(cos(a))**(2/exp))**(-exp/2)
  return Vector((x+(w*l+h)*sin(a),y,z-(d*l+h)*cos(a)))
 return pt
def wrap(f,u=0,y=0,h=0,s=1):return lambda x,v,d=0:f(u+s*x,v+y,h+d)
def hull(rows,m,r=100,n=24,exp=1):
 f=surface(rows,r,exp=exp)
 stitch([[f(2*pi*r*i/n,row[0])for i in range(n)]for row in rows],m if type(m)==list else [m]*(len(rows)-1))
 return f
def formed(f,a,b,m,delta=0,n=12):
 # Fermeture des calottes ou plages entre deux lignes de section.
 stitch([[f(i*2*pi*a[0]/n,y,h+delta)for i in range(n)]for y,h in b],m if type(m)==list else [m]*(len(b)-1))
def collar(f,r,y,depth,h,m=D,n=24):
 k=min(2.4,depth*.23)
 formed(f,[r],[(y,-4),(y,h-k),(y+k,h),(y+depth-k,h),(y+depth,h-k),(y+depth,-4)],[B,m,m,m,B],n=n)
def bevel(poly,b):
 area=sum(a.x*c.y-a.y*c.x for a,c in zip(poly,poly[1:]+poly[:1]))
 q=[]
 for i,p in enumerate(poly):
  e=p-poly[i-1];g=poly[(i+1)%len(poly)]-p
  d=min(b,e.length*.32,g.length*.32);e.normalize();g.normalize()
  v=(e+g)*(d*(1 if area>0 else -1)/max(.6,1+e.dot(g)))
  q.append(p+Vector((-v.y,v.x)))
 return q
def plate(f,xy,m=C,h=9,b=2.2,base=-3,edge=None,side=None,step=25):
 if bone!="Head":step=max(step,37)
 # La peau extérieure est tessellée avant l'enroulement, y compris les panneaux concaves.
 p=[Vector((x,y))for x,y in xy];q=bevel(p,b)
 edge=edge or (W if m==C else m);side=side or (S if m==C else m)
 def top(t):return f(t.x,t.y,h)
 def cuts(a,c):
  split={0.,1.}
  for i in [0,1]:
   l,r=sorted((a[i],c[i]))
   if r-l>.001:
    for j in range(floor(l/step)+1,ceil(r/step)):
     k=(step*j-a[i])/(c[i]-a[i])
     if .00001<k<.99999:split.add(k)
  return sorted(split)
 for i,a in enumerate(p):
  j=(i+1)%len(p);c=p[j]
  knots=cuts(q[i],q[j])
  for u,v in zip(knots,knots[1:]):
   x=a.lerp(c,u);y=a.lerp(c,v);l=q[i].lerp(q[j],u);r=q[i].lerp(q[j],v)
   def at(w,z):return f(w.x,w.y,z)
   e,d=at(x,h-b*.78),at(y,h-b*.78)
   emit([at(x,base),at(y,base),d,e],[[0,1,2,3]],side)
   emit([e,d,top(r),top(l)],[[0,1,2,3]],edge)
 def clip(poly,i,t,g):
  dst=[]
  for a,c in zip(poly,poly[1:]+poly[:1]):
   if g*(a[i]-t)>=0:dst.append(a)
   if (a[i]-t)*(c[i]-t)<0:dst.append(a.lerp(c,(t-a[i])/(c[i]-a[i])))
  return dst
 def split(poly,i):
  if len(poly)<3:return
  if i==2:
   v=list(map(top,poly))
   emit(v,[list(t)for t in tessellate_polygon([poly])],m)
   return
  lo=floor(min(a[i]for a in poly)/step);hi=ceil(max(a[i]for a in poly)/step)
  for j in range(lo,hi):
   split(clip(clip(poly,i,j*step,1),i,(j+1)*step,-1),i+1)
 split(q,0)
def rect(f,x,y,w,l,m,h,b=1,c=2,tilt=0,**kw):
 c=min(c,w*.35,l*.35);w/=2;l/=2
 plate(f,[(x+u*cos(tilt)-v*sin(tilt),y+u*sin(tilt)+v*cos(tilt))for u,v in [(-w+c,l),(w-c,l),(w,l-c),(w,-l+c),(w-c,-l),(-w+c,-l),(-w,-l+c),(-w,l-c)]],m,h,b,**kw)
def disc(f,x,y,profile,mats,n=16):
 stitch([[f(x+r*cos(a*tau/n),y+r*sin(a*tau/n),h)for a in range(n)]for r,h in profile],mats)
def bolt(f,x,y,h,r=3):
 disc(f,x,y,[(r,h-.6),(r,h+.35),(r*.63,h+.74),(r*.46,h+.5)],[B,M,D],8)
def led(f,x,y,w,l,h,angle=0,col=R):
 rect(f,x,y,w+5,l+6,B,h+1,.75,1.8,angle);rect(f,x,y,w,l,col,h+2,.65,.95,angle,base=h)
def both():
 for s in [-1,1]:yield s,'Left' if s<0 else 'Right'
def finish():
 mats={}
 for k,c in colors.items():
  ma=bpy.data.materials.new('Astra · '+k);ma.use_nodes=True
  bs=ma.node_tree.nodes.get('Principled BSDF')
  rgb=[(int(c[i:i+2],16)/255)**2.2 for i in [0,2,4]]+[1]
  ma.diffuse_color=rgb;bs.inputs['Base Color'].default_value=rgb
  bs.inputs['Metallic'].default_value=.73 if k in [M,S,V,H]else .24 if k in [C,W,D] else .06
  bs.inputs['Roughness'].default_value=.12 if k==V else .42 if k in [C,S,D] else .33
  if k in [R,G]:
   bs.inputs['Emission Color'].default_value=rgb;bs.inputs['Emission Strength'].default_value=2.1
  mats[k]=ma
 groups={};out=[]
 for (bn,name),(p,f,m) in parts.items():
  if bn not in groups:
   col=bpy.data.collections.new(bn);bpy.context.scene.collection.children.link(col);groups[bn]=col
  me=bpy.data.meshes.new(name);me.from_pydata([tuple(a*.001 for a in v)for v in p],[],f)
  keys=list(dict.fromkeys(m))
  for k in keys:me.materials.append(mats[k])
  for poly,k in zip(me.polygons,m):poly.material_index=keys.index(k)
  bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.00002)
  bmesh.ops.dissolve_degenerate(bm,edges=bm.edges[:],dist=.000002)
  bmesh.ops.triangulate(bm,faces=bm.faces[:],quad_method='BEAUTY',ngon_method='BEAUTY')
  bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
  bm.normal_update()
  # Faces libres des plaques : l'extérieur s'éloigne de l'axe du membre.
  for face in bm.faces:face.smooth=True
  for e in bm.edges:e.smooth=e.is_manifold and e.calc_face_angle(0)<.62 and e.link_faces[0].material_index==e.link_faces[1].material_index
  bm.to_mesh(me);bm.free();me.update()
  ob=bpy.data.objects.new(name,me);groups[bn].objects.link(ob);ob['os']=bn
  out.append((ob,keys))
 return out
