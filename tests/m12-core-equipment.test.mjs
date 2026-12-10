import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {CORE_RACKS,buildCollisions,createTraversal} from '../dist/m12-layout.js';
import {createM12CoreEquipment,DIAGNOSTIC_POSITION as D} from '../dist/m12-core-equipment.js';

test('the first core rack presents the real diagnostic drawer, with no glass or box across its face',()=>{
 const root=new T.Group(),rack=CORE_RACKS[0],w=createM12CoreEquipment(T,root,CORE_RACKS);
 assert.equal(w.sites.length,8);
 assert.ok(w.drawCalls<=4&&w.triangles<5800);
 root.updateMatrixWorld(true);
 const pick=(x,y)=>new T.Raycaster(new T.Vector3(x,y,-40.85),new T.Vector3(0,0,-1),0,3).intersectObject(root,true)[0];
 assert.ok(Math.abs(pick(rack.x,rack.y+D.y+.13).point.z-(rack.z+D.z+.0325))<.002);
 assert.ok(Math.abs(pick(rack.x,rack.y+D.y-.077).point.z-(rack.z+D.z+.111+.0175))<.002);
 const empty=CORE_RACKS[2];
 assert.ok(pick(empty.x,1.09).point.z<empty.z-.30,'an empty slot shows the rear metal, not a glass face');
 assert.equal(createTraversal().height(rack.x,rack.z,0,.2),0);
 assert.equal(buildCollisions().filter(o=>o.kind==='baie du noyau').length,8);
 w.dispose();assert.equal(root.children.length,0);
});
