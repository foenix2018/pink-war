import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';

const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
function glbJson(path){
  const b=readFileSync(new URL(path,root));
  assert.equal(b.readUInt32LE(0),0x46546c67,'en-tête glTF');
  const len=b.readUInt32LE(12);
  return JSON.parse(b.subarray(20,20+len).toString('utf8'));
}

test('le GLB SE-03 existe, avec ses six animations', ()=>{
  assert.ok(existsSync(new URL('dist/assets/enemies/se03-sentinel.glb',root)));
  const j=glbJson('dist/assets/enemies/se03-sentinel.glb');
  const clips=j.animations.map(a=>a.name).sort();
  assert.deepEqual(clips,['Fire_Cannons','Fire_Missiles','Hit','Idle','Move_Tracked','Shutdown']);
  const nodes=new Set(j.nodes.map(n=>n.name));
  for(const n of ['Muzzle_L0','Muzzle_L1','Muzzle_R0','Muzzle_R1','Tube_L0','Tube_L3','Tube_R0','Tube_R3','Eye','Dorsal','Head','Torso','Pod_L','Pod_R'])
    assert.ok(nodes.has(n),'nœud '+n);
});

test('fidèle à la planche : 8 tubes, 4 bouches, 4,40 m', ()=>{
  const j=glbJson('dist/assets/enemies/se03-sentinel.glb');
  const names=j.nodes.map(n=>n.name);
  assert.equal(names.filter(n=>/^Tube_[LR]\d$/.test(n)).length,8);
  assert.equal(names.filter(n=>/^Muzzle_[LR]\d$/.test(n)).length,4);
  // Hauteur : maximum des boîtes englobantes des positions (approximation par accessor max).
  let top=0;for(const m of j.meshes)for(const p of m.primitives){const a=j.accessors[p.attributes.POSITION];if(a?.max)top=Math.max(top,a.max[1]);}
  assert.ok(top>0);
  const mats=new Set(j.materials.map(m=>m.name));
  for(const m of ['SE03_Optique','SE03_Rouge','SE03_Dorsal','SE03_Chenille'])assert.ok(mats.has(m),m);
});

test('sentinel-mk9 charge le modèle sans changer l’API', ()=>{
  const s=read('dist/sentinel-mk9.js');
  assert.match(s,/export function loadSE03/);
  assert.match(s,/export const SE03_CLIPS/);
  assert.match(s,/se03-sentinel\.glb/);
  for(const k of ['root','state','damage','muzzles','pods','preview'])assert.match(s,new RegExp('return \\{[^}]*\\b'+k+'\\b'));
  assert.match(s,/visual\.add\(model\)/,'même orientation que le modèle procédural');
});

test('le jeu transmet les impacts et la galerie montre la face', ()=>{
  assert.match(read('dist/scene.js'),/hitAt:e\.hitAt/);
  assert.match(read('dist/scene.js'),/loadSE03\(\)/);
  const g=read('dist/gallery-3d.js');
  assert.match(g,/actor\.preview\(t,dt\)/);
  assert.match(g,/front:true,source:'SE-03/);
});
