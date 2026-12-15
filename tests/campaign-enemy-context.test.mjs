import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {campaignHomeOrder,chooseCampaignLanding,contextualCampaignEnemy,initializeCampaignContact,physicalIngressHint,readCampaignContact,CAMPAIGN_PRESSURE} from '../dist/campaign-enemy-context.js';
import {advanceCampaignArrivals,queueCampaignArrival} from '../dist/campaign-arrivals.js';
import {planPhysicalArrival} from '../dist/campaign-physical-arrivals.js';

const maps=['m01-extension-layout','m02-extension-layout','m03-reconstruction-layout','m04bis-layout','ligne9-layout','m06-layout','m07-layout','m08-layout','m09-layout','m10-layout','m11-layout','m12-layout','m13-layout','m14-layout','m15-layout','m16-layout','m17-layout','m18bis-campaign-layout','m19-layout','m20-layout'];
const path=o=>({x:o.x??0,z:o.z??0,elevation:o.y??0,homeHeight:o.y??0,homeX:o.x??0,homeZ:o.z??0,radius:.6,form:o.form??'stalker',boss:o.boss});
test('all twenty authored chapter rosters resolve and use their own pressure profile',async()=>{
 assert.deepEqual(CAMPAIGN_PRESSURE.map(p=>p.chapter),Array.from({length:20},(_,i)=>i+1));
 for(const [i,name] of maps.entries()){
  const m=await import('../dist/'+name+'.js');
  const units=Object.values(m.ENCOUNTERS??m.reconstructionOpening?.ENCOUNTERS)
   .flatMap(a=>Array.isArray(a)?a:a.units??[]);
  assert.ok(units.length>5,name);
  for(const raw of units){
   assert.ok(Number.isFinite(raw.x)&&Number.isFinite(raw.z),name+' '+JSON.stringify(raw));
   const e=path(raw);
   const p=contextualCampaignEnemy({mode:'campaign',missionLevel:i+1},e);
   if(p)assert.equal(p.p.chapter,i+1,name);
  }
  for(const party of Object.values(m.REINFORCEMENTS??{}))for(const e of party)assert.ok(Number.isFinite(e.x)&&Number.isFinite(e.z),name);
 }
 assert.equal(contextualCampaignEnemy({mode:'arena'},path({})),null);
 assert.equal(contextualCampaignEnemy({mode:'campaign'},path({boss:2})),null);
});
test('no campaign entrant receives the hidden player position; real hearing remains trusted',()=>{
 const obs={x:4,y:0,z:0,hx:.12,hz:5,height:4};
 const g=new ArenaGame([obs],()=>.6);
 g.configureWeaponAccess({mode:'campaign',level:7});g.nextWave=Infinity;g.toSpawn=0;
 Object.assign(g.player,{x:8,z:0,elevation:0});
 const e={...path({x:0,z:0}),id:55,lastKnownX:8,lastKnownZ:0,lastSeenAt:-999,awareness:'search',alertedUntil:5};
 const c=initializeCampaignContact(g,e);assert.equal(e.awareness,'patrol');assert.equal(e.lastKnownX,0);
 assert.equal(readCampaignContact(c,.05,false,8),false);
 assert.equal(readCampaignContact(c,.05,true,8),false);
 assert.equal(readCampaignContact(c,.05,false,8),false);
 const hearing={...path({x:0,z:0}),id:56,lastKnownX:8,lastKnownZ:0,lastHeardAt:1,awareness:'search',alertedUntil:5};
 initializeCampaignContact(g,hearing);assert.equal(hearing.awareness,'search');assert.equal(hearing.lastKnownX,8);
});
test('a short local correction avoids clipping a wall but never moves authored roles or crosses floors',()=>{
 const e=path({x:6,z:0});
 const g={mode:'campaign',player:{x:-7,z:0,elevation:0},
  time:2,obstacles:[{x:6,z:0,hx:.23,hz:.55,y:0,height:2}],surfaceHeight:()=>0};
 const spot=chooseCampaignLanding(g,e);assert.ok(spot);assert.ok(Math.hypot(spot.x-6,spot.z)<=1.92);
 assert.equal(chooseCampaignLanding(g,{...e,patrolRoute:{}}),null);
 assert.equal(chooseCampaignLanding(g,{...e,defense:{}}),null);
 assert.equal(chooseCampaignLanding({...g,surfaceHeight:()=>3},e),null);
});
test('physical ingress fallback emerges from the same floor only if the doorway-side path is really clear',()=>{
 const obs={x:-6,z:2.9,hx:.43,hz:1.04,y:0,height:3.2};
 const g=new ArenaGame([obs],()=>.6,{height:()=>0,surfaces:()=>[],bounds:{minX:-30,maxX:30,minZ:-20,maxZ:20}});
 g.configureWeaponAccess({mode:'campaign',level:11});g.campaignArrivalPolicy=true;g.time=2;
 Object.assign(g.player,{x:-12,z:0,elevation:0});
 const e={...path({x:1,z:0}),id:87,hp:100,aimHeight:1};
 const hinted=physicalIngressHint(g,e);
 assert.ok(hinted);assert.ok(planPhysicalArrival(g,e,hinted));
 assert.deepEqual(physicalIngressHint(g,{...e,campaignIngress:{id:'known'}}),null);
 g.enemies=[e];assert.equal(queueCampaignArrival(g,e),true);assert.deepEqual(advanceCampaignArrivals(g),[]);
 g.time+=3;advanceCampaignArrivals(g);assert.equal(e.arrivalPending,false);
 assert.equal(g.events.filter(t=>t.type==='spawn'&&t.id===87).length,1);
});
test('after contact expires an unassigned squad can return to the authored zone, not the player',()=>{
 const e=path({x:6,z:0});const context=contextualCampaignEnemy({mode:'campaign',missionLevel:20},e);
 e.x=21;e.awareness='patrol';assert.deepEqual(campaignHomeOrder(context,e,8),{x:6,z:0,y:0});
 e.awareness='engaged';assert.equal(campaignHomeOrder(context,e,8),null);
});

test('mission pressure never refreshes hidden-avatar location or overrides a local patrol',async()=>{
 const {maintainKnownCampaignContact}=await import('../dist/campaign-enemy-context.js');
 const fresh={id:1,x:4,z:2,lastSeenAt:2,lastKnownX:5,lastKnownZ:3,awareness:'search'};
 const stale={...fresh,id:2,lastSeenAt:-10,awareness:'patrol'};
 const optional={...fresh,id:3,patrolRoute:{},awareness:'patrol'};
 const p={time:4,player:{x:12,z:12},enemies:[fresh,stale,optional]};
 assert.equal(maintainKnownCampaignContact(p,[1,2,3],45),1);
 assert.deepEqual([fresh.lastKnownX,fresh.lastKnownZ,fresh.alertedUntil],[5,3,7.5]);
 assert.equal(stale.awareness,'patrol');assert.equal(optional.awareness,'patrol');
});
