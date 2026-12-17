"""Decode the packed GLB and check rail/brush clearances and string geometry."""
import gzip,json,math,re,struct,sys
from pathlib import Path
KEYS={'pressPaint','steel','plate','oxidised','dark','grease','ledYellow'}
LIMITS=((14.37,10.736,19.76),(17.63,11.69,24.24))
for name in sys.argv[1:]:
 p=Path(name);data=gzip.decompress(p.read_bytes()) if p.suffix=='.gz' else p.read_bytes()
 magic,vers,size,nbytes,kind=struct.unpack_from('<4sIIII',data)
 assert (magic,vers,size,kind)==(b'glTF',2,len(data),0x4e4f534a)
 g=json.loads(data[20:20+nbytes])
 blen, btype=struct.unpack_from('<II',data,20+nbytes)
 assert btype==0x004e4942
 b=data[28+nbytes:]
 slots=[]; tris=0; positions={}
 for node in g['nodes']:
  match=re.fullmatch(r'CraneTrolley0_(solid|detail)_(\w+)',node['name']); assert match,node['name']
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
   for i in range(v['count']):
    pos=struct.unpack_from('<fff',b,offset+i*stride)
    positions.setdefault((kind,label),[]).append(tuple(q+a for q,a in zip(pos,t)))
   inds=g['accessors'][prim['indices']]['count'];assert inds%3==0
   tris+=inds//3
 assert {mat for _,mat in slots}==KEYS, slots
 if 'compact' in name: assert not any(k=='detail' for k,m in slots)
 all_pos=[pos for both in positions.values() for pos in both]
 mins=[min(v[i] for v in all_pos) for i in range(3)]
 maxes=[max(v[i] for v in all_pos) for i in range(3)]
 for a,z,l,r in zip(mins,maxes,*LIMITS):assert l-.001<=a<z<=r+.001,(mins,maxes)
 wheels=[]
 for z in (20,24):
  normal=1 if z==20 else -1
  for x in (14.985,17.015):
   wheel=[v for v in positions['solid','steel'] if abs(v[0]-x)<.280 and .140<normal*(v[2]-z)<.235]
   assert len(set(wheel))>=40
   bottom=min(v[1] for v in wheel)
   assert abs(bottom-11.06)<.00001
   wheels.append([x,z,round(bottom,6)])
  # No carriage vertex pierces the occupied tracks between the tip and top
  # of the runway flat; and no mesh lies in its bracing plane above the rail.
  assert not [v for v in all_pos if abs(v[2]-z)<.24-.0001 and 10.539<v[1]<11.06-.0001]
  assert not [v for v in all_pos if abs(v[2]-z)<.12-.0001 and v[1]>=11.06]
 z0=21.915
 guiding_y=(10.7405,10.7835)
 # A regular 18-gon interior with R=.178 has an apothem .1753 m. Prove the
 # worst-case sway of the top of the original dynamic hanger fits with slack.
 guide=[v for v in positions['solid','steel'] if abs(v[0]-16)<.21 and abs(v[2]-z0)<.21 and guiding_y[0]-.0001<=v[1]<=guiding_y[1]+.0001]
 assert len(set(guide))>=30
 bore=min(math.hypot(v[0]-16,v[2]-z0) for v in guide)*math.cos(math.pi/18)
 needed=3*math.sin(.025)+.1
 assert bore>needed,(bore,needed)
 assert mins[1]>10.73 and guiding_y[0]<10.75<guiding_y[1]
 print(json.dumps({'file':p.name,'bytes':p.stat().st_size,'bounds':[mins,maxes],'nodes':len(g['nodes']),'triangles':tris,'materials':slots,'wheel_contacts':wheels,'min_clearance_hanger_mm':round((bore-needed)*1000,3)},ensure_ascii=False))
