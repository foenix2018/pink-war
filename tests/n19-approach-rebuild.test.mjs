import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m19-layout.js';
import {addM19Approach,m19ApproachColliders,m19ApproachGateCollider} from '../dist/m19-approach-rebuild.js';

test('canonical spawn, pickup, combat and physical-use points remain outside the new approach structures',()=>{
 const cols=[...m19ApproachColliders(L.FLOORS),m19ApproachGateCollider(L.FLOORS)];
 const points=[L.START,...L.INTERACTIONS,...L.objectiveStations(),...L.SUPPLIES,...Object.values(L.ENCOUNTERS).flat()];
 for(const p of points)for(const c of cols){
  if(Math.abs(p.x-c.x)>=c.hx+.45||Math.abs(p.z-c.z)>=c.hz+.45||p.y+1.85<=c.y||p.y>=c.y+c.height)continue;
  assert.fail(c.id+' overlaps '+(p.id??p.form??p.x));
 }
 const leaf=cols.at(-1),rails=cols.filter(c=>c.id.startsWith('m19-approach-gate-haunch-'));
 assert.ok(leaf.x>L.FLOORS[2].x+18&&leaf.x<L.FLOORS[2].x2);
 assert.ok(rails.every(c=>Math.abs(c.z-leaf.z)-c.hz>=leaf.hz-.01));
 const wagon=cols.filter(c=>c.id.includes('wagon')),floor=wagon.find(c=>c.id.endsWith('-deck'));
 assert.ok(!wagon.some(c=>c.x>floor.x&&Math.abs(c.z-floor.z)<c.hz&&c.y<14));
});

test('three sectors feed bounded instanced scenery and a separate, smoothly opening Alpha leaf',()=>{
 const root=new T.Group(),mats=Object.fromEntries(['dark','steel','rust','redPaint','warm'].map(k=>[k,new T.MeshStandardMaterial()]));
 const ops=[],record=(...args)=>{assert.ok(args.filter(x=>typeof x==='number').every(Number.isFinite));ops.push(args);};
 const a=addM19Approach({T,L,root,box:record,beam:record,inst:record,mats,compact:true});
 assert.equal(a.stats.zones,3);assert.equal(a.stats.viaductPiers,4);assert.equal(a.stats.accessibleWagons,1);
 assert.equal(a.stats.breachedBunkers,2);assert.equal(a.stats.watchTowers,2);
 assert.ok(ops.length>190&&ops.length<580);
 const leaf=root.getObjectByName('N19 / Porte ferroviaire Alpha / vantail'),y0=leaf.position.y;
 a.markDone('s1-1',true);a.update(1,.3);assert.equal(leaf.position.y,y0);
 a.markDone('s2-1');a.update(2,.3);assert.ok(leaf.position.y>y0&&leaf.position.y<y0+5.08);
 a.update(3,.8);assert.ok(leaf.position.y-y0>5.04);
 a.markDone('s2-1',false);a.update(4,1.12);assert.equal(leaf.position.y,y0);
 a.dispose();assert.equal(root.children.length,0);
});
