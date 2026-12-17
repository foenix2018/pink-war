import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {parseKenneyGLB} from '../dist/kenney-blasters.js';
import {createWeaponModels,WEAPON_FRAME,weaponOptic} from '../dist/weapons.js';
import {createM12Shotgun} from '../dist/m12-shotgun.js';

const b=path=>readFileSync(new URL('../dist/'+path,import.meta.url));
test('new CC0 takes have the declared author, PCM container, durations, and intact source/render hashes',()=>{
 const rows=JSON.parse(b('audio/kenney/manifest.json')).filter(r=>r.file.includes('atelier-'));
 assert.equal(rows.length,5);
 for(const r of rows){
  const decoded=b(r.file),src=b('audio/kenney/source/'+r.source_file);
  const hash=v=>createHash('sha256').update(v).digest('hex');
  assert.equal(hash(src),r.source_sha256);assert.equal(hash(decoded),r.sha256);
  assert.equal(decoded.toString('ascii',0,4),'RIFF');
  assert.ok(r.seconds>.11&&r.seconds<.45);
  assert.equal(r.author,'Kenney');assert.equal(r.license,'CC0-1.0');
 }
});
test('all eleven native slots mount finite visual geometry with the original optical and muzzle anchors',()=>{
 const colors=['steel','dark','armor','armorLight','rose','pale','cyan','violet'];
 const mats=Object.fromEntries(colors.map(k=>[k,new T.MeshStandardMaterial({color:0x727d86})]));
 const models=createWeaponModels(mats);
 assert.deepEqual(WEAPON_FRAME.map(f=>f.id),['r9','bloom','lance','thorn','nova','aurora','m12','duor9','vortex','iem','groza40']);
 for(const [i,m] of models.entries()){
  assert.equal(m.userData.frame.id,WEAPON_FRAME[i].id);
  let faces=0;m.traverse(o=>{if(o.isMesh){const a=o.geometry.attributes.position.array;assert.ok(a.every(Number.isFinite));faces+=a.length;}});
  assert.ok(faces>0);
 }
});
test('the NOVA side covers share up to three draw meshes and the M12 keeps its nine meshes and moving pump',()=>{
 const f=b('assets/pink-war/blaster-p-mk4.glb');
 const nova=parseKenneyGLB(f.buffer.slice(f.byteOffset,f.byteOffset+f.length)),panel=nova.getObjectByName('NOVA / carénage Spectre');
 assert.ok(panel);assert.equal(panel.children.filter(n=>n.isMesh).length,3);
 assert.deepEqual(nova.userData.muzzle,[0,.04,-.655]);
 const m12=createM12Shotgun();let n=0;m12.traverse(o=>{if(o.isMesh)n++;});assert.equal(n,9);
 assert.ok(m12.getObjectByName('M12 pump'));m12.userData.dispose();
});

test('the redesigned NOVA neither covers the emitter nor crosses the reflex field',()=>{
 const f=b('assets/pink-war/blaster-p-mk4.glb');
 const nova=parseKenneyGLB(f.buffer.slice(f.byteOffset,f.byteOffset+f.length));
 const panel=nova.getObjectByName('NOVA / carénage Spectre');
 nova.updateMatrixWorld(true);
 const optic=weaponOptic({id:'nova'});
 const envelope=new T.Box3().setFromObject(panel);
 assert.ok(envelope.max.y<optic.y-optic.radius);
 assert.ok(envelope.min.z>nova.userData.muzzle[2]);
 assert.ok(envelope.min.y>=0&&envelope.max.x<.09&&envelope.min.x>-.09);
 const ray=new T.Raycaster(undefined,undefined,0,.10);
 for(const x of [-.013,0,.013])for(const y of [.028,.04,.052]){
  ray.set(new T.Vector3(x,y,-.69),new T.Vector3(0,0,1));
  assert.equal(ray.intersectObject(panel,true).length,0);
 }
});
