import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {GALLERY_ASSET_URL,loadMemoryGallery,memoryGallerySupportsMatch} from '../dist/m20-memory-gallery-blender.js';
import {planM20MemoryGallery} from '../dist/m20-memory-gallery-shell.js';

const link={id:'link-3',w:80,d:14,x:-20,z:-45,height:12},plan=planM20MemoryGallery([link]);
const posts=[-13,-4,5].flatMap(x=>[-5.7,5.7].map(z=>({id:'post-link-3-'+x+'-'+z,x:link.x+x,z:link.z+z,y:12,w:.85,d:.85})));
test('Gallery skin matches the existing support-post footprint, or falls back',()=>{
 assert.ok(memoryGallerySupportsMatch(link,posts));
 const bad=posts.map(p=>({...p}));bad[4].x+=.1;
 assert.ok(!memoryGallerySupportsMatch(link,bad));
 assert.equal(loadMemoryGallery({},plan,[],{}, {visible:true},bad),null);
});
test('Gallery asset draws four material batches; both floor and steel are texture mapped',()=>{
 const b=file(new URL(GALLERY_ASSET_URL)),json=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
 assert.equal(json.meshes.flatMap(m=>m.primitives).length,4);
 assert.ok(b.length<1800000);assert.equal(json.materials.filter(m=>m.normalTexture&&m.pbrMetallicRoughness.baseColorTexture).length,2);
 assert.ok(json.materials.find(m=>m.name.includes('anti')).normalTexture);
});
test('Unavailable gallery asset does not hide the stock arches or the collision-matched posts',async()=>{
 const stock=[{visible:true}],postsBatch={visible:true};
 const kit=loadMemoryGallery({},plan,stock,{loadAsync:async()=>{throw Error('offline');}},postsBatch,posts);
 assert.ok(kit);assert.equal(await kit.ready,false);
 assert.equal(kit.loaded(),false);assert.ok(stock[0].visible&&postsBatch.visible);kit.dispose();
});
test('When gallery loads, only the matching visual batches swap, and disposal restores them',async()=>{
 let disposed=0;const trio=Array.from({length:4},()=>({isMesh:true,geometry:{dispose(){disposed++;}},material:{dispose(){disposed++;}},userData:{}}));
 const archive={visible:true},stock=[{visible:true}],supports={visible:true};
 const scene={position:{set(...p){this.xyz=p;}},traverse(fn){trio.forEach(fn);},removeFromParent(){this.removed=true;}};
 const kit=loadMemoryGallery({add(o){assert.equal(o,scene);}},plan,stock,{loadAsync:async()=>({scene})},supports,posts);
 assert.ok(await kit.ready);assert.deepEqual(scene.position.xyz,[-20,12,-45]);
 assert.equal(stock[0].visible,false);assert.equal(supports.visible,false);assert.ok(archive.visible);
 kit.dispose();assert.equal(disposed,8);assert.ok(supports.visible&&stock[0].visible&&scene.removed);
});
