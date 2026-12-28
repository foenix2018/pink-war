import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createWeaponModels,WEAPON_FRAME} from '../dist/weapons.js';
import {createM12Shotgun} from '../dist/m12-shotgun.js';
import {createEnergyBlade,BLADE_LENGTH} from '../dist/energy-blade.js';
const mats=Object.fromEntries(['steel','dark','armor','armorLight','rose','cyan','pale','violet'].map(key=>[key,new T.MeshStandardMaterial({color:0x89929c})]));
test('the eleven refitted assets retain independent game slots and finite geometry',()=>{
 const models=createWeaponModels(mats);
 assert.equal(models.length,11);
 for(let i=0;i<models.length;i++){
  const model=models[i];assert.equal(model.userData.frame.id,WEAPON_FRAME[i].id);let meshes=0;
  model.traverse(o=>{if(o.isMesh){meshes++;assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));}});
  assert.ok(meshes>0);
 }
 const colors=model=>{const out=new Set();model.traverse(o=>{const c=o.geometry?.attributes.color;if(o.isMesh&&c&&/(?:led|reticle|glass)$/.test(o.name))for(let i=0;i<c.count;i++)out.add([c.getX(i),c.getY(i),c.getZ(i)].map(n=>n.toFixed(5)).join(','));});assert.ok(out.size);return out;};
 assert.notDeepEqual(colors(models[0]),colors(models[7]),'GHJU duo has a separate visual accent');
});
test('M-12 refinishing preserves the nine draw batches and pump animation',()=>{
 const m=createM12Shotgun();let n=0;m.traverse(o=>{if(o.isMesh)n++;});assert.equal(n,9);
 const pump=m.getObjectByName('M12 pump');assert.ok(pump);
 m.userData.animate({impulse:1},.1);m.userData.animate({},.1);m.userData.animate({},.1);assert.ok(pump.position.z>0);
 m.userData.resetAnimation();assert.equal(pump.position.z,0);m.userData.dispose();
});
test('ÉCLIPSE extended blade still follows its gameplay segment',()=>{
 const blade=createEnergyBlade(0xff80b2);blade.deployInstant(0);const {base,tip}=blade.segment();
 assert.equal(blade.extension,1);assert.ok(Math.abs((tip.y-base.y)-BLADE_LENGTH)<1e-8);
 blade.reset();assert.equal(blade.extension,0);blade.dispose();
});
test('gallery routes the exact Blender assets with no prior models in the gallery scene',()=>{
 const viewer=readFileSync(new URL('../dist/gallery-3d.js',import.meta.url),'utf8');
 const html=readFileSync(new URL('../dist/galerie.html',import.meta.url),'utf8');
 assert.match(viewer,/replaceGoldModel\(model,index,WEAPON_FRAME\[index\]/);
 assert.match(viewer,/gallery:true/);
 assert.doesNotMatch(viewer,/installKenneyBlasters\(models/);
 assert.doesNotMatch(viewer,/createWeaponModels\(armoryPalette\)/);
 assert.match(html,/entries\.arsenal\.map\(e=>e\[0\]\)/);
});
