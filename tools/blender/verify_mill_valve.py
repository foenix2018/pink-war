"""Geometry validation independent of Blender/Three: decode and clip each triangle."""
import gzip,json,re,struct,sys
from pathlib import Path
KEYS={'WinchSteel','WinchCast','WinchPaint','WinchConcrete','WinchCable','WinchGrease','WinchOxide'}
LIMITS=((7.95,2.50,-23.580),(9.15,4.0,-23.340))
X,Y=8.55,2.3773099917993754
# Conservative box, copied from the original .72 x 1.12 piece, 0.60 scale.
CONTROL=(X-.216,Y+.934,-23.61,X+.216,Y+1.606,-23.4395)

def clip_axis(poly,axis,coord,sign):
 out=[]
 if not poly:return out
 last=poly[-1];delta=sign*(last[axis]-coord)
 for curr in poly:
  c=sign*(curr[axis]-coord)
  if (c>=0)!=(delta>=0):
   t=delta/(delta-c)
   out.append(tuple(a+(b-a)*t for a,b in zip(last,curr)))
  if c>=0:out.append(curr)
  last=curr;delta=c
 return out

def in_control_volume(poly):
 for axis in range(3):
  poly=clip_axis(poly,axis,CONTROL[axis],1)
  poly=clip_axis(poly,axis,CONTROL[axis+3],-1)
 return bool(poly)

def verify(name):
 p=Path(name)
 data=gzip.decompress(p.read_bytes()) if p.suffix=='.gz' else p.read_bytes()
 magic,vers,size,nbytes,kind=struct.unpack_from('<4sIIII',data)
 assert (magic,vers,size,kind)==(b'glTF',2,len(data),0x4e4f534a)
 g=json.loads(data[20:20+nbytes])
 blen,btype=struct.unpack_from('<II',data,20+nbytes)
 assert btype==0x004e4942
 b=data[28+nbytes:]
 slots=[]; tris=0; positions={}
 for node in g['nodes']:
  match=re.fullmatch(r'MillValve0_(solid|detail)_(\w+)',node['name']); assert match,node['name']
  kind,label=match.groups(); assert label in KEYS
  slots.append((kind,label))
  assert 'rotation' not in node and 'scale' not in node and 'matrix' not in node,node
  t=node.get('translation',[0,0,0]); assert len(t)==3
  for prim in g['meshes'][node['mesh']]['primitives']:
   assert g['materials'][prim['material']]['name']==label
   v=g['accessors'][prim['attributes']['POSITION']]
   bind=g['bufferViews'][v['bufferView']]
   assert v['componentType']==5126 and v['type']=='VEC3'
   offset=bind.get('byteOffset',0)+v.get('byteOffset',0)
   stride=bind.get('byteStride',12)
   pos=[tuple(q+a for q,a in zip(struct.unpack_from('<fff',b,offset+i*stride),t)) for i in range(v['count'])]
   positions.setdefault((kind,label),[]).extend(pos)
   ia=g['accessors'][prim['indices']];inds=ia['count'];assert inds%3==0
   tris+=inds//3
   iw=g['bufferViews'][ia['bufferView']]
   ioff=iw.get('byteOffset',0)+ia.get('byteOffset',0)
   fmt={5121:'B',5123:'H',5125:'I'}[ia['componentType']]
   indices=struct.unpack_from('<'+fmt*inds,b,ioff)
   for i in range(0,len(indices),3):
    verts=[pos[j] for j in indices[i:i+3]]
    assert not in_control_volume(verts),(node['name'],verts)
 assert {mat for _,mat in slots}==KEYS,slots
 if 'compact' in name:
  assert not any(k=='detail' for k,m in slots)
  assert tris<2500 and p.stat().st_size<40000
 all_pos=[pos for both in positions.values() for pos in both]
 mins=[min(v[i] for v in all_pos) for i in range(3)]
 maxes=[max(v[i] for v in all_pos) for i in range(3)]
 for a,z,l,r in zip(mins,maxes,*LIMITS):assert l-.001<=a<z<=r+.001,(mins,maxes)
 back=[v for v in positions['solid','WinchPaint'] if abs(v[0]-X)<.25 and abs(v[1]-(Y+1.27))<.26]
 assert min(v[2] for v in back)>-23.4395 and min(v[2] for v in back)<-23.434
 ports_left=[v for v in positions['solid','WinchSteel'] if v[0]<X-.44 and v[2]>-23.4]
 ports_right=[v for v in positions['solid','WinchSteel'] if v[0]>X+.44 and v[2]>-23.4]
 assert len(ports_left)>=6 and len(ports_right)>=6
 return {'file':p.name,'bytes':p.stat().st_size,'bounds':[mins,maxes],'groups':len(g['nodes']),'triangles':tris,
         'materials':slots,'triangles_in_original_command_volume':0,'raccords_encastres':2,
         'projection_max_mm':round((-23.4-mins[2])*1000,3),'recul_axe_interaction_mm':round((mins[2]-(-24.8))*1000,3)}

for name in sys.argv[1:]:
 print(json.dumps(verify(name),ensure_ascii=False))
