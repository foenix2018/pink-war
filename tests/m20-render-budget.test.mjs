import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createM20DetailBudget,m20CanvasProfile,m20CompactProfile,m20DetailVisible,M20_DETAIL_RANGES} from '../dist/m20-render-budget.js';
import {graphicsProfile,renderPixelRatio} from '../dist/renderer-policy.js';

test('phone/Mac Auto reduce only the M20 3D pixel budget; Ultra and Quest keep their settings',()=>{
 const phone=graphicsProfile({userAgent:'iPhone'},'auto');
 const mac=graphicsProfile({platform:'MacIntel'},'auto');
 const quest=graphicsProfile({userAgent:'Quest 3'},'auto');
 assert.equal(renderPixelRatio(m20CanvasProfile(phone,'auto'),3,852,393),.88);
 assert.equal(m20CanvasProfile(mac,'auto').maxPixels,720000);
 assert.equal(m20CanvasProfile(quest,'auto'),quest);
 assert.equal(m20CanvasProfile(phone,'high'),phone);
 assert.equal(m20CompactProfile({phone:true,headset:true},'low'),false);
});
test('small fixtures use hysteresis, real world bounds and a full-detail cinematic override',()=>{
 const group=new T.Group();group.position.set(100,12,30);
 const mesh=new T.Mesh(new T.BoxGeometry(4,4,4));group.add(mesh);
 const budget=createM20DetailBudget(T);budget.add(group,'signs');
 const eye={position:new T.Vector3(42,12,30)};
 budget.update(eye);assert.equal(group.visible,true); // center is farther than 56, visible edge isn't
 eye.position.x=39;budget.update(eye);assert.equal(group.visible,false);
 eye.position.x=45;budget.update(eye);assert.equal(group.visible,false);
 budget.update(eye,{full:true});assert.equal(group.visible,true);
 assert.equal(group.children[0],mesh);
 assert.deepEqual(budget.stats(),{groups:1,culled:0});
 assert.equal(m20DetailVisible(46**2,false,M20_DETAIL_RANGES.signs),true);
});
