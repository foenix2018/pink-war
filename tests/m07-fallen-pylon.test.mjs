import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {terrainHeight} from '../dist/foret.js';
import {buildCollisions,ENCOUNTERS} from '../dist/m07-layout.js';
import {m07PylonCollision,pylonFootPoint} from '../dist/m07-fallen-pylon.js';
import {shotIntersection} from '../dist/world-collision.js';
test('Blender trellis is complete, hollow and has few material batches',()=>{
 const b=readFileSync(new URL('../dist/assets/m07-pylon/pylone-tombe.glb',import.meta.url));
 assert.equal(b.toString('ascii',0,4),'glTF');assert.ok(b.length<300000);
 const j=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
 assert.match(j.asset.generator,/Blender/);
 assert.equal(j.materials.length,5);
 assert.equal(j.meshes.flatMap(m=>m.primitives).length,5);
});
test('trellis bays admit clear rays between beams, and bases stay by the actual terrain',()=>{
 const z=m07PylonCollision(terrainHeight);
 assert.equal(z.bodies.length,7);
 const hits=[];
 for(let i=0;i<76;i++){
  const u=-10.3+i*.274;
  const a=pylonFootPoint(u,4,0,terrainHeight),b=pylonFootPoint(u,-.25,0,terrainHeight);
  hits.push(shotIntersection(a,b,z.shot));
 }
 assert.ok(hits.filter(h=>h!==null).length>3);
 assert.ok(hits.filter(h=>h===null).length>9);
 for(const p of z.bodies){assert.ok(p.y<terrainHeight(p.x,p.z)&&p.top>terrainHeight(p.x,p.z));}
});
test('no encounter spawn was placed inside the actual fallen landmark',()=>{
 const boxes=buildCollisions().filter(o=>o.kind==='pylon');
 assert.equal(boxes.length,7);
 for(const box of boxes)for(const e of Object.values(ENCOUNTERS))for(const u of e.units){
  const dx=u.x-box.x,dz=u.z-box.z,c=Math.cos(box.yaw),s=Math.sin(box.yaw);
  assert.ok(Math.abs(dx*c-dz*s)>box.hx+.85||Math.abs(dx*s+dz*c)>box.hz+.85);
 }
});
