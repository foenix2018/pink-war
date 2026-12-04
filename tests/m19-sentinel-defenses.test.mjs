import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m19-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {m03Rec04Patrol} from '../dist/m03-rec04-site.js';
import {bodyOverlapsHeight,footprintContains} from '../dist/world-collision.js';
import {createM19SentinelDefenses} from '../dist/m19-sentinel-defenses.js';
import {M19_SENTINEL_DEFENSES as units,M19_SENTINEL_REC04 as site,m19DefensePhase} from '../dist/m19-sentinel-defense-sites.js';
const cols=L.buildCollisions();

test('the two anchored units and the aerial route clear cover, terminals and the central path',()=>{
 for(const a of units){
  assert.equal(L.groundSample(a.x,a.z),a.y);
  assert.ok(cols.some(b=>b.kind==='socle de défense ORDRE'&&b.x===a.x&&b.z===a.z));
  const body={x:a.x,z:a.z,elevation:a.y+.01,bodyHeight:a.height};
  assert.ok(!cols.some(b=>b.kind!=='socle de défense ORDRE'&&bodyOverlapsHeight(body,b)&&footprintContains(b,a.x,a.z,.85)));
  assert.ok(L.ROUTE.every(([x,y,z])=>Math.hypot(x-a.x,z-a.z)>1.65));
 }
 for(let i=0;i<80;i++){
  const p=m03Rec04Patrol(site,i*Math.PI*2/(.66*80));
  assert.ok(L.groundSample(p.x,p.z)<p.y-2.9);
  assert.ok(!cols.some(b=>bodyOverlapsHeight({elevation:p.y-.46,bodyHeight:.92},b)&&footprintContains(b,p.x,p.z,1.05)));
 }
 assert.deepEqual(L.INTERACTIONS.filter(s=>s.id.startsWith('s5')).map(s=>s.number),[11,12,13]);
});

function setup(){
 const game=new ArenaGame(cols,()=>.5,L.createTraversal());
 game.state='playing';game.nextWave=Infinity;game.toSpawn=0;
 Object.assign(game.player,{x:104.9,z:103.5,elevation:12,grounded:true});
 const scene=new T.Scene(),rig=createM19SentinelDefenses(T,scene,{ground:L.groundSample});
 game.campaignPropTarget=(a,b,t,shot)=>!shot.hostile?rig.hitbox(a,b,t):null;
 game.onCampaignPropImpact=x=>rig.impact(x,game);
 return{game,scene,rig};
}
function fire(game,point){
 game.bullets.push({id:game.nextId++,x:point.x-1.6,y:point.y,z:point.z,vx:295,vy:0,vz:0,damage:14,life:1,hostile:false,weapon:'r9'});
 game.step(1/60,{});
}
test('real game impacts destroy the camera, turret and reconnaissance drone independently',()=>{
 const {game,rig,scene}=setup();rig.update(game,'s5-0');
 assert.equal(rig.snapshot().network.enabled,true);
 assert.equal(rig.snapshot().rec04.batches,6);
 const [turret,camera]=units;
 const c={...camera,y:camera.y+1.12};
 const wall={x:c.x-1.3,z:c.z,y:12,hx:.12,hz:1,height:2};
 game.obstacles=[...game.obstacles,wall];fire(game,c);
 assert.equal(rig.snapshot().camera.health,2);
 game.obstacles=cols;
 fire(game,c);fire(game,c);assert.equal(rig.snapshot().camera.health,0);
 rig.update(game,'s5-0');assert.equal(rig.snapshot().network.charging,false);
 for(let i=0;i<3;i++)fire(game,{...turret,y:turret.y+.88});
 assert.equal(rig.snapshot().turret.health,0);
 for(let i=0;i<3;i++){
  rig.update(game,'s5-0');fire(game,rig.snapshot().rec04.position);
 }
 assert.equal(rig.snapshot().rec04.health,0);
 game.time+=2;rig.update(game,'s5-0');
 assert.equal(rig.snapshot().rec04.landed,true);
 assert.ok(Math.abs(new T.Box3().setFromObject(scene.getObjectByName('ORDRE / REC-04 · éclaireur aérien'),true).min.y-12)<.03);
 rig.dispose();
});
test('existing mission progress shuts the network down without adding a kill requirement',()=>{
 const {game,rig}=setup();
 assert.equal(m19DefensePhase('s4-1').active,false);
 rig.update(game,'s5-1');assert.equal(rig.snapshot().rec04.powered,true);
 game.time+=.1;rig.update(game,'s5-2');game.time+=2;rig.update(game,'s5-2');
 const s=rig.snapshot();
 assert.equal(s.network.enabled,false);assert.equal(s.network.locked,true);
 assert.equal(s.camera.health,2);assert.equal(s.turret.health,3);assert.equal(s.rec04.landed,true);
 rig.reset();rig.update(game,'arena');assert.equal(rig.snapshot().network.charging,false);
 rig.dispose();
});
