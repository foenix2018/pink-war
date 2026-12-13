import test from 'node:test';
import assert from 'node:assert/strict';
import {createSentryEncounter} from '../dist/fortification-sentries.js';
import {M16_SENTRY_SITES,m17SentrySites} from '../dist/fortification-sentry-sites.js';
import * as L16 from '../dist/m16-layout.js';
import * as L17 from '../dist/m17-layout.js';
const example={id:'vigie',x:0,y:14,z:0,scale:1,range:28,stages:['arena']};
function game(){return{time:0,state:'playing',player:{x:0,z:10,elevation:12},nextId:1,events:[],bullets:[],blocked:()=>false,event(type,p){this.events.push({type,...p});}};}

const distanceToSegment=(s,a,b)=>{
 const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((s.x-a.x)*dx+(s.z-a.z)*dz)/(dx*dx+dz*dz||1)));
 return Math.hypot(s.x-a.x-t*dx,s.z-a.z-t*dz);
};
test('all four sentries stand on dedicated unobstructed floor anchors beside the route',()=>{
 for(const [L,sites] of [[L16,M16_SENTRY_SITES],[L17,m17SentrySites(L17.Y)]]){
  assert.equal(sites.length,2);
  const cols=L.buildCollisions();
  for(const s of sites){
   assert.equal(s.base,'ground');
   assert.ok(s.y-s.floor>.19&&s.y-s.floor<.22);
   for(const dx of [-1.09,0,1.09])for(const dz of [-1.09,0,1.09])assert.equal(L.groundSample(s.x+dx,s.z+dz),s.floor);
   const anchor=cols.find(c=>c.id==='sentry-post-'+s.id);
   assert.ok(anchor&&anchor.y===s.floor&&anchor.height===.42);
   assert.ok(cols.every(c=>c===anchor||!(c.y<s.floor+1.6&&c.y+c.height>s.floor+.015&&Math.abs(c.x-s.x)<c.hx+1.09&&Math.abs(c.z-s.z)<c.hz+1.09)));
   assert.ok(L.GUIDES.every(g=>g.slice(1).every((b,i)=>distanceToSegment(s,g[i],b)>7)));
  }
 }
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
test('friendly defenses respect site availability and will only aim at active enemies',()=>{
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
