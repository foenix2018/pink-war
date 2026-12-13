import test from 'node:test';
import assert from 'node:assert/strict';
import {deferredRefugeShowcase} from '../dist/refuge-deferred-showcase.js';
const holder=()=>({children:[],add(x){this.children.push(x);},removeFromParent(){}});
test('refuge can start with no showcase, then attach once and restore display state',async()=>{
 const root=holder(),calls=[];let finish,loads=0;
 const display=deferredRefugeShowcase(root,()=>{loads++;return new Promise(r=>finish=r);});
 assert.equal(loads,0);assert.equal(display.snapshot().state,'pending');
 display.setBenchWeaponVisible(false);
 await display.setArmorLevel('ghju',6);
 assert.equal(root.children.length,0);
 const a=display.start(),b=display.start();assert.equal(a,b);
 finish({root:{},setBenchWeaponVisible:v=>calls.push(v),setArmorLevel:async(...a)=>calls.push(a),snapshot:()=>({companions:['Cara','Gaby']})});
 assert.equal(await a,true);assert.equal(loads,1);
 assert.deepEqual(calls,[false,['ghju',6]]);
 assert.deepEqual(display.snapshot().companions,['Cara','Gaby']);
 assert.equal(root.children.length,1);
});
test('a failed optional display does not fail the refuge or leave a rejected task',async()=>{
 const root=holder(),errors=[];
 const display=deferredRefugeShowcase(root,async()=>{throw Error('HTTP 503');},{onError:e=>errors.push(e.message)});
 assert.equal(await display.start(),false);
 assert.equal(display.snapshot().state,'unavailable');
 assert.deepEqual(errors,['HTTP 503']);assert.equal(root.children.length,0);
});
test('a display finished after teardown is disposed, never mounted',async()=>{
 const root=holder(),d=[];let finish;
 const display=deferredRefugeShowcase(root,()=>new Promise(r=>finish=r));
 const p=display.start();display.dispose();finish({dispose:()=>d.push(1)});
 assert.equal(await p,false);assert.equal(root.children.length,0);assert.equal(d.length,1);
});
