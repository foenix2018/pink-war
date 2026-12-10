import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,segmentBox} from '../dist/game-logic.js';
import {CAMPAIGN_LOCAL_PATROLS,LOCAL_ROUND_GROUP} from '../dist/campaign-local-patrols.js';

const makeStorage=()=>{const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
const keyFor=(n,hero)=>'pink-wars-m'+n+'-checkpoint-v'+(n===13?3:1)+'-'+hero;
const guards=g=>g.enemies.filter(e=>e.patrolRoute);
for(const [number,plan] of Object.entries(CAMPAIGN_LOCAL_PATROLS)){
 const n=Number(number);
 test('N'+n+': patrol in '+plan.sector+' uses level geometry and is independent of mission gates',async()=>{
  const L=await import('../dist/m'+n+'-layout.js');
  const mod=await import('../dist/m'+n+'-mission.js');
  const t=L.createTraversal(),hero=n%2?'ghju':'lylu',storage=makeStorage();
  const g=new ArenaGame(L.buildCollisions(),()=>.5,t,hero);
  const m=mod['createM'+n+'Mission']({game:g,characterId:hero,storage,campaign:true});
  const resume=id=>{
   const stage=L.INTERACTIONS.findIndex(s=>s.id===id);
   assert.ok(stage>=0,id);
   storage.setItem(keyFor(n,hero),JSON.stringify({version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(i=>i.id)}));
   m.start({resume:true});assert.equal(m.stageId,id);
  };
  m.start();assert.equal(guards(g).length,0);
  resume(plan.stages[0]);
  assert.equal(guards(g).length,plan.units.length);
  assert.equal(m.alive(m.stageId),0,'rondes distinctes des ennemis obligatoires');
  for(const [j,e] of guards(g).entries()){
   const u=plan.units[j],points=u.patrolRoute.points;
   assert.equal(e.form,u.form);assert.ok(Math.abs(e.elevation-u.y)<.13);
   for(let i=0;i<points.length;i++){
    const [x,z]=points[i],[nx,nz]=points[(i+1)%points.length];
    for(let k=0;k<=8;k++){const a=k/8;assert.ok(Math.abs(t.height(x+(nx-x)*a,z+(nz-z)*a,0,u.y+.3)-u.y)<.14);}
    assert.ok(!g.obstacles.some(b=>!b.walkableSurface&&segmentBox(
     {x,z,y:u.y+.57},{x:nx,z:nz,y:u.y+.57},{...b,hx:b.hx+e.radius,hz:b.hz+e.radius})!==null),JSON.stringify([x,z,nx,nz]));
   }
  }
  Object.assign(g.player,{x:L.START.x,z:L.START.z,elevation:L.START.y,grounded:true});
  const e=guards(g)[0],[x,z]=[e.x,e.z];
  for(let i=0;i<9;i++)g.step(.063,{});
  assert.equal(e.awareness,'patrol');assert.ok(Math.hypot(x-e.x,z-e.z)>.22);
  m.restoreCheckpoint();assert.equal(m.alive(LOCAL_ROUND_GROUP),plan.units.length);
  const end=L.INTERACTIONS.findIndex(i=>i.id===plan.stages.at(-1))+1;
  resume(L.INTERACTIONS[end].id);assert.equal(guards(g).length,0);
 });
}

test('N19: the two REC-04 circuits are distinct and never clip the terrain or fixed defenses',async()=>{
 const {SCOUTS,scoutRoot}=await import('../dist/m19bis-front-combat.js');
 const {COLLISIONS,height}=await import('../dist/m19bis-layout.js');
 for(const [i,s] of SCOUTS.entries()){
  let min=Infinity,max=-Infinity;
  for(let t=0;t<=18;t+=.2){
   const a=scoutRoot(s,t,i),b=scoutRoot(s,t+.2,i);
   min=Math.min(min,a.z);max=Math.max(max,a.z);
   assert.ok(a.y-height(a.x,a.z)>4.4);
   assert.ok(!COLLISIONS.some(c=>!c.walkableSurface&&segmentBox(a,b,{...c,hx:c.hx+.6,hz:c.hz+.6})!==null),JSON.stringify(a));
  }
  assert.ok(max-min>=8.25);
 }
 assert.notEqual(SCOUTS[0].pace,SCOUTS[1].pace);
});
