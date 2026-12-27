import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m04bis-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM04JanusSecurity} from '../dist/m04-janus-security.js';
import {M04_VIGIE as S,M04_VIGIE_SHELF as shelf,M04_REC04 as R} from '../dist/m04-janus-security-sites.js';
import {m03Rec04Patrol} from '../dist/m03-rec04-site.js';
import {bodyOverlapsHeight,footprintContains} from '../dist/world-collision.js';
const traversal=L.createTraversal(),collisions=L.buildCollisions();

test('the Vigie is mounted clear of the scanner and the scout fits its entire fictional patrol',()=>{
 assert.ok(collisions.some(c=>c.kind===shelf.kind&&Math.abs(c.y+c.height-S.y)<1e-8));
 assert.ok(collisions.some(c=>c.kind==='sas-service-partition'&&footprintContains(c,shelf.x-shelf.hx,S.z)));
 assert.ok(shelf.z-shelf.hz>67.17+.73 && shelf.z+shelf.hz<70.35-.145,'shelf clears the wall sign and amber lamp');
 // The exact support footprint must stay outside the whole activation circle.
 for(const i of L.INTERACTIONS){
  const dx=Math.max(0,Math.abs(i.x-shelf.x)-shelf.hx),dz=Math.max(0,Math.abs(i.z-shelf.z)-shelf.hz);
  assert.ok(Math.hypot(dx,dz)>i.radius,'support clears '+i.id);
 }
 assert.ok(collisions.filter(o=>o.kind==='scanner').every(o=>o.height<shelf.y));
 for(let k=0;k<100;k++){
  const p=m03Rec04Patrol(R,k*2*Math.PI/(.66*100));
  assert.equal(L.areaAt(p.x,p.z),'hangar');
  assert.equal(traversal.height(p.x,p.z),0);
  assert.ok(!collisions.some(c=>bodyOverlapsHeight({elevation:p.y-.46,bodyHeight:.92},c)&&footprintContains(c,p.x,p.z,1.05)));
 }
});
function setup(){
 const game=new ArenaGame(collisions,()=>.5,traversal);
 game.state='playing';game.nextWave=Infinity;game.toSpawn=0;
 const scene=new T.Scene(),rig=createM04JanusSecurity(T,scene);
 game.campaignPropTarget=(a,b,t,shot)=>!shot.hostile?rig.hitbox(a,b,t):null;
 game.onCampaignPropImpact=x=>rig.impact(x,game);
 return{game,scene,rig};
}
function at(g,x,z){Object.assign(g.player,{x,z,elevation:0,grounded:true});}
function shoot(g,p){
 const {x,z,elevation}=g.player,y=elevation+1.57;
 const ray=new T.Vector3(p.x-x,p.y-y,p.z-z).setLength(245);
 g.bullets.push({id:g.nextId++,x,y,z,vx:ray.x,vy:ray.y,vz:ray.z,damage:14,life:1,hostile:false,weapon:'r9'});
 g.step(1/60,{});
}
test('the Vigie surveys the playable approach and loses sight behind the partition',()=>{
 const {game,rig,scene}=setup();
 for (const z of [70,71,72]){
  at(game,0,z);rig.update(game,'sas',[]);
  assert.equal(rig.snapshot().vigie.detected,true,'centre lane at z='+z);
 }
 const bounds=new T.Box3().setFromObject(scene.getObjectByName('JANUS / Vigie-12 du sas d’inspection'),true);
 assert.ok(bounds.max.y<3.79 && bounds.min.y>1.8,'clears the cable tray and the standing player');
 assert.ok(bounds.max.x < -2.25,'clear of the scanner portal');
 at(game,-6,69.8);rig.update(game,'sas',[]);
 assert.equal(rig.snapshot().vigie.detected,false);
 rig.dispose();
});
test('world impacts break the optical head and bring the REC-04 down to the actual floor',()=>{
 const {game,rig,scene}=setup();
 at(game,0,69.8);rig.update(game,'sas',[]);
 assert.deepEqual(rig.snapshot().vigie,{health:2,network:true,detected:true,visible:true});
 const p={x:S.x,y:S.y+.85,z:S.z+.05};
 game.obstacles=[...collisions,{x:p.x+1.2,y:0,z:p.z,hx:.12,hz:1,height:4}];
 shoot(game,p);assert.equal(rig.snapshot().vigie.health,2);
 game.obstacles=collisions;shoot(game,p);shoot(game,p);assert.equal(rig.snapshot().vigie.health,0);
 at(game,-69,17);rig.update(game,'relais',[]);
 for(let i=0;i<3;i++){rig.update(game,'relais',[]);shoot(game,rig.snapshot().rec04.position);}
 assert.equal(rig.snapshot().rec04.health,0);
 game.time+=2;rig.update(game,'relais',[]);assert.equal(rig.snapshot().rec04.landed,true);
 assert.ok(new T.Box3().setFromObject(scene.getObjectByName('ORDRE / REC-04 · éclaireur aérien'),true).min.y<.03);
 rig.dispose();
});
test('existing badge and relay phases switch off intact devices',()=>{
 const {game,rig}=setup();
 at(game,0,69.8);rig.update(game,'sas',[]);assert.equal(rig.snapshot().vigie.network,true);
 rig.update(game,'cour',['scanner']);assert.equal(rig.snapshot().vigie.network,false);
 at(game,-69,17);rig.update(game,'relais',['scanner']);assert.equal(rig.snapshot().rec04.powered,true);
 game.time+=1;rig.update(game,'relais',['scanner','relais-ouest']);
 game.time+=2;rig.update(game,'relais',['scanner','relais-ouest']);
 assert.equal(rig.snapshot().rec04.health,3);assert.equal(rig.snapshot().rec04.landed,true);
 rig.dispose();
});
