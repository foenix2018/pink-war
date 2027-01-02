import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {attachTreatment} from '../dist/aegis-rd-nano-treatment.js';
function asset(path){
 const local=new URL('../dist/'+path,import.meta.url);
 return existsSync(local)?local:new URL('../../game/dist/'+path,import.meta.url);
}
const three=asset('vendor/three.core.min.js'),loader=asset('vendor/s19-gltf-loader.js');
const glb=asset('assets/aegis-rd/nano-treatment-v4.glb.gz'),bytes=gunzipSync(readFileSync(glb));
async function setup(){
 const T=await import(three.href),{GLTFLoader}=await import(loader.href);
 const source=(await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene;
 const rd=new T.Group(),machine=await attachTreatment(T,rd,{loadAsset:async()=>({root:source,byteLength:bytes.length}),low:true});
 function tick(seconds,visible=true){for(let i=0;i<Math.ceil(seconds/.2);i++)machine.update(.2,true,{visible});}
 return {T,rd,machine,tick};
}
function balances(m){
 const s=m.snapshot();assert.equal(s.totalBlocks,s.stockedBlocks+s.inTransitBlocks+s.removedBlocks,'produced blocks never disappear or double count');
 assert.equal(s.totalBlocks,s.cycles);assert.equal(s.stockedBlocks,m.stockedBlocks);assert.equal(s.totalBlocks,m.totalBlocks);
 return s;
}
test('three real rack bays fill and stall safely without overwriting an item or consuming more material',async()=>{
 const {machine:m,tick}=await setup();
 assert.equal(m.takeBlock(0),null);assert.equal(m.takeBlock(-1),null);assert.equal(m.rackPosition(3),null);
 tick(40);assert.equal(balances(m).stockedBlocks,1);assert.equal(m.takeBlock(0),null,'cannot start an incomplete batch');
 tick(80);const before=balances(m);assert.ok(m.fullBatch());assert.ok(before.awaitingPickup);assert.equal(before.phase,'waiting');assert.equal(before.stockedBlocks,3);assert.equal(before.active,false);assert.equal(new Set(before.bayInventory.map(v=>v.id)).size,3);
 assert.deepEqual(before.bayInventory.map(v=>v.mass),[3,1.5,3]);
 tick(200,false);const after=balances(m);assert.deepEqual(after.bayInventory,before.bayInventory);assert.equal(after.totalBlocks,3);assert.equal(after.time,before.time);assert.deepEqual(after.visualLedger,before.visualLedger);
 const rack=m.root.getObjectByName('N-07 / pièces stockées');assert.equal(rack.children.length,3);assert.equal(m.snapshot().batches,80);
 m.dispose();
});
test('collect exactly three different native Blender pieces, retain reservations, restore interruption, and resume after confirmed deposit',async()=>{
 const {T,rd,machine:m,tick}=await setup();
 tick(120);const inventory=balances(m).bayInventory;
 const p0=m.rackPosition(0).clone();m.setCollectionHold(true);
 const cart=new T.Group();rd.add(cart);
 const a=m.takeBlock(0);assert.ok(Object.isFrozen(a));assert.equal(a.id,inventory[0].id);assert.equal(a.mass,3);assert.equal(a.type,0);assert.equal(a.bay,0);assert.equal(a.mesh.parent,null);
 assert.ok(new T.Box3().setFromObject(a.mesh).getCenter(new T.Vector3()).distanceTo(p0)<1e-5,'detached real asset has the same physical rack center');
 assert.equal(m.takeBlock(0),null,'cannot take the same bay twice');assert.equal(m.fullBatch(),false);assert.equal(balances(m).inTransitBlocks,1);
 cart.add(a.mesh);a.mesh.position.set(1,2,3);
 const b=m.takeBlock(1),c=m.takeBlock(2);assert.ok(b&&c);assert.equal(new Set([a.id,b.id,c.id]).size,3);assert.equal(m.takeBlock(2),null);assert.equal(m.stockedBlocks,0);assert.equal(balances(m).inTransitBlocks,3);
 // Even if collection hold is released prematurely, three reserved bays
 // cannot be filled or overwritten until each transported item settles.
 m.setCollectionHold(false);tick(100);assert.equal(balances(m).totalBlocks,3);assert.equal(m.snapshot().active,false);
 assert.equal(m.returnBlock({...a}),false,'reject forged/copied token');
 assert.equal(m.returnBlock(a),true);assert.equal(m.returnBlock(a),false);assert.equal(m.commitBlock(a),false);
 assert.equal(a.mesh.parent,m.root.getObjectByName('N-07 / pièces stockées'));assert.ok(new T.Box3().setFromObject(a.mesh).getCenter(new T.Vector3()).distanceTo(p0)<1e-5,'interrupted cart restores the exact same mesh to its original bay');
 assert.equal(m.commitBlock(b),true);assert.equal(m.commitBlock(b),false);assert.equal(m.returnBlock(b),false);assert.equal(m.commitBlock(c),true);
 assert.equal(balances(m).removedBlocks,2);assert.equal(m.stockedBlocks,1);assert.equal(m.snapshot().inTransitBlocks,0);
 tick(80);const after=balances(m);assert.equal(after.totalBlocks,5);assert.equal(after.stockedBlocks,3);assert.equal(after.removedBlocks,2);assert.equal(after.bayInventory[0].id,a.id,'restored original block was not overwritten');
 assert.ok(m.fullBatch());assert.equal(m.takeBlock(0).id,a.id,'later batch can collect the restored item normally');
 m.dispose();
});
test('hold pauses all production without losing partially processed material; release resumes the same cycle',async()=>{
 const {machine:m,tick}=await setup();
 tick(12);const before=m.snapshot();
 assert.equal(m.setCollectionHold(true),true);tick(100,false);const held=m.snapshot();assert.equal(held.progress,before.progress);assert.equal(held.time,before.time);assert.deepEqual(held.visualLedger,before.visualLedger);assert.equal(held.active,false);
 assert.equal(m.setCollectionHold(false),false);tick(30);assert.ok(m.snapshot().time>before.time);assert.equal(balances(m).totalBlocks,1);
 m.dispose();
});
test('atomic restore recreates slot, in-transit and committed visuals with no duplicate IDs or accounting',async()=>{
 const A=await setup();A.tick(120);const m=A.machine;m.setCollectionHold(true);
 const first=m.takeBlock(0),second=m.takeBlock(1);assert.ok(m.commitBlock(first));
 const saved=JSON.parse(JSON.stringify(m.serializeStock()));assert.equal(saved.slots[2].id,m.snapshot().bayInventory[2].id);
 const B=await setup(),n=B.machine,pristine=n.serializeStock();
 const invalid=JSON.parse(JSON.stringify(saved));invalid.transit[0].id=invalid.slots[2].id;
 assert.equal(n.restoreStock(invalid),null);assert.deepEqual(n.serializeStock(),pristine,'invalid duplicate-ID save never mutates current state');
 const badMass=JSON.parse(JSON.stringify(saved));badMass.transit[0].mass=10;assert.equal(n.restoreStock(badMass),null);assert.deepEqual(n.serializeStock(),pristine);
 const restored=n.restoreStock(saved);assert.ok(Array.isArray(restored));assert.equal(restored.length,1);assert.equal(restored[0].id,second.id);assert.notEqual(restored[0].mesh,second.mesh);assert.equal(restored[0],n.inTransitTokens()[0]);
 assert.deepEqual(n.serializeStock(),saved,'JSON state roundtrips exactly, including phase, reservations, ledger and serial');assert.equal(n.restoreStock(saved),null,'restore is one-shot on a fresh machine');
 assert.ok(n.storedBlockVisual(saved.delivered[0])?.isGroup);assert.equal(n.storedBlockVisual({...saved.delivered[0],mass:4}),null);assert.deepEqual(n.serializeStock(),saved,'wall recreation is visual only, never inventory');
 assert.equal(n.returnBlock(second),false,'a previous session token cannot settle the recreated transaction');assert.equal(n.returnBlock(restored[0]),true);
 assert.equal(n.takeBlock(2)?.id,saved.slots[2].id,'remaining original batch authorization survived reload');
 assert.ok(n.commitBlock(n.inTransitTokens()[0]));n.setCollectionHold(false);B.tick(80);
 const final=balances(n);assert.equal(final.totalBlocks,5);assert.equal(final.removedBlocks,2);assert.equal(final.stockedBlocks,3);assert.equal(final.bayInventory[1].id,second.id,'restored original piece stays in its reserved bay');
 A.machine.dispose();n.dispose();
});
test('a saved half-processed lot resumes from the precise stage and never grants duplicate substrate',async()=>{
 const A=await setup();A.tick(27,false);
 const saved=JSON.parse(JSON.stringify(A.machine.serializeStock()));assert.equal(saved.phase,'print');
 const B=await setup();assert.deepEqual(B.machine.restoreStock(saved),[]);assert.deepEqual(B.machine.serializeStock(),saved);
 A.tick(20);B.tick(20);assert.deepEqual(B.machine.serializeStock(),A.machine.serializeStock(),'uninterrupted and resumed lots have identical balances');
 A.machine.dispose();B.machine.dispose();
});
