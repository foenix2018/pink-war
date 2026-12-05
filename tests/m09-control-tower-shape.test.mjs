import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {DATA} from '../dist/m09-data.js';
import {gardenTowerPoint,shapeGardenControlTower} from '../dist/m09-control-tower-shape.js';
test('the tower tapers and leans on its existing base, leaving the consoles and neighboring domes alone',()=>{
 const b=DATA.colliders.find(p=>p.kind==='bâtiment ORDRE');
 assert.equal(gardenTowerPoint(b.x,b.y+b.height,b.z),null);
 assert.equal(gardenTowerPoint(94,66.63,-85),null);
 assert.equal(gardenTowerPoint(0,42,-20),null);
 const left=gardenTowerPoint(74,84,-85),right=gardenTowerPoint(94,84,-85);
 assert.ok(right.x-left.x<15);
 assert.ok((right.x+left.x)/2<80);
 assert.ok(left.z<-87);
});
test('existing tower materials move together and transformed normals stay normalized',()=>{
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([84,90,-85,84,66,-85,84,84,-75],3));
 g.setAttribute('normal',new T.Float32BufferAttribute([1,0,0,0,1,0,0,0,1],3));
 for(const role of ['leaf','water','deck'])assert.equal(shapeGardenControlTower(g,role),0);
 assert.equal(shapeGardenControlTower(g,'facade'),1);
 assert.ok(g.attributes.position.getX(0)<80);
 assert.equal(g.attributes.position.getX(1),84);
 assert.equal(Math.hypot(...new T.Vector3().fromBufferAttribute(g.attributes.normal,0).toArray()),1);
});
