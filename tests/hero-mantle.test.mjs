import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {findPlayerMantle} from '../dist/player-mantle.js';
import {NOX_CLIMB} from '../dist/hero-climb-nox-data.js';
import {heroFlightFlags} from '../dist/hero-capabilities.js';
import {CHARACTERS} from '../dist/characters.js';
import {createCharacterKit,createSoldier} from '../dist/soldier.js';
import {buildGun} from '../dist/weapons.js';
const crate={x:0,z:0,y:0,hx:1.4,hz:.85,height:.9,kind:'crate'};
const game=(b,profile='ghju')=>{
 const g=new ArenaGame(b,()=>.5);g.reset(profile);g.nextWave=Infinity;g.toSpawn=0;
 Object.assign(g.player,{x:0,z:1.39,elevation:0,grounded:true});return g;
};
for(const profile of CHARACTERS)for(const hz of [15,30,90])test(profile.id+' NOX under actor control, '+hz+' fps',()=>{
 const g=game([crate],profile.id),p=g.player;
 g.step(1/hz,{z:-1,jumpPressed:true});assert.ok(p.mantle);assert.equal(g.drainEvents().some(e=>e.type==='mantle'),true);
 for(let i=0;i<hz;i++){
  const flag=heroFlightFlags(p);
  assert.equal(!!flag.mantle,!!p.mantle);g.step(1/hz,{});
 }
 assert.ok(p.grounded&&!p.mantle&&Math.abs(p.elevation-.9)<1e-8);
});
test('ceiling, props that lack a platform, authored tall walls and forbidden landing reject climb',()=>{
 for(const b of [
   [{...crate,kind:'wall'}], [{...crate,height:1.45}], [{...crate,hx:.12}], [{...crate,mantle:false}],
   [crate,{x:0,z:.6,y:2.08,hx:2,hz:2,height:.25,kind:'toiture',walkableSurface:true}],
 ]){const g=game(b);assert.equal(findPlayerMantle(g,g.player,0,-1),null);}
 const g=game([crate]);g.playerCeiling=(x,z,lo,hi)=>lo<2.2&&hi>2.2?2.2:Infinity;
 assert.equal(findPlayerMantle(g,g.player,0,-1),null);
 const c=game([crate]);c.player.worldCanWalk=(x,z)=>z>=.6;
 assert.equal(findPlayerMantle(c,c.player,0,-1),null);
});
for(const p of CHARACTERS)test('authentic '+p.id+' rig samples NOX motion with released hands followed by weapon visibility',()=>{
 const k=createCharacterKit(new T.Texture()),mats=Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(n=>[n,new T.MeshStandardMaterial()]));
 const m=createSoldier(k,()=>buildGun({mats,gloves:k.gloves,sleeve:false,makeFlash:p=>{const f=new T.Object3D();p.add(f);return f;}}),p);
 assert.ok(NOX_CLIMB.duration>.60&&NOX_CLIMB.tracks.LeftArm.length>60);
 const poses=[];
 for(let i=0;i<5;i++){
  m.animate(i/60,false,0,0,0,1/60,{mantle:{progress:.18+i*.15,yaw:0}});
  const q=m.jointPositions();assert.ok(q.leftWrist.toArray().every(Number.isFinite));
  assert.equal(m.gun.parent.visible,false);
  assert.equal(m.root.getObjectByName('Main droite en appui').visible,true);
  poses.push(q);
 }
 assert.ok(poses[0].leftWrist.distanceTo(poses[3].leftWrist)>.1);
 m.animate(.5,false,0,0,0,1/60,{});assert.equal(m.gun.parent.visible,true);
 m.dispose();
});

for(const profile of CHARACTERS)test('climb palms contact the authored front lip for '+profile.id,()=>{
 const k=createCharacterKit(new T.Texture()),mats=Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(n=>[n,new T.MeshStandardMaterial()]));
 const m=createSoldier(k,()=>buildGun({mats,gloves:k.gloves,sleeve:false,makeFlash:p=>{const f=new T.Object3D();p.add(f);return f;}}),profile);
 m.root.scale.setScalar(m.heightScale);
 const g=game([crate],profile.id);g.step(1/60,{z:-1,jumpPressed:true});
 let best=Infinity;
 for(let i=0;i<27;i++){
  const p=g.player;assert.ok(p.mantle);m.root.position.set(p.x,p.elevation,p.z);m.animate(0,false,0,0,0,1/60,heroFlightFlags(p));
  const q=m.jointPositions(),r=[q.leftWrist,q.rightWrist].map((w,j)=>w.distanceTo(new T.Vector3(...p.mantle.hands[j])));
  if(p.mantle.progress>.26&&p.mantle.progress<.43)best=Math.min(best,Math.max(...r));
  g.step(1/60,{});
 }
 assert.ok(best<.12,'both hands get within 12 cm of the physical lip during support');m.dispose();
});
