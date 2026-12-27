"""Blender background: blender -b -P repair_landing.py -- input.bin.gz output.bin.gz [source.blend].
Extend the Blender-authored guard, reusing real baked objects/vertex lighting from the same landing.
Works on a couloir whose props have already been relocated. No work on other rooms or colliders."""
import sys,gzip,struct,json,pathlib,bpy,numpy as np
from mathutils import Matrix
src,dst,*blend=map(pathlib.Path,sys.argv[sys.argv.index('--')+1:]); raw=gzip.decompress(src.read_bytes()); assert raw[:4]==b'PW18'
n=struct.unpack_from('<I',raw,4)[0]; h=json.loads(raw[8:8+n]); buf=raw[8+n:]; lo=np.array(h['lo']);ext=np.array(h['ext'])
attrs={'p':('<u2',3),'n':('i1',3),'a':('u1',1),'c':('u1',3),'i':('<u4',1),'l':('<u2',2),'u':('<f4',2),'c2':('u1',3)}
# Detect a rebake or incompatible group ordering before touching an output file.
expected={7:('plan',.375,.5),8:('detail',.375,.5),10:('detail',.375,.75),18:('plan',.625,.25),19:('detail',.625,.25)}
for gid,descriptor in expected.items():
 g=h['groups'][gid]
 assert g.get('role')=='metal' and (g['t'],g['r'],g['m'])==descriptor,('couloir material layout changed',gid)
parts={};added=[]; bpy.ops.wm.read_factory_settings(use_empty=True)
def cha(k,g):
 d,m=attrs[k]; count=g['ni'] if k=='i' else g['nv']
 return np.frombuffer(buf,d,count*m,offset=g[k]).reshape(count,m)
def pos(j):
 g=h['groups'][j]; p=cha('p',g)*ext/65535+lo;i=cha('i',g).reshape(-1,3)
 return p,i,p[i]
# Y-up authored coordinates ↔ Z-up Blender
def b3(p): return np.stack((p[:,0],-p[:,2],p[:,1]),axis=1)
def y3(p): return np.stack((p[:,0],p[:,2],-p[:,1]),axis=1)
def duplicate(name,j,select,sourcePivot,targetPivot,scale=1):
 g=h['groups'][j];p,i,P=pos(j); mask=(abs(P[:,:,0]-19.88)<.075).all(1)&((P[:,:,1]>-9.212)&(P[:,:,1]<-8.08)&(P[:,:,2]>=41.59)&(P[:,:,2]<44.966)).all(1)&select(P)
 ix=i[mask]; assert len(ix),name
 unique,inv=np.unique(ix,return_inverse=True); iv=inv.reshape(-1,3)
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(b3(p[unique]).tolist(),[],iv.tolist());mesh.update()
 ob=bpy.data.objects.new(name,mesh);bpy.context.scene.collection.objects.link(ob)
 mat=bpy.data.materials.get('AEGIS · '+str(j)) or bpy.data.materials.new('AEGIS · '+str(j));mat.diffuse_color=(.21,.245,.26,1) if j in (7,8,10) else (.27,.30,.275,1);ob.data.materials.append(mat)
 M=Matrix.Translation((0,-targetPivot,0)) @ Matrix.Diagonal((1,scale,1,1)) @ Matrix.Translation((0,sourcePivot,0))
 mesh.transform(M); v=np.zeros(len(unique)*3,np.float32);mesh.vertices.foreach_get('co',v);q=y3(v.reshape(-1,3))
 assert np.all(q[:,2]>=44.89) and np.all(q[:,2]<=50.709),(name,q.min(0),q.max(0))
 attr={k:cha(k,g)[unique].copy() for k in attrs if k!='i' and k in g};attr['p']=np.rint((q-lo)/ext*65535).astype('<u2')
 nn=attr['n'].astype(float);nn[:,2]/=scale;nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1.e-6);attr['n']=np.rint(nn*127).astype('i1');attr['i']=iv.astype('<u4').reshape(-1,1)
 parts.setdefault(j,[]).append(attr);added.append((name,len(ix)))
# Refuse an updated or already repaired base (including runs with vegetation/sandbags edited).
p,i,P=pos(7); test=(abs(P[:,:,0]-19.88)<.075).all(1)&(P[:,:,2].min(1)>44.86)&(P[:,:,2].max(1)>50.5)&(P[:,:,1].min(1)>-9.21);assert not test.any(),'rail already present'
long=lambda P:np.ptp(P[:,:,2],axis=1)>.25
duplicate('01 • Lisses et plinthe / faces',7,long,41.6,44.9,5.8/3.3)
duplicate('02 • Plinthe / chants',8,long,41.6,44.9,5.8/3.3)
for idx,z in enumerate([46.35,47.80,49.25]):
 duplicate('03 • Montant, platine et colliers '+str(idx+1),8,lambda P:((P[:,:,2]>=43.18)&(P[:,:,2]<=43.32)).all(1),43.25,z)
# Same two closed panels as the adjoining recovered-metal rail; two open bays retain sightlines.
for idx,start in enumerate([44.9,47.8]):
 for j,m in [(10,'Rivets'),(18,'Tôle'),(19,'Chants')]:
  duplicate(f'04 • {m} / travée {idx*2+1}',j,lambda P:(P[:,:,2]>43.27).all(1),43.25,start,1.45/1.62)
assert [v for _,v in added]==[52,162,214,214,214,80,4,64,80,4,64], 'source guard changed: review the landing again'
base=bytearray();align=lambda:(base.extend(b'\0'*(-len(base)%4)))
# Preserve every original vertex/face/attribute and append only to the same groups.
for j,g in enumerate(h['groups']):
 old={k:cha(k,g) for k in attrs if k in g}; patches=parts.get(j,[]); off=g['nv']
 for a in patches:a['i']+=off;off+=len(a['p'])
 for k,v in old.items():
  align();g[k]=len(base);base.extend(v.tobytes());[base.extend(a[k].tobytes()) for a in patches]
 g['nv']=off;g['ni']+=sum(len(a['i']) for a in patches)
align(); head=json.dumps(h,separators=(',',':'),ensure_ascii=True).encode();head+=b' '*(-len(head)%4)
dst.parent.mkdir(parents=True,exist_ok=True); dst.write_bytes(gzip.compress(b'PW18'+struct.pack('<I',len(head))+head+base,compresslevel=9,mtime=0))
if blend:
 bpy.context.scene.unit_settings.system='METRIC';bpy.ops.wm.save_as_mainfile(filepath=str(blend[0].resolve()))
print(json.dumps({'triangles_added':sum(v for _,v in added),'objects':added,'source_bytes':src.stat().st_size,'output_bytes':dst.stat().st_size},ensure_ascii=False))
