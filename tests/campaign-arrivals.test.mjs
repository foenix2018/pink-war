import test from 'node:test';
import assert from 'node:assert/strict';
import {queueCampaignArrival,advanceCampaignArrivals,withActiveCampaignEnemies,activeCampaignEnemies,visibleCampaignEnemies,resetCampaignArrivals,ARRIVAL_CHARGE,ARRIVAL_CROSSING,ARRIVAL_HOLD,ARRIVAL_CLOSE} from '../dist/campaign-arrivals.js';
const game=()=>({campaignArrivalPolicy:true,time:0,player:{x:0,z:10},enemies:[],events:[],obstacles:[],surfaceHeight:()=>4,event(type,v){this.events.push({type,...v});}});
const unit=id=>({id,x:id*4,z:0,elevation:4,homeHeight:4,hp:100,form:'stalker',radius:.5});
test('Initial enemies remain; reinforcements wait for the full gate charge and crossing',()=>{
 const g=game(),a=unit(0);g.enemies.push(a);assert.equal(queueCampaignArrival(g,a),false);
 g.time=1;const b=unit(1);g.enemies.push(b);assert.equal(queueCampaignArrival(g,b),true);
 const [p]=advanceCampaignArrivals(g);assert.equal(p.y,4);assert.equal(p.openedAt,1);
 assert.deepEqual(visibleCampaignEnemies(g),[a]);assert.equal(g.enemies.length,2);
 withActiveCampaignEnemies(g,()=>assert.deepEqual(g.enemies,[a]));assert.equal(g.enemies.length,2);
 g.time=1+ARRIVAL_CHARGE+.1;advanceCampaignArrivals(g);assert.equal(b.arrivalVisible,true);assert.equal(activeCampaignEnemies(g).length,1);
 g.time=1+ARRIVAL_CHARGE+ARRIVAL_CROSSING+.01;advanceCampaignArrivals(g);assert.equal(b.arrivalPending,false);assert.equal(b.x,4);assert.equal(b.z,0);assert.equal(g.events.filter(e=>e.type==='spawn').length,1);
});
test('Two gates at most including closing; no lost or duplicated unit; reset clears',()=>{
 const g=game();g.time=1;for(let i=1;i<=5;i++){const e=unit(i);g.enemies.push(e);queueCampaignArrival(g,e);}
 assert.equal(advanceCampaignArrivals(g).length,2);
 for(let i=0;i<500;i++){g.time+=.05;assert.ok(advanceCampaignArrivals(g).length<=2);}
 assert.equal(g.events.filter(e=>e.type==='spawn').length,5);assert.equal(activeCampaignEnemies(g).length,5);
 resetCampaignArrivals(g);assert.deepEqual(advanceCampaignArrivals(g),[]);
});
test('Blocked emergence uses the authored position, not a wall or different floor',()=>{
 const g=game();g.time=2;g.blocked=()=>true;const e=unit(2);g.enemies.push(e);queueCampaignArrival(g,e);
 const [p]=advanceCampaignArrivals(g);assert.equal(p.x,e.x);assert.equal(p.z,e.z);
});

test('Elapsed-time jump completes a crossing once and preserves its authored destination',()=>{
 const g=game();g.time=1;const a=unit(1),b=unit(2),c=unit(3);g.enemies.push(a,b,c);for(const e of g.enemies)queueCampaignArrival(g,e);
 advanceCampaignArrivals(g);g.time+=ARRIVAL_CHARGE+.25;advanceCampaignArrivals(g);assert.equal(a.arrivalVisible,true);assert.notEqual(a.x,4);
 g.time+=30;const sites=advanceCampaignArrivals(g);assert.equal(a.x,4);assert.equal(a.z,0);assert.equal(b.x,8);assert.equal(a.arrivalPending,false);assert.equal(b.arrivalPending,false);assert.equal(c.arrivalVisible,false);assert.equal(sites.length,1);
 g.time+=30;advanceCampaignArrivals(g);assert.equal(g.events.filter(e=>e.type==='spawn').length,3);assert.equal(c.x,12);
});
