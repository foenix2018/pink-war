import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {createM07TurbinePush,turbinePressDepth,TURBINE_PRESS_SECONDS,TURBINE_PUSH_MOUNT} from '../dist/m07-turbine-push.js';
test('the cap moves 39 mm inwards and springs back without rotating',()=>{
 const s=new T.Scene(), control=createM07TurbinePush(T,s,{low:true});
 control.setState(false,{available:true});
 assert.equal(control.root.userData.controlState,'ready');
 const rest=control.press.position.toArray();
 control.trigger();control.update(.076);
 assert.deepEqual(control.press.position.toArray().slice(0,2),rest.slice(0,2));
 assert.ok(Math.abs((rest[2]-control.press.position.z)-.039)<1e-8);
 assert.deepEqual(control.press.rotation.toArray().slice(0,3),[0,0,0]);
 control.setState(true);control.update(.1);control.update(.1);
 assert.deepEqual(control.press.position.toArray(),rest);
 assert.equal(control.root.userData.controlState,'done');
});
test('checkpoint resets the cap and state changes do not press it again',()=>{
 const c=createM07TurbinePush(T,new T.Scene());
 c.trigger();c.update(.043);assert.ok(c.press.position.z<.036);
 c.reset();c.setState(false,{available:false});
 c.update(.076);assert.equal(c.press.position.z,.036);
 assert.equal(c.root.userData.controlState,'locked');
 for(const t of [-1,0,.03,.065,.114,.21,TURBINE_PRESS_SECONDS,Infinity,NaN])assert.ok(turbinePressDepth(t)>=0&&turbinePressDepth(t)<=.039);
});

test('the console plate is seated on its front and clears its screen and vents',()=>{
 const fixture=new T.Group();
 fixture.position.z=.27;
 const {root,press}=createM07TurbinePush(T,fixture);
 assert.deepEqual(root.position.toArray(),[.13,1.04,-.038]);
 const plate=root.children.find(x=>x.isMesh);
 fixture.updateMatrixWorld(true);
 const b=new T.Box3().setFromObject(plate);
 assert.ok(b.min.z>.204&&b.min.z<.215);
 assert.ok(b.min.y>.85&&b.max.y<1.225);
 assert.ok(b.min.x>-.055&&b.max.x<.34);
 assert.ok(press.children[0].position.z+.036+.026-.039+.27+TURBINE_PUSH_MOUNT.z>b.max.z);
});
