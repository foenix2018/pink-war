"""GLB verification: materials, envelope, mounted command and whole cable."""
import gzip,json,math,re,struct,sys
from pathlib import Path
KEYS={'WinchSteel','WinchCast','WinchPaint','WinchConcrete','WinchCable','WinchGrease','WinchOxide'}
LIMITS=((-14.64,1.95,7.020),(-13.36,3.590084,7.880))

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
 cable=None
 for node in g['nodes']:
  match=re.fullmatch(r'FordWinch0_(solid|detail)_(\w+)',node['name']); assert match,node['name']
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
   if label=='WinchCable':
    iw=g['bufferViews'][ia['bufferView']]
    ioff=iw.get('byteOffset',0)+ia.get('byteOffset',0)
    fmt={5121:'B',5123:'H',5125:'I'}[ia['componentType']]
    cable=pos,struct.unpack_from('<'+fmt*inds,b,ioff)
 assert {mat for _,mat in slots}==KEYS,slots
 if 'compact' in name: assert not any(k=='detail' for k,m in slots)
 all_pos=[pos for both in positions.values() for pos in both]
 mins=[min(v[i] for v in all_pos) for i in range(3)]
 maxes=[max(v[i] for v in all_pos) for i in range(3)]
 for a,z,l,r in zip(mins,maxes,*LIMITS):assert l-.001<=a<z<=r+.001,(mins,maxes)
 paint=positions['solid','WinchPaint']; station=2.7766467415020355
 interface=[(x,y,z) for x,y,z in paint if abs(x+14)<.21 and abs(y-station)<.165 and 7.870<=z<=7.880]
 assert len(interface)>=4
 assert min(v[0] for v in interface)<-14.19
 assert max(v[0] for v in interface)>-13.81
 assert min(v[1] for v in interface)<station-.134
 assert max(v[1] for v in interface)>station+.134
 # glTF may split normal/UV seams. Match them by position to verify the whole
 # winding, fairlead tail and pressed cable termination are one cable mesh.
 verts,indices=cable
 keys=[tuple(round(x,6) for x in v) for v in verts]
 adj={k:set() for k in keys}
 for i in range(0,len(indices),3):
  v0,v1,v2=(keys[j] for j in indices[i:i+3])
  adj[v0].update((v1,v2));adj[v1].update((v2,v0));adj[v2].update((v0,v1))
 seen=set();todo=[keys[0]]
 while todo:
  curr=todo.pop()
  if curr in seen:continue
  seen.add(curr);todo.extend(adj[curr]-seen)
 assert len(seen)==len(adj) and len(verts)>=300,(len(seen),len(adj))
 foundations=positions['solid','WinchConcrete']
 assert len({(x<-14,z<7.45) for x,y,z in foundations if y<2.08})==4
 assert max(v[1] for v in foundations)>2.143
 return {'file':p.name,'bytes':p.stat().st_size,'bounds':[mins,maxes],'groups':len(g['nodes']),'triangles':tris,
         'materials':slots,'cable_connected_vertices':len(seen),'control_contact_z':round(max(v[2] for v in interface),6),'foundations':4}

for name in sys.argv[1:]:
 print(json.dumps(verify(name),ensure_ascii=False))
