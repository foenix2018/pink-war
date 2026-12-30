// Exécuter avec le dossier de sortie du générateur Blender.
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.core.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {createT01Bench} from '../dist/aegis-t01.js';
const source=process.argv[2];
async function parse(name){
 const glb=readFileSync(join(source,name+'.glb'));
 return (await new GLTFLoader().parseAsync(Uint8Array.from(glb).buffer,'')).scene;
}
const truck=await parse('AEGIS-T01'),platform=await parse('Banc-T01'),combined=await parse('aegis-t01');
const at=(name,root=truck)=>root.getObjectByName(name);
const pos=o=>o.getWorldPosition(new T.Vector3());
const near=(a,b)=>assert.ok(a.distanceTo(b)<.0002);
for(const label of ['Banc','Impulsion','Bouclier'])assert.equal(at(label),undefined);
const box=new T.Box3().setFromObject(truck,true);
const dimensions=box.getSize(new T.Vector3()).toArray();
assert.ok(Math.abs(box.min.y)<.002);
for(const id of ['Assise_G','Assise_D','Poste_GAB1','Poste_CAR14','Azimut','Canon','Sortie']){
 near(pos(at(id)),pos(at(id,combined)));
}
for(const side of ['G','D']){
 const steer=at('Direction_'+side);
 for(const ax of ['AV','AR']){
  const wheel=at('Roue_'+ax+'_'+side);
  const c=pos(wheel);
  assert.ok(Math.abs(c.y-.5159)<.0002);
  if(ax==='AV')assert.equal(wheel.parent,steer);
  wheel.rotation.z=.63;steer.rotation.y=-.19;near(pos(wheel),c);
  steer.rotation.y=wheel.rotation.z=0;
 }
}
const scene=new T.Group();scene.add(truck,platform);
const solo=createT01Bench(scene),game=createT01Bench(combined);
solo.command('test');game.command('test');
for(let i=0;i<60;i++){
 const t=i/10;solo.update(t);game.update(t);near(pos(at('Sortie')),pos(at('Sortie',combined)));
}
assert.deepEqual(solo.snapshot(),game.snapshot());
console.log(JSON.stringify({dimensions,controls:'4 wheels, 2 steering pivots, 2 seats, 2 docks, turret and barrel',equivalent:true},null,2));
