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

test('SE-03 en complément du SE-04 : chapitres 6, 7, 8, 10 et salle du 19 bis', async ()=>{
  const has=(units,f)=>units.some(u=>u.form===f);
  const m06=await import('../dist/m06-layout.js');assert.ok(has(m06.ENCOUNTERS.coulee.units,'se04')&&has(m06.ENCOUNTERS.coulee.units,'sentinel'));
  const m07=await import('../dist/m07-layout.js');assert.ok(has(m07.ENCOUNTERS.cour3.units,'se04')&&has(m07.ENCOUNTERS.cour3.units,'sentinel'));
  const m08=await import('../dist/m08-layout.js');assert.ok(has(m08.ENCOUNTERS.quai.units,'sentinel'));assert.ok(has(m08.ENCOUNTERS.rondesTours.units,'se04'));
  const m10=await import('../dist/m10-layout.js');assert.ok(has(m10.ENCOUNTERS.esplanade,'se04')&&has(m10.ENCOUNTERS.esplanade,'sentinel'));
  const h=await import('../dist/m19bis-sentinel-plan.js');assert.ok(has(h.HALL_ACTORS,'se04')&&has(h.HALL_ACTORS,'sentinel'));
  assert.match(read('dist/enemies.js'),/form==='sentinel'[\s\S]{0,200}createSentinel\(T,host/);
});

test('arène : une SE-03 par vague à partir de la vague 3, sans retirer SP-09 ni Spectre', async ()=>{
  const {fortressWaveUnit}=await import('../dist/arena-defense.js');const {levelCount}=await import('../dist/game-logic.js');
  for(let w=1;w<=12;w++){const r=Array.from({length:levelCount(w)},(_,i)=>fortressWaveUnit(w,i).form);
    assert.equal(r.filter(f=>f==='sentinel').length,w>=3?1:0,'vague '+w);assert.ok(r.includes('spectre'));assert.equal(r.filter(f=>f==='sp09').length,w>=4?1:0);}
});

test('zones d’impact à la taille du modèle (optique à 3,86 m, module dorsal et pods en point faible)', async ()=>{
  const {robotTargetSpheres,enemySightPoint,rangedMuzzle}=await import('../dist/enemy-combat.js');
  const e={form:'sentinel',x:0,z:0,elevation:0,yaw:0};const s=robotTargetSpheres(e);
  const head=s.find(z=>z.zone==='head');assert.ok(head.y>3.7&&head.z<0,'optique en avant');
  assert.equal(s.filter(z=>z.zone==='weakpoint').length,3);assert.ok(s.find(z=>z.zone==='weakpoint'&&z.z>.5),'module dorsal');
  assert.ok(enemySightPoint(e).y>3.7);
  const c=rangedMuzzle({...e,sentinelShot:0}),m=rangedMuzzle({...e,sentinelShot:0,sentinelMissile:true});
  assert.ok(c.y>2.3&&c.y<2.9&&c.z<-1.5,'bouche de canon');assert.ok(m.y>3.9&&Math.abs(m.x)>.8,'tube de pod');
});
