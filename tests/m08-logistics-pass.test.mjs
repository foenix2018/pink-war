import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,DOORS,FLOORS,buildCollisions,createTraversal} from '../dist/m08-layout.js';
import {partitionJanusDeck,overlapsJanus} from '../dist/m08-junctions.js';
import {LOGISTICS_AWNING,M08_LOGISTICS_IDS,planJanusLogistics,janusLogisticsRain,logisticsLights,renderJanusLogistics} from '../dist/m08-logistics-pass.js';
import {moveInArena} from '../dist/game-logic.js';
import {segmentBox} from '../dist/world-collision.js';

const obs=buildCollisions({open:DOORS.map(d=>d.id)});
const partition=partitionJanusDeck(AREAS,DOORS);
const byName=Object.fromEntries(M08_LOGISTICS_IDS.map(id=>[id,planJanusLogistics(AREAS.find(a=>a.id===id),partition.rooms[id],obs)]));
const contains=(r,x,z)=>x>r.x1&&x<r.x2&&z>r.z1&&z<r.z2;

test('new dedicated floors partition entrance, workshops and quay without touching the old spine',()=>{
 for(const a of Object.values(byName).flat()){
  assert(a.x2>a.x1&&a.z2>a.z1,a.type);
  assert(!partition.spine.some(r=>overlapsJanus(a,r)),a.type);
 }
 const all=Object.values(byName).flat();
 for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)assert(!overlapsJanus(all[i],all[j]),JSON.stringify([all[i],all[j]]));
 assert(byName.entree.some(r=>r.type==='runwayPatch')&&byName.quai.some(r=>r.type==='quayConcretePass'));
 assert(byName.quai.some(r=>r.type==='entryConcrete'&&contains(r,12.25,63.61)));
 assert(byName.quai.some(r=>r.type==='loadingConcrete'&&contains(r,39.82,83.23)));
 assert.equal(new Set(byName.ateliers.map(r=>r.type)).size,4);
});
test('all twelve Blender arms stand on dedicated steel pads; assembly beds and ramp grade are preserved',()=>{
 for(const o of obs.filter(o=>o.kind==='robot-arm'))assert(byName.ateliers.some(r=>r.type==='armSteel'&&contains(r,o.x,o.z)),JSON.stringify(o));
 for(const o of obs.filter(o=>o.kind==='assembly'))assert(byName.ateliers.some(r=>r.type==='machineBed'&&contains(r,o.x+.19,o.z+.09)),JSON.stringify(o));
 const t=createTraversal(),r=FLOORS.find(f=>f.id==='rampe-passerelle');
 assert.equal(t.height(-21,r.start),5);assert.equal(t.height(-21,r.z2),0);
 assert.equal(t.height(-50,39),5);
});
test('canopy stops rain and airborne bodies but keeps passage clear both ways, at three offsets',()=>{
 const p=LOGISTICS_AWNING,cover=obs.find(o=>o.kind==='auvent-cour-quai');
 assert(cover);
 assert.equal(janusLogisticsRain(p.x,p.z),p.roof);
 assert.equal(janusLogisticsRain(p.x+p.hx+.02,p.z),-Infinity);
 assert(segmentBox({x:p.x,y:8,z:p.z},{x:p.x,y:4,z:p.z},cover)!==null);
 for(const z of [80.8,83,85.2])for(const sign of [-1,1]){
  const agent={x:p.x-sign*5,z,grounded:true,elevation:0};
  for(let i=0;i<100;i++)moveInArena(agent,sign*.10,0,.54,obs);
  assert(Math.abs(agent.x-(p.x+sign*5))<.03,JSON.stringify(agent));
 }
});
test('lights have practical fixture support and surface hardware does not form trip obstacles',()=>{
 const M=new Proxy({},{get:(_,p)=>p}),pieces=[],floor=[];
 const s=renderJanusLogistics({obstacles:obs,M,box:()=>{},piece:(...v)=>pieces.push(v),floorRect:(...v)=>floor.push(v)});
 assert.deepEqual(s,{arms:12,canopies:1,dockBumpers:14,fixtures:9,dockWallModules:14});
 assert(floor.every(([m,a,b,c,d,y])=>a<b&&c<d&&y<=.022));
 assert(logisticsLights().every(s=>s.aim[1]<s.y&&s.range<=17));
 assert(logisticsLights().every(l=>l.x===12||pieces.some(([m,x,y,z])=>(m==='warmOpal'||m==='coolOpal')&&Math.hypot(l.x-x,l.y-y,l.z-z)<.15)));
});

test('the backing wall sits behind all seven receiving wells, not on the truck-approach lane',()=>{
 const b=obs.find(v=>v.id==='janus-paroi-quai');
 assert(b&&b.z-b.hz>97.1&&b.z+b.hz<97.45);
 for(const x of [4.29,12.86,21.43,30,38.57,47.14,55.71]){
  assert(segmentBox({x,z:88,y:2},{x,z:94.42,y:2},b)===null);
  assert(segmentBox({x,z:96.98,y:2},{x,z:98.1,y:2},b)!==null);
 }
 const workshopRoof=AREAS.find(a=>a.id==='ateliers');
 for(const l of logisticsLights().filter(l=>l.x<-20))assert((l.z-workshopRoof.z1)%12<10);
});
