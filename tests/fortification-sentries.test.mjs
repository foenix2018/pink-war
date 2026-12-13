import test from 'node:test';
import assert from 'node:assert/strict';
import {createSentryEncounter} from '../dist/fortification-sentries.js';
import {M16_SENTRY_SITES,m17SentrySites} from '../dist/fortification-sentry-sites.js';
const example={id:'vigie',x:0,y:14,z:0,scale:1,range:28,stages:['arena']};
function game(){return{time:0,state:'playing',player:{x:0,z:10,elevation:12},nextId:1,events:[],bullets:[],blocked:()=>false,event(type,p){this.events.push({type,...p});}};}

test('sentries are attached to a real barricade and roofs rather than floating at collider height',()=>{
 assert.deepEqual(M16_SENTRY_SITES.map(s=>s.id),['assaut-sas','assaut-belvedere']);
 assert.ok(M16_SENTRY_SITES.every(p=>p.y-p.floor>0&&p.y-p.floor<.2));
 assert.deepEqual(m17SentrySites(12).map(s=>[s.section,s.y,s.floor,s.ally]),[
  ['ouest',30.19,29.92,true],['sud',30.19,29.92,true]
 ]);
});
test('hostile sentry respects stage, warning, cover, cooldown and the original shot position',()=>{
 const g=game(),sim=createSentryEncounter([example,{...example,id:'second',x:7}]);sim.bind(g);
 sim.tick(g,'entry');g.time=1;sim.tick(g,'entry');assert.equal(g.events.length,0);
 sim.tick(g,'arena');g.time=1.7;sim.tick(g,'arena');
 assert.equal(g.events.filter(e=>e.type==='turret-lock').length,1);assert.equal(g.bullets.length,0);
 g.blocked=()=>true;g.time=2.1;sim.tick(g,'arena');assert.equal(sim.snapshot()[0].charging,false);
 g.blocked=()=>false;g.time=3;sim.tick(g,'arena');g.player.x=2;g.time=4.2;sim.tick(g,'arena');
 assert.equal(g.bullets.length,1);assert.equal(g.bullets[0].vx,0);assert.ok(g.bullets[0].hostile);
 sim.tick(g,'exit');assert.ok(sim.snapshot().every(s=>!s.online&&!s.charging));
});
test('friendly roof requires its support to be loaded and will only aim at active enemies',()=>{
 const g=game(),support={loaded:false},sim=createSentryEncounter([{...example,ally:true}],{valid:()=>support.loaded});
 sim.bind(g);sim.tick(g,'arena');g.time=1;sim.tick(g,'arena',[{x:2,z:5,elevation:12,hp:3}]);assert.equal(sim.snapshot()[0].charging,false);
 support.loaded=true;g.time=2;sim.tick(g,'arena',[{x:2,z:5,elevation:12,hp:3,arrivalPending:true}]);assert.equal(sim.snapshot()[0].charging,false);
 sim.tick(g,'arena',[{x:2,z:5,elevation:12,hp:3}]);g.time=3;sim.tick(g,'arena',[{x:2,z:5,elevation:12,hp:3}]);
 assert.equal(g.bullets.length,1);assert.ok(!g.bullets[0].hostile&&g.bullets[0].companion);
});
test('player can destroy the hostile sentry without entering a wave; salvage is awarded once',()=>{
 const g=game(),drops=[];
 g.campaignPropTarget=(a,b,t)=>t>.9?{t:.9,old:true}:null;let chained=0;g.onCampaignPropImpact=()=>{chained++;};
 const sim=createSentryEncounter([example],{salvage:(...a)=>drops.push(a)});sim.bind(g);sim.tick(g,'arena');
 const a={x:0,y:14.78,z:8},b={x:0,y:14.78,z:-2};
 assert.ok(g.campaignPropTarget(a,b,1,{}).sentry);assert.ok(g.campaignPropTarget(a,b,1,{companion:true}).old);
 g.onCampaignPropImpact({old:true});assert.equal(chained,1);
 for(let i=0;i<3;i++)g.onCampaignPropImpact(g.campaignPropTarget(a,b,1,{}));
 assert.equal(sim.snapshot()[0].hp,0);assert.equal(drops.length,1);
 assert.ok(g.campaignPropTarget(a,b,1,{}).old);assert.equal(drops.length,1);
});
