import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {Assembly} from '../dist/geo.js';
import {FLOORS,ROOMS,DOORS,walkSurfaces,createTraversal} from '../dist/m10-layout.js';
import {m10RoomBridgeProfiles,addM10RoomBridgeProfiles} from '../dist/m10-room-bridge-profiles.js';

test('HELIX awnings fit room frontages and avoid the original doors and central signs',()=>{
 const {rooms}=m10RoomBridgeProfiles();
 assert.equal(rooms.length,2);
 assert.notEqual(rooms[0].depth,rooms[1].depth);
 for(const p of rooms){
  const r=ROOMS.find(x=>p.id===x.id),d=DOORS.find(x=>x.id===p.id);
  assert.ok(p.base-.19<r.z2+.1&&p.base+p.depth>r.z2+.5);
  assert.ok(p.folds[0][0]>r.x1&&p.folds.at(-1)[0]<r.x2);
  assert.ok(p.folds.every(([,y])=>y-.24>d.y+d.height));
  for(let x=r.doorX-1.675;x<=r.doorX+1.675;x+=.02){
   const i=p.folds.findIndex(v=>v[0]>=x);
   const [a,b]=p.folds.slice(i-1,i+1);
   const y=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
   assert.ok(y-.24>r.y+4.107);
  }
 }
});

test('both bridge abutments overlap their original decks below the clear walkway',()=>{
 const {join}=m10RoomBridgeProfiles(),b=FLOORS.find(x=>x.id==='liaison-aegis'),q=FLOORS.find(x=>x.id==='quai-aegis');
 assert.ok(join.from<b.x1&&join.to>q.x1);
 assert.ok(join.z1-.036>b.z1&&join.z2+.036<b.z2);
 assert.ok(join.top+.053<b.height);
 assert.ok(join.section.slice(1).every(([x,y],i)=>x>join.section[i][0]&&y+.58<=join.top));
 const t=createTraversal();
 for(let x=30;x<=48;x+=.10)for(const z of [-55.5,-54,-52.5]){
  assert.ok(walkSurfaces(x,z).some(f=>f.height===12));
  assert.equal(t.height(x,z),12);
 }
});

test('the three visual structures use valid triangles and the four existing material batches',()=>{
 const mats=Object.fromEntries(['steel','frost','dark','seal'].map(k=>[k,new T.MeshStandardMaterial()]));
 const batch=new Assembly(),root=new T.Group();
 assert.equal(addM10RoomBridgeProfiles(T,batch,mats),3);
 const meshes=batch.build(root);
 assert.equal(meshes.length,4);
 let tris=0;
 for(const {geometry:g} of meshes){
  const positions=g.attributes.position.array,normals=g.attributes.normal.array;
  assert.ok([...positions,...normals].every(Number.isFinite));
  for(let i=0;i<normals.length;i+=3)assert.ok(Math.hypot(...normals.slice(i,i+3))>.99);
  tris+=(g.index?.count??g.attributes.position.count)/3;
 }
 assert.ok(tris>120&&tris<=400,tris);
});
