import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {localBankWidth,profileLowerBank,trimDryShore} from '../dist/m07-water-bank-profile.js';

test('the eastern banks widen on alternating sides and vary by metres, not repeat at a fixed width',()=>{
 assert.equal(localBankWidth(45,1),5.5);
 assert.ok(localBankWidth(81,-1)-localBankWidth(81,1)>2.6);
 assert.ok(localBankWidth(88,1)-localBankWidth(88,-1)>2.6);
 for(let x=55;x<=134;x+=.5)for(const side of [-1,1])assert.ok(localBankWidth(x,side)>3.2&&localBankWidth(x,side)<8.6);
});
test('visual profile preserves footing throughout the exit lane and old upstream zones',()=>{
 const args={x:82,z:59,ground:2,water:1.04,river:{x:82,z:64,d:5}};
 const unchanged={y:2,wet:0,gravel:0};
 assert.deepEqual(profileLowerBank({...args,clearance:.1}),unchanged);
 assert.deepEqual(profileLowerBank({...args,z:53}),unchanged);
 assert.deepEqual(profileLowerBank({...args,x:48}),unchanged);
 assert.ok(profileLowerBank(args).y<args.water);
});
test('WebGL trimming leaves wet, mixed and upstream triangles, keeping the safe margin',()=>{
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([80,0,50,80,0,51,81,0,51,81,0,50,54,0,51,55,0,52],3));
 g.setAttribute('waterBedDepth',new T.Float32BufferAttribute([-.3,-.25,-.2,-.12,-.4,-.5],1));g.setIndex([0,1,2,1,2,3,0,4,5]);
 trimDryShore(T,g);
 assert.deepEqual(Array.from(g.index.array),[1,2,3,0,4,5]);assert.equal(g.userData.omittedDryTriangles,1);
});
