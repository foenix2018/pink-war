import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chamberSites,loadSeparationChambers} from '../dist/m20-separation-chambers.js';
const sites=[{kind:'separator',sector:7,id:'story-7-0',x:98,y:12,z:-50},{kind:'separator',sector:7,id:'story-7-1',x:112,y:12,z:-40}];
test('Authored chambers fit stock colliders and share a textured GLB',()=>{
 const b=readFileSync(new URL('../dist/assets/m20/chambre-separation.glb',import.meta.url));
 const len=b.readUInt32LE(12),g=JSON.parse(b.subarray(20,20+len));
 assert.ok(b.length<700000);assert.equal(g.meshes.length,4);
 assert.ok(g.materials.some(m=>m.name==='Canal'&&m.emissiveFactor[0]>0));
 assert.ok(g.materials.some(m=>m.alphaMode==='BLEND'));
 assert.ok(g.materials.some(m=>m.pbrMetallicRoughness.baseColorTexture&&m.normalTexture));
 for(const m of g.meshes)for(const p of m.primitives){
  const a=g.accessors[p.attributes.POSITION];
  assert.ok(a.min[0]>=-2.1&&a.max[0]<=2.1&&a.min[1]>=0&&a.max[1]<=4.5&&a.min[2]>=-1.6&&a.max[2]<=1.6,JSON.stringify(a));
 }
 assert.deepEqual(chamberSites([...sites,{kind:'cradle',sector:3},{kind:'separator',sector:4}]),sites);
});
test('Dual channels mount at the exact same game positions',async()=>{
 const legacy={visible:true},root={items:[],add(c){this.items.push(c);}},colors=[];
 const material={name:'Canal',dispose(){},clone(){return {color:{setHex(hex){colors.push(hex);}},emissive:{setHex(){}},dispose(){}};}};
 const stock={isMesh:true,geometry:{dispose(){}},material};
 const scene={traverse(fn){fn(stock);},clone(){return {position:{set(...a){this.xyz=a;}},traverse(fn){fn({...stock});},removeFromParent(){}};}};
 const job=loadSeparationChambers(root,legacy,sites,{loadAsync:async()=>({scene})});
 assert.equal(legacy.visible,true);assert.ok(await job.ready);assert.deepEqual(colors,[0xff3a8b,0x39b8ff]);assert.equal(legacy.visible,false);
 assert.deepEqual(root.items.map(m=>m.position.xyz),sites.map(p=>[p.x,p.y,p.z]));
 job.dispose();assert.equal(legacy.visible,true);assert.equal(job.count(),0);
});
test('Missing file preserves the original two chambers',async()=>{
 const legacy={visible:true};const job=loadSeparationChambers({},legacy,sites,{loadAsync:async()=>{throw new Error('offline');}});
 assert.equal(await job.ready,false);assert.equal(legacy.visible,true);
});
