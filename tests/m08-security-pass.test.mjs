import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {AREAS,DOORS,buildCollisions,INTERACTIONS} from '../dist/m08-layout.js';
import {partitionJanusDeck,overlapsJanus} from '../dist/m08-junctions.js';
import {janusRoofBands} from '../dist/m08-joint-roofs.js';
import {moveInArena} from '../dist/game-logic.js';
import {SEC_LANE,partitionJanusSecurityLane,janusSecurityLights,renderJanusSecurity,createJanusSecurityFeeds} from '../dist/m08-security-pass.js';
const obs=buildCollisions({open:['securite','archives']});
test('corridor panels replace rather than overlap the original gray spine',()=>{
 const part=partitionJanusDeck(AREAS,DOORS),p=partitionJanusSecurityLane(part.spine);
 assert(p.deck.length>=16&&p.deck.length<=22);
 for(const q of p.deck){
  assert(q.x1>=SEC_LANE.x1&&q.x2<=SEC_LANE.x2&&q.z1>=SEC_LANE.z1&&q.z2<=SEC_LANE.z2);
  assert(!p.out.some(x=>overlapsJanus(x,q)));
 }
 const area=l=>l.reduce((s,r)=>s+(r.x2-r.x1)*(r.z2-r.z1),0);
 assert(Math.abs(area(p.bed)+area(p.out)-area(part.spine))<.001);
 assert(area(p.deck)<area(p.bed)&&area(p.deck)>area(p.bed)*.98);
});
test('the existing security doorway and open west connection remain traversable',()=>{
 for(const z of [-11.4,-10.1,-8.7])for(const s of [-1,1]){
  const p={x:-26-s*27,z,grounded:true,elevation:0};
  for(let i=0;i<540;i++)moveInArena(p,s*.10,0,.53,obs);
  assert(Math.abs(p.x-(-26+s*27))<.035,JSON.stringify(p));
 }
 const control=INTERACTIONS.find(x=>x.id==='surveillance');
 assert.deepEqual([control.x,control.z],[-82.8,-26]);
});
test('fixtures hang below actual roof slabs and all inset covers clear walking height',()=>{
 const M=new Proxy({},{get:(_,p)=>p}),pieces=[],floor=[];
 const stats=renderJanusSecurity({M,piece:(...v)=>pieces.push(v),floorRect:(...v)=>floor.push(v),obstacles:obs});
 assert.deepEqual(stats,{fixtures:7,wallRuns:2,consoleRows:3});
 for(const l of janusSecurityLights()){
  const a=AREAS.find(a=>a.id===(l.x>-45?'couloir':'securite'));
  assert(janusRoofBands(a).some(b=>l.z-.22>b.from&&l.z+.22<b.to));
  assert(pieces.some(([m,x,y,z])=>m==='coolOpal'&&Math.hypot(x-l.x,y-l.y,z-l.z)<.03));
 }
 assert(floor.every(([m,a,b,c,d,y])=>a<b&&c<d&&y<=.022));
});
test('security feeds are four distinct panels and respond to surveillance state',()=>{
 const prior=globalThis.document;globalThis.document={createElement(type){
  assert.equal(type,'canvas');
  return {getContext:()=>new Proxy({},{get:()=>()=>{}})};
 }};
 try{
  const f=createJanusSecurityFeeds(T),on=f.materials.map(m=>m.color.getHex());
  assert.equal(new Set(f.materials.map(m=>m.name)).size,4);
  f.setOffline(true);assert(f.materials.every((m,i)=>m.color.getHex()<on[i]));
  f.setOffline(false);assert.deepEqual(f.materials.map(m=>m.color.getHex()),on);
  f.dispose();
 } finally{globalThis.document=prior;}
});
