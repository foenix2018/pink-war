import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {autoCoverCrouch} from '../dist/locomotion.js';
import {createPlayerCover,findPlayerCover} from '../dist/player-cover.js';
import {ZONES} from '../dist/m17-zones-data.js';
import {readFileSync} from 'node:fs';

const crate={x:0,z:0,y:0,hx:1.4,hz:.85,height:1.12,kind:'crate'};
const simulate=(id,hz,boxes=[crate],position={x:0,z:2.5,elevation:0})=>{
 const g=new ArenaGame(boxes,()=>.5,null,id);g.reset(id);g.nextWave=Infinity;g.toSpawn=0;
 Object.assign(g.player,{...position,grounded:true});const cover=createPlayerCover(null);let yaw=0;
 const tick=(input={})=>{const dt=1/hz,{x=0,z=0,jump=false,aim=false}=input;
  const cm=cover.step(g.player,g.obstacles,{dt,x,z,yaw,allow:true,jump,aim});
  if(cm?.newYaw!=null)yaw=cm.newYaw;
  g.step(dt,{x,z,yaw,coverMove:cm,jump,jumpPressed:jump});return cm;};
 return {g,cover,tick};
};
for(const id of ['ghju','lylu'])for(const hz of [15,30,60,120])
test(id+' at '+hz+'fps: forward contact enters low cover instead of automatic vault; jump still climbs',()=>{
 const {g,cover,tick}=simulate(id,hz);
 for(let i=0;i<hz*2;i++)tick({z:-1});
 assert.equal(cover.snapshot().low,true);
 assert.equal(g.player.crouched,true);assert.equal(g.player.elevation,0);
 assert.ok(!g.player.mantle);
 assert.ok(g.player.z>1.39&&g.player.z<1.53,'stay on physical side, no teleport');
 assert.ok(g.blockedByShot({x:0,y:.6,z:-5},{x:0,y:.6,z:g.player.z}),'real cover still intercepts shots');
 for(let i=0;i<Math.ceil(.4*hz);i++)tick({aim:true});
 assert.equal(g.player.crouched,false,'peek rises when aiming');
 for(let i=0;i<Math.ceil(.4*hz);i++)tick();
 assert.equal(g.player.crouched,true,'returns into low cover after aim');
 tick({z:-1,jump:true});
 assert.equal(cover.active,false);assert.equal(g.player.crouched,false);
 assert.ok(g.player.mantle||g.player.verticalSpeed>0||g.player.elevation>0,'deliberate jump still works');
});
test('button release while held forward does not immediately reattach, until a fresh approach',()=>{
 const {g,cover,tick}=simulate('ghju',60,[crate],{x:0,z:1.42,elevation:0});
 tick({z:-1});assert.equal(cover.active,true);
 cover.press();tick({z:-1});assert.equal(cover.active,false);
 // Immediately stop at the current position; no additional movement request.
 tick();tick({z:-1});assert.equal(cover.active,true);
});
test('manual crouch is restored after leaving a low cover following a peek',()=>{
 const p={};assert.equal(autoCoverCrouch(p,{low:true},{crouched:true}),true);
 assert.equal(autoCoverCrouch(p,{low:true,stand:true},{crouched:true}),false);
 assert.equal(autoCoverCrouch(p,{low:true},{crouched:false}),true);
 assert.equal(autoCoverCrouch(p,null,{crouched:true}),true);
 const q={};assert.equal(autoCoverCrouch(q,{low:true},{crouched:false}),true);
 assert.equal(autoCoverCrouch(q,null,{crouched:true}),false);
});
test('N17 actual short sandbags, chicanes and crates qualify on their visible face',()=>{
 const kinds=['sacs de sable','Chicane latérale du Carrefour','caisse'];
 for(const [kind] of kinds.map(k=>[k])){
  const d=ZONES.flatMap(z=>z.colliders).find(c=>c.kind===kind&&c.h<.78&&c.h>=.48&&Math.max(c.w,c.d)>.8);
  assert.ok(d,kind);
  const c={kind:d.kind,x:d.x,z:d.z,y:12+d.y,hx:d.w/2,hz:d.d/2,height:d.h};
  const p={x:d.x,z:d.z+d.d/2+.63,elevation:12,grounded:true,hp:100};
  // Select along the long face if the depth side is the longer cover silhouette.
  if(d.w<.65){p.x=d.x+d.w/2+.63;p.z=d.z;}
  const f=findPlayerCover(p,[c],0);
  assert.ok(f?.low,kind);
  const controller=createPlayerCover(null);controller.step(p,[c],{dt:1/60,yaw:0});
  controller.press();assert.equal(controller.step(p,[c],{dt:1/60,yaw:0})?.low,true);
 }
});
test('curb, floor, glass and non-ballistic props cannot masquerade as usable cover',()=>{
 const p={x:0,z:1.42,elevation:0};
 for(const w of [{...crate,height:.35,kind:'curb'},{...crate,walkableSurface:true},{...crate,surface:'glass'},{...crate,ballistic:false}])assert.equal(findPlayerCover(p,[w],0),null);
});
test('legacy chapter 1 and 2 now hand their actual low prop shapes to the cover controller before auto-vault',()=>{
 const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
 const a=read('m01bis-play.js'),b=read('m02bis-play.js');
 assert.match(a,/coverBoxes=stage<8\?stationVaultBoxes/);assert.match(a,/if\(!coverMove&&stage<8/);
 assert.match(b,/coverBoxes=market\?\[\.\.\.nativeCover,\.\.\.MARKET_PROPS\]/);assert.match(b,/if\(!coverMove&&market/);
 const n20=read('m20-v32-player.mjs');assert.match(n20,/cover\.cameraEnd\(end\)/);assert.match(n20,/cover\.place\(model\.root\)/);assert.match(n20,/coverStep,clearCover/);
});
