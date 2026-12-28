import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ARMORY_GOLD_IDS,armoryArt,armoryFrame} from '../dist/armory-gold.js';
import {WEAPON_FRAME} from '../dist/weapons.js';
const root=new URL('../dist/assets/armory-gold/',import.meta.url);
function json(id){return JSON.parse(readFileSync(new URL(id+'.json',root),'utf8'));}
function glb(id){const b=readFileSync(new URL(id+'.glb',root));assert.equal(b.readUInt32LE(0),0x46546c67);assert.equal(b.readUInt32LE(4),2);assert.equal(b.readUInt32LE(8),b.length);return JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString());}
test('all eleven approved fictional visuals share the same gallery and carousel asset IDs',()=>{
 assert.equal(ARMORY_GOLD_IDS.length,11);assert.equal(new Set(ARMORY_GOLD_IDS).size,11);
 for(let i=0;i<11;i++){const id=ARMORY_GOLD_IDS[i];assert.ok(new URL(armoryArt(i)).pathname.endsWith('/'+id+'.webp'));assert.ok(statSync(new URL(id+'.webp',root)).size<48000);const a=json(id);assert.equal(a.id,id);const g=glb(id);assert.ok(g.meshes.length&&g.materials.length&&g.images.length);assert.equal(g.buffers.length,1);assert.ok(g.buffers.every(b=>!b.uri));}
});
test('all visual-only runtime variants are valid local GLB and retain explicit independent artwork nodes',()=>{
 const ids=['nova-runtime','m12-runtime','vortex-ar7-runtime','voltis-iem-runtime','eclipse-01-hilt','eclipse-01-hilt-blue','eclipse-01-blue'];
 for(const id of ids){assert.equal(json(id).id,id);assert.ok(glb(id).meshes.length);}
 assert.ok(glb('m12-runtime').nodes.some(n=>n.name==='M12 pump'));
 assert.ok(glb('voltis-iem-runtime').nodes.some(n=>n.name==='VOLTIS coil'));
 assert.equal(glb('vortex-ar7-runtime').nodes.filter(n=>/^VORTEX cell (left|right) \d+$/.test(n.name)).length,72);
 assert.ok(json('nova-runtime').anchors.display_left&&json('nova-runtime').anchors.display_right);
});
test('visual model frame preserves original scale convention and finite mesh anchors',()=>{
 for(let i=0;i<11;i++){const id=ARMORY_GOLD_IDS[i],a=json(i===5?'eclipse-01-hilt':id),g=new T.Group();g.add(new T.Mesh(new T.BoxGeometry(1,1,1)));
 const f=armoryFrame(a,WEAPON_FRAME[i],g);assert.ok(f.scale>0&&Number.isFinite(f.scale));assert.ok(f.muzzle.every(Number.isFinite));
 if(i!==5){assert.ok(f.anchor(a.anchors.grip).length()<1e-8);assert.ok(f.muzzle[2]<0);}
 else assert.ok(Math.abs(f.muzzle[1]-WEAPON_FRAME[i].muzzle[1])<1e-8);}
});
test('stand, workshop and gallery consume the common approved asset loader',()=>{
 const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
 assert.match(read('weapons.js'),/installGoldWeapons\(models/);
 assert.match(read('hideout-showcase.js'),/installGoldWeapons\(models/);
 assert.match(read('gallery-3d.js'),/replaceGoldModel\(model,index,WEAPON_FRAME\[index\]/);
 assert.match(read('weapon-carousel.js'),/return armoryArt\(index\)/);
 assert.match(read('workshop-weapon-carousel.js'),/img\.src=armoryArt\(i\)/);
});
