import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LYLU_CIVIL_ASSET,GHJU_CIVIL_ASSET} from '../dist/lylu-civil-hideout.js';

// Décembre 2026 : les mouvements civils au sol viennent de captures Mixamo sans arme, recibrées dans Blender / numpy
// (tools/bake_civil_mocap.py) et rangées dans les GLB des héros. Avant : poses calculées à la main (bras levés en pas
// chassé) ou mouvements du soldat en armure.
const LOCOMOTION=['civil_idle','civil_walk','civil_run','civil_walkBack','civil_runBack','civil_walkLeft','civil_walkRight',
 'civil_runLeft','civil_runRight','civil_crouchIdle','civil_crouchWalk','civil_crouchBack','civil_crouchLeft','civil_crouchRight'];
const json=url=>{const glb=readFileSync(new URL(url)),size=glb.readUInt32LE(12);return JSON.parse(glb.toString('utf8',20,20+size));};

for(const [hero,url] of [['LYLU',LYLU_CIVIL_ASSET],['GHJU',GHJU_CIVIL_ASSET]]){
 test(hero+' civil carries retargeted motion-capture locomotion with its natural speed',()=>{
  const j=json(url),byName=new Map((j.animations||[]).map(a=>[a.name,a]));
  const joints=new Set(j.skins[0].joints);
  for(const name of LOCOMOTION){
   const a=byName.get(name);assert.ok(a,hero+' : '+name+' absent');
   assert.equal(a.extras?.source,'Mixamo');
   for(const c of a.channels)assert.ok(joints.has(c.target.node),name+' anime un nœud hors squelette');
   const nodes=new Set(a.channels.map(c=>j.nodes[c.target.node].name));
   for(const bone of ['Hips','LeftUpLeg','RightLeg','LeftArm','RightForeArm','Spine2','Head'])assert.ok(nodes.has(bone),name+' : '+bone);
   assert.ok(a.channels.some(c=>c.target.path==='translation'&&j.nodes[c.target.node].name==='Hips'),name+' : bassin');
   if(/Idle$|_idle$/.test(name))assert.equal(a.extras.speed,0);
   else assert.ok(a.extras.speed>.6&&a.extras.speed<5,name+' : vitesse '+a.extras.speed);
  }
  const s=n=>byName.get(n).extras.speed;
  assert.ok(s('civil_run')>2*s('civil_walk'),'la course va plus vite que la marche');
  assert.ok(s('civil_crouchLeft')<s('civil_walkLeft'),'pas chassé accroupi plus lent');
 });
}

test('the refuge plays the GLB clips on the renamed civil joints and keeps the campaign rig for jumps and the melee combo only',()=>{
 const src=readFileSync(new URL('../dist/lylu-civil-hideout.js',import.meta.url),'utf8');
 assert.match(src,/track\.name=CIVIL_JOINTS\[node\]\+track\.name\.slice\(dot\)/,'pistes renommées comme les os');
 assert.match(src,/new Map\(\[\.\.\.civilClips,\.\.\.gltf\.animations\]/,'les captures remplacent les poses calculées');
 assert.match(src,/locomotion:!mocap/);
 assert.match(src,/followCampaign&&\(!mocap\|\|!!airborne\|\|parCampagne\)/,'squelette de campagne seulement en l’air et pendant le combo');
 assert.match(src,/mocapSpeed\.get\(name\)/,'cadence des pas calée sur la vitesse du cycle');
});
