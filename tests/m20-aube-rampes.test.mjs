import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dawnRampAnchor,loadDawnRamps} from '../dist/m20-aube-rampes.js';
const link={x:105,z:-87.5,height:12},origin=dawnRampAnchor(link);
test('The two batches occupy only the designed overhead canopy envelope',()=>{
 const b=readFileSync(new URL('../dist/assets/m20/aube-rampes.glb',import.meta.url));
 const len=b.readUInt32LE(12),g=JSON.parse(b.subarray(20,20+len));
 assert.ok(b.length<700_000);assert.equal(g.meshes.length,2);
 assert.ok(g.materials.some(m=>m.emissiveFactor?.[0]>0));
 assert.ok(g.materials.some(m=>m.normalTexture&&m.pbrMetallicRoughness.baseColorTexture));
 assert.deepEqual(origin,[105,12,-94]);
 const rows=new Set();let tri=0;
 for(const mesh of g.meshes)for(const p of mesh.primitives){
  tri+=g.accessors[p.indices].count/3;
  const a=g.accessors[p.attributes.POSITION],v=g.bufferViews[a.bufferView];
  for(let i=0;i<a.count;i++){
   const off=28+len+v.byteOffset+(a.byteOffset??0)+i*(v.byteStride??12);
   const x=b.readFloatLE(off),y=b.readFloatLE(off+4),z=b.readFloatLE(off+8);
   assert.ok(Math.abs(x)<6.7&&y>4.70&&y<6.60&&z>-9.41&&z<18.41);
   const closest=[-9,0,9,18].find(r=>Math.abs(r-z)<.41);assert.notEqual(closest,undefined);
   rows.add(closest);
  }
 }
 assert.equal(rows.size,4);assert.ok(tri<7000);
});
test('Mounting preserves fallback until success, and releases the ramp on teardown',async()=>{
 const legacy={visible:true},root={items:[],add(a){this.items.push(a);}};
 let freed=0;
 const scene={position:{set(...a){this.xyz=a;}},traverse(fn){fn({isMesh:true,geometry:{dispose(){freed++;}},material:{dispose(){freed++;},map:{isTexture:true,dispose(){freed++;}}}});},removeFromParent(){root.items=[];}};
 const kit=loadDawnRamps(root,link,legacy,{loadAsync:async()=>({scene})});
 assert.equal(legacy.visible,true);assert.equal(await kit.ready,true);
 assert.deepEqual(scene.position.xyz,origin);assert.equal(kit.loaded(),true);assert.equal(legacy.visible,false);
 kit.dispose();assert.equal(freed,3);assert.equal(legacy.visible,true);assert.equal(root.items.length,0);
});
test('A missing asset leaves the stock lighting in place',async()=>{
 const legacy={visible:true};
 const kit=loadDawnRamps({},link,legacy,{loadAsync:async()=>{throw new Error('offline');}});
 assert.equal(await kit.ready,false);assert.equal(legacy.visible,true);
});
