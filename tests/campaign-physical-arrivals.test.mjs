import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m08-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {planPhysicalArrival,preferCampaignPatrol} from '../dist/campaign-physical-arrivals.js';
import {advanceCampaignArrivals,queueCampaignArrival,visibleCampaignEnemies} from '../dist/campaign-arrivals.js';
import {createM08Mission} from '../dist/m08-mission.js';

const make=(open=[])=>{
 const h=new ArenaGame(L.buildCollisions({open}),()=>.3,L.createTraversal());
 h.campaignArrivalPolicy=true;h.state='playing';return h;
};
test('Three JANUS entries traverse the real doorway and never route through its closed leaf',()=>{
 const views={ateliers2:[-46,45],noeud1:[30,5],extraction1:[-65,-65]};
 for(const [id,route] of Object.entries(L.JANUS_REINFORCEMENT_INGRESS)){
  const [x,z]=views[id],e={homeHeight:0,radius:.9};
  const open=make([route.door]),closed=make();
  Object.assign(open.player,{x,z,elevation:0});Object.assign(closed.player,{x,z,elevation:0});
  assert.ok(planPhysicalArrival(open,e,route),id);
  assert.equal(planPhysicalArrival(closed,e,route),null,id);
  Object.assign(open.player,{x:route.points[0][0]+1,z:route.points[0][1]});
  assert.equal(planPhysicalArrival(open,e,route),null,id+' watched');
 }
});
test('JANUS group is reserved immediately, crosses the opening in view, then joins combat once',()=>{
 const route=L.JANUS_REINFORCEMENT_INGRESS.ateliers2,g=make([route.door]);
 Object.assign(g.player,{x:-46,z:45,elevation:0});g.time=1;
 const e={id:12345,x:-84,z:60,elevation:0,homeHeight:0,aimHeight:1.42,radius:.95,hp:100,form:'brute',campaignIngress:route};
 g.enemies=[e];assert.equal(queueCampaignArrival(g,e),true);
 assert.deepEqual(advanceCampaignArrivals(g),[]);assert.equal(visibleCampaignEnemies(g).length,0);
 const duration=planPhysicalArrival(g,e,route).duration;g.time+=duration*.8;advanceCampaignArrivals(g);
 assert.equal(visibleCampaignEnemies(g).length,1);assert.equal(e.arrivalPending,true);assert.ok(e.x<-5);
 g.time+=duration*.25;advanceCampaignArrivals(g);advanceCampaignArrivals(g);
 assert.equal(e.arrivalPending,false);assert.equal(e.x,route.points.at(-1)[0]);
 assert.equal(g.events.filter(o=>o.type==='spawn'&&o.id===e.id).length,1);
});
test('Arrival at JANUS starts with an existing patrol baseline instead of surprise spawns',()=>{
 const g=make(),m=createM08Mission({game:g});m.start();
 assert.equal(m.groups().rondesQuai.deployed,L.ENCOUNTERS.rondesQuai.units.length);
 assert.ok(g.enemies.every(e=>e.awareness==='patrol'&&!e.arrivalPending));
 g.time=10;const e={x:g.player.x+1,z:g.player.z,arrivalPending:true};
 assert.equal(preferCampaignPatrol(g,e),false);assert.equal(e.arrivalPending,true);
});

test('Dock reinforcement runs around the real loading truck, not its collider',()=>{
 const g=make();Object.assign(g.player,{x:4,z:83,elevation:0});
 assert.ok(g.obstacles.some(o=>o.kind==='truck'&&o.x===40&&o.z===78));
 const p=planPhysicalArrival(g,{homeHeight:0,radius:.8},L.JANUS_DOCK_TRUCK_INGRESS);
 assert.ok(p&&p.length>10);
 Object.assign(g.player,{x:41,z:90});
 assert.equal(planPhysicalArrival(g,{homeHeight:0,radius:.8},L.JANUS_DOCK_TRUCK_INGRESS),null);
});
test('The live mission uses the truck and the opening; the workshop guards are already waiting',()=>{
 const g=make(),m=createM08Mission({game:g});m.start();g.state='playing';
 const go=(x,z)=>Object.assign(g.player,{x,z,elevation:0});
 g.time=10;go(5,83);m.update();
 assert.equal(m.stageId,'quai');
 assert.equal(g.enemies.filter(e=>e.campaignIngress?.id==='quai-camion').length,1);
 g.enemies.length=0;const badge=L.INTERACTIONS.find(i=>i.id==='badge');go(badge.x,badge.z);assert.equal(m.interact()?.id,'badge');
 assert.equal(m.stageId,'ateliers');assert.equal(m.groups().ateliers.deployed,L.ENCOUNTERS.ateliers.units.length);
 assert.ok(g.enemies.some(e=>e.janusGuard&&e.awareness==='patrol'&&!e.arrivalPending));
 go(-46,45);g.enemies.length=0;g.time+=5;m.update();
 assert.equal(g.enemies.filter(e=>e.campaignIngress?.door==='portique').length,1);
});
