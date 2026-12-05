import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {M11_ROOM_FITOUTS,M11_EXTERNAL_FITOUTS,attachM11RoomFitouts,createM11FitoutKit} from '../dist/m11-room-fitouts.js';
import * as L from '../dist/m11-layout.js';

function probe(low){
 const plan=L.midChapterSpaces(),groups=new Map();let rows=[];
 const include=(geometry,at,rot=[0,0,0])=>{if(rot.some(x=>x))geometry.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)));geometry.translate(...at).computeBoundingBox();rows.push(geometry.boundingBox.clone());geometry.dispose();};
 const kit={
  sector(label){rows=[];groups.set(label.split(' / ')[1],rows);},
  add(g,m,p,r){include(g,p,r);},
  box(p,d,m,yaw){include(new T.BoxGeometry(...d),p,[0,yaw||0,0]);},
  cylinder(p,r,h,m,rot){include(new T.CylinderGeometry(r,r,h,8),p,rot);},
  rod(a,b,r){const min=new T.Vector3(...a).min(new T.Vector3(...b)).addScalar(-r),max=new T.Vector3(...a).max(new T.Vector3(...b)).addScalar(r);rows.push(new T.Box3(min,max));}
 };
 const result=attachM11RoomFitouts(T,kit,plan,{low});
 return {plan,groups,result};
}
test('four authored M11 service rooms have four fitted purposes and two exterior zones are recorded',()=>{
 assert.deepEqual(Object.keys(M11_ROOM_FITOUTS),['helix','civils','controle','barrage']);
 assert.deepEqual(probe(true).result.map(x=>x.id),['helix','civils','controle','barrage','acces','aegis']);
});
for(const low of [true,false])test('M11 furniture stays in its original footprint and support envelope '+(low?'Bas':'Normal'),()=>{
 const {plan,groups}=probe(low);
 for(const p of plan.furniture){
  const boxes=groups.get(p.room);assert.ok(boxes?.length>15,p.room);
  const a=boxes.reduce((s,b)=>s.union(b),new T.Box3());
  assert.ok(a.min.x >= p.x-p.w/2-.022 && a.max.x <= p.x+p.w/2+.022,p.room+' depth '+[a.min.x,a.max.x]);
  assert.ok(a.min.z >= p.z-p.d/2-.022 && a.max.z <= p.z+p.d/2+.022,p.room+' width');
  assert.ok(a.min.y>=p.y-.006&&a.max.y<=p.y+p.h+.008,p.room+' height '+a.max.y);
  assert.ok(a.min.y<=p.y+.01,p.room+' seated');
  const room=plan.shelters.find(r=>r.room===p.room),plane=room.x+room.w/2-.12;
  const fixtures=groups.get('mur-'+p.room).reduce((s,b)=>s.union(b),new T.Box3());
  assert.ok(fixtures.min.x>plane-.31 && fixtures.max.x>=plane,p.room+' anchored to wall');
 }
 for(const p of M11_EXTERNAL_FITOUTS){
  const boxes=groups.get(p.id),a=boxes.reduce((s,b)=>s.union(b),new T.Box3());
  assert.ok(a.max.y<=p.y+.11,'flush '+p.id);
  const floor=L.walkSurfaces(p.x,p.z);assert.equal(floor.some(f=>Math.abs(f.height-p.y)<.003),true);
 }
});

test('compact room build stays lightweight and can be torn down independently from the city',()=>{
 const root=new T.Group();
 const light=new Set(['blue','pink','warm','white','green','red']);
 const names=['steel','edge','paint','gold','rust','dark','rubber','coldglass','warmglass','line','olive','paintRed','white','red','blue','pink','warm','green'];
 const M=Object.fromEntries(names.map(n=>[n,light.has(n)&&n!=='white'?new T.MeshBasicMaterial({color:0xe2ad95}):new T.MeshStandardMaterial({color:0x9ea5a8})]));
 const kit=createM11FitoutKit(T,root,M,{low:true});
 attachM11RoomFitouts(T,kit,L.midChapterSpaces(),{low:true});kit.finish();
 const stats=kit.stats();
 assert.ok(stats.triangles<6400,stats.triangles);
 assert.ok(stats.batchCount<=19,stats.batchCount);
 kit.update(new T.Vector3(-69,4,43));kit.dispose();
 assert.equal(root.children.length,0);
 for(const m of Object.values(M))m.dispose();
});
