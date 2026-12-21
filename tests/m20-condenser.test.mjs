import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {loadM20Condenser,CONDENSER_URL} from '../dist/m20-condensateur.js';

const anchor={x:-131.5,y:22.95361316872428,z:25};
test('Roof condenser retains the original assembly envelope and uses a single vertex-colored batch',()=>{
 const b=read(new URL(CONDENSER_URL));
 assert.equal(b.toString('ascii',0,4),'glTF');
 const meta=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12))),p=meta.meshes[0].primitives[0];
 assert.equal(meta.meshes.length,1);assert.equal(meta.meshes[0].primitives.length,1);
 assert.ok('COLOR_0' in p.attributes&&'NORMAL' in p.attributes);
 const a=meta.accessors[p.attributes.POSITION];
 assert.ok(a.min[0]>=-4.665&&a.max[0]<=4.675&&a.min[1]>=-.001&&a.max[1]<=3.765&&a.min[2]>=-2.055&&a.max[2]<=2.055);
 assert.ok(meta.accessors[p.indices].count/3<14000&&b.byteLength<980000);
});
test('Original condenser stays visible on load failure',async()=>{
 const stock=[{visible:true}];
 const kit=loadM20Condenser({add(){assert.fail('does not replace stock on failure');}},anchor,stock,()=>Promise.reject(Error('offline')));
 assert.equal(await kit.ready,false);assert.equal(stock[0].visible,true);
});
test('Successful model mount uses the original anchor, then restores stock and releases resources on dispose',async()=>{
 let pos,removed=0,freed=0;
 const scene={position:{set(...p){pos=p;}},traverse(fn){fn({isMesh:true,geometry:{dispose(){freed++;}},material:{dispose(){freed++;}}});},removeFromParent(){removed++;}};
 const root={add(o){assert.equal(o,scene)}},stock=[{visible:true},{visible:true}];
 const kit=loadM20Condenser(root,anchor,stock,async()=>({scene}));
 assert.equal(await kit.ready,true);assert.equal(kit.loaded(),true);assert.deepEqual(pos,[anchor.x,anchor.y,anchor.z]);assert.ok(stock.every(o=>!o.visible));
 kit.dispose();assert.equal(kit.loaded(),false);assert.equal(removed,1);assert.equal(freed,2);assert.ok(stock.every(o=>o.visible));
});
