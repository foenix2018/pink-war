import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ARMORY_GOLD_IDS,armoryFrame} from '../dist/armory-gold.js';
import {WEAPON_FRAME} from '../dist/weapons.js';
const root=new URL('../dist/assets/armory-gold/',import.meta.url);
const meta=id=>JSON.parse(readFileSync(new URL(id+'.json',root),'utf8'));
const glb=id=>{const b=readFileSync(new URL(id+'.glb',root));return JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString());};
const expected=['vx9','vx9-duo','nexus-v9','ares-x9','thorn','nova','nova-runtime','m12','m12-runtime','vortex-ar7','vortex-ar7-runtime','voltis-iem','voltis-iem-runtime','silex-40'];
test('corrected Blender visual optics are transparent glTF materials in all 14 gallery/runtime variants',()=>{
 for(const id of expected){
  const g=glb(id),m=meta(id),glass=g.materials.find(x=>x.name==='Fenêtre translucide teintée');
  assert.ok(glass,id);assert.equal(glass.alphaMode,'BLEND',id);assert.ok(glass.pbrMetallicRoughness.baseColorFactor[3]<.2,id);
  assert.ok(['open','scope'].includes(m.optic_kind),id);assert.ok(m.optic_aperture_radius>0,id);
  assert.deepEqual(m.optical_visual.opaque_at_window_test,[],id);assert.deepEqual(m.optical_visual.opaque_global_check,[],id);
 }
});
test('new optical artwork anchors remain finite and visually scaled into the game frame',()=>{
 for(let i=0;i<ARMORY_GOLD_IDS.length;i++){if(i===5)continue;const m=meta(ARMORY_GOLD_IDS[i]),scene=new T.Group();scene.add(new T.Mesh(new T.BoxGeometry(1,1,1)));const f=armoryFrame(m,WEAPON_FRAME[i],scene);
 assert.ok(f.optic.radius>0);assert.ok(Number.isFinite(f.optic.y));assert.ok(Number.isFinite(f.optic.z));assert.ok(Math.abs(f.optic.radius-m.optic_aperture_radius*f.scale)<1e-10);}
});
test('native visual animations preserved in the corrected runtime assets',()=>{
 assert.equal(glb('vortex-ar7-runtime').nodes.filter(n=>/^VORTEX cell (left|right) \d+$/.test(n.name)).length,72);
 assert.ok(glb('m12-runtime').nodes.some(n=>n.name==='M12 pump'));
 assert.ok(glb('voltis-iem-runtime').nodes.some(n=>n.name==='VOLTIS coil'));
 assert.ok(meta('nova-runtime').anchors.display_left);
});
