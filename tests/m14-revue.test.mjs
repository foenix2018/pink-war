import {automaticStage} from '../dist/campaign-zone-progression.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import {footprintContains,bodyOverlapsHeight} from '../dist/world-collision.js';
import {M14_FLOORS,m14FloorRect,m14Surface} from '../dist/m14-floor-spec.js';
import * as L from '../dist/m14-layout.js';

test('M14 materials cover every deck, all seven terraces and both elevator floors',()=>{
 const t=L.createTraversal();
 for(const f of L.DECKS){
  const k=m14Surface(f.id),m=M14_FLOORS[k];assert.ok(m,f.id);
  const s=t.surfaces(f.x,f.z).find(s=>s.id===f.id);assert.equal(s?.height,f.height);assert.equal(s?.surface,m.sound);
 }
 for(const v of Object.values(M14_FLOORS))for(const [kind,res] of [['diff',v.diff],[v.normal,v.diff],['rough',v.rough]])assert.ok(existsSync(new URL('../dist/assets/'+v.scan+'_'+kind+'_'+res+'.jpg',import.meta.url)),v.scan+' '+kind);
});

test('M14 existing PINK service room and all 22 physical consoles leave the face-side interaction available',()=>{
 const obs=L.buildCollisions(),t=L.createTraversal();assert.ok(L.chapterSpaces().shelters.some(p=>p.room==='pink'));assert.equal(L.OBJECTIVE_STATIONS.length,22);
 for(const s of L.OBJECTIVE_STATIONS){
  if(automaticStage(14,s.id))continue;
  const px=s.x+Math.sin(s.yaw)*1.35,pz=s.z+Math.cos(s.yaw)*1.35,trigger=L.INTERACTIONS.find(i=>i.id===s.id);
  assert.equal(t.height(px,pz,0,s.y+.04),s.y,s.id);
  assert.ok(obs.some(c=>c.id==='m14-console-'+s.id&&c.x===s.x&&Math.abs(c.z-s.z)<=(s.id==='lab-scan'?.11:0)),s.id);
  assert.ok(!obs.some(c=>!c.walkableSurface&&bodyOverlapsHeight({elevation:s.y,bodyHeight:1.75},c)&&footprintContains(c,px,pz,.55)),s.id);
  assert.ok(Math.hypot(px-trigger.x,pz-trigger.z)<trigger.radius,s.id);
 }
});

test('M14 real movement and collision radius clear every guided point apart from the intentional lift transfer',()=>{
 const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal());
 game.nextWave=-1;game.configureWeaponAccess({mode:'campaign',level:14});
 Object.assign(game.player,{x:L.START.x,z:L.START.z,elevation:L.START.y,grounded:true,verticalSpeed:0});
 for(const [stage,goal] of L.INTERACTIONS.entries()){
  if(goal.id==='arrival')Object.assign(game.player,{x:goal.x,z:goal.z,elevation:goal.y,grounded:true,verticalSpeed:0});
  for(const {x,y,z} of [...L.GUIDES[stage].slice(goal.id==='arrival'?2:1),goal]){
   let reached=false;
   for(let f=0;f<4600;f++){
    const dx=x-game.player.x,dz=z-game.player.z,dist=Math.hypot(dx,dz);
    if(dist<.27&&Math.abs(game.player.elevation-y)<.27){reached=true;break;}
    const yaw=Math.atan2(-dx,-dz);
    game.step(1/60,{x:0,z:-Math.min(1,dist*2.7),yaw,moveYaw:yaw});
   }
   assert.ok(reached,goal.id+' : '+[x,y,z].join(','));
  }
 }
});
test('M14 PINK service room has a reachable open doorway and an equipped interior',()=>{
 const plan=L.chapterSpaces(),room=plan.shelters.find(s=>s.room==='pink');
 const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal());
 game.nextWave=-1;game.configureWeaponAccess({mode:'campaign',level:14});
 Object.assign(game.player,{x:room.door.x-2,z:room.door.z,elevation:room.y,grounded:true,verticalSpeed:0});
 for(let i=0;i<320&&game.player.x<room.door.x+1.15;i++)game.step(1/60,{x:0,z:-1,yaw:-Math.PI/2,moveYaw:-Math.PI/2});
 assert.ok(game.player.x>=room.door.x+1.15);assert.equal(game.player.elevation,68);
 assert.ok(plan.furniture.some(p=>p.room==='pink'&&p.kind==='server'));
});

test('M14 material surfaces do not double cover the metre of bridge overlapping PINK',()=>{
 const tops=L.DECKS.map(f=>m14FloorRect(f,L.DECKS));
 for(const [i,a] of tops.entries())for(const b of tops.slice(i+1)){
  if(a.height!==b.height)continue;
  const x=Math.min(a.x2,b.x2)-Math.max(a.x1,b.x1),z=Math.min(a.z2,b.z2)-Math.max(a.z1,b.z1);
  assert.ok(x<=0||z<=0,a.id+' '+b.id);
 }
});

test('both glass-sided landings have open approaches and physical edge bays',()=>{
 const obs=L.buildCollisions();
 const sides=obs.filter(c=>c.kind==='verrière de la cage');
 assert.equal(sides.length,2);
 assert.equal(obs.filter(c=>c.kind==='glissière de cabine').length,2);
 assert.equal(obs.filter(c=>c.kind==='pied moulé').length,8);
 for(const y of [44,68])for(const x of [25.7,30,35,40,44.3]){
  assert.ok(sides.every(c=>y>=c.y&&y<c.y+c.height&&Math.abs(x-c.x)<=c.hx));
  assert.ok(sides.every(c=>Math.abs(-125-c.z)>c.hz+4.5));
 }
});
