import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {helixLobbyWing,createHelixLobbyCrown} from '../dist/m10-lobby-crown.js';
test('each ceramic wing is grounded to the roof, with asymmetrical curves and a central gap',()=>{
 const a=helixLobbyWing(-1),b=helixLobbyWing(1);
 assert.ok(a[0][0][1]===b[0][0][1]&&a[0][0][1]>=15.55);
 assert.notEqual(a.at(-1)[0][1],b.at(-1)[0][1]);
 assert.ok(a.every(r=>r.every(p=>p[0]<-2.7&&p[1]>15.16)));
 assert.ok(b.every(r=>r.every(p=>p[0]>3.1&&p[1]>15.16)));
});
test('bending the roof is batched and adds no point lights',()=>{
 const root=new T.Group(),M=Object.fromEntries(['white','dark','metal'].map(k=>[k,new T.MeshStandardMaterial()]));
 const r=createHelixLobbyCrown(T,root,M,{low:true});
 assert.equal(r.bays,20);assert.equal(r.batches,3);
 let n=0;r.root.traverse(o=>{if(o.isMesh)n+=o.geometry.attributes.position.count/3;assert.ok(!o.isLight);});
 assert.ok(n>120&&n<400);
});
