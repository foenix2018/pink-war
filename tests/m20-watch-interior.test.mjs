import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {watchInteriorFits,attachWatchInterior,WATCH_INTERIOR_URL} from '../dist/m20-watch-interior.js';

const raw=file(new URL('../dist/m20-layout.js',import.meta.url),'utf8');
const readConst=name=>JSON.parse(raw.match(new RegExp(name+'=(\\[.*?\\])(?=,|;|\\.)'))[1]);
const room={...readConst('FLOORS').find(r=>r.id==='sector-5'),w:36,d:36,h:7};
const walls=readConst('WALLS'),story=readConst('STORY_PROPS');
function stub(n=5){
 let dispose=0;
 const parts=Array.from({length:n},()=>({isMesh:true,geometry:{dispose(){dispose++;}},material:{dispose(){dispose++;}},userData:{}}));
 return {scene:{position:{set(...p){this.xyz=p;}},traverse(fn){parts.forEach(fn);},removeFromParent(){this.removed=true;}},disposed:()=>dispose};
}
test('Watch geometry is enabled only with the original wall, room, and equipment envelopes',()=>{
 assert.ok(watchInteriorFits(room,walls,story));
 assert.equal(watchInteriorFits({...room,d:35},walls,story),false);
 assert.equal(watchInteriorFits(room,walls,story.map(s=>s.id==='story-5-2'?{...s,x:s.x+.12}:s)),false);
});
test('Watch asset loads near the room and swaps just the old inside cladding and cabinet art',async()=>{
 const stock=[{visible:true},{visible:true},{visible:true}];const asset=stub();let calls=0;
 const rig=attachWatchInterior({add(s){assert.equal(s,asset.scene);}},room,{walls,story,fallback:stock,loader:{async loadAsync(u){assert.equal(u,WATCH_INTERIOR_URL);calls++;return asset;}}});
 rig.update({position:{x:-89,z:70}});assert.equal(calls,0);assert.ok(stock.every(o=>o.visible));
 rig.update({position:{x:15,z:36}});
 assert.ok(await rig.start());assert.equal(calls,1);assert.ok(rig.loaded());
 assert.deepEqual(asset.scene.position.xyz,[20,12,45]);assert.ok(stock.every(o=>!o.visible));
 rig.dispose();assert.ok(stock.every(o=>o.visible));assert.equal(asset.disposed(),10);
});
test('Malformed asset never removes the procedural fallback',async()=>{
 const old={visible:true},asset=stub(3);
 const rig=attachWatchInterior({add(){assert.fail();}},room,{walls,story,fallback:[old],loader:{async loadAsync(){return asset;}}});
 assert.equal(await rig.start(),false);assert.equal(old.visible,true);assert.equal(asset.disposed(),6);
});
test('Five GLB material batches share textured metal and amber indicators',()=>{
 const b=file(new URL(WATCH_INTERIOR_URL)),g=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
 assert.equal(g.meshes.flatMap(m=>m.primitives).length,5);
 assert.ok(g.materials.some(m=>m.normalTexture && m.pbrMetallicRoughness.baseColorTexture));
 assert.equal(g.materials.filter(m=>m.emissiveFactor).length,1);
 assert.ok(b.length<2800000);
});
