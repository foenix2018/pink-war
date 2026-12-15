import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,DOORS,LIFT,HELIX_BUILDING,buildCollisions} from '../dist/m08-layout.js';
import {janusRoofBands} from '../dist/m08-joint-roofs.js';
import {makeJanusRainQuery} from '../dist/m08-render-cost.js';
import {JANUS_ENCLOSED,JANUS_RAIN_SLOPE,planJanusWeatherRoof,rainCabinCovers,renderJanusWeatherRoof,updateJanusRainStreaks} from '../dist/m08-weatherproof.js';
const O=buildCollisions({open:DOORS.map(d=>d.id)}),plan=planJanusWeatherRoof(AREAS,LIFT);
const q=makeJanusRainQuery(AREAS,8,[...plan,...rainCabinCovers(O,HELIX_BUILDING)]);

test('every intended indoor slot has glazing, a collision and no grid seam that admits rain',()=>{
 const full=AREAS.filter(a=>JANUS_ENCLOSED.includes(a.id));
 for(const a of full)for(const {open} of janusRoofBands(a)){
  if(!open)continue;
  const [z1,z2]=open,z=(z1+z2)/2,x=(a.x1+a.x2)/2;
  const pane=plan.find(p=>p.kind==='skylight'&&p.area===a.id&&p.z1===z1&&p.z2===z2);
  assert(pane,JSON.stringify([a.id,open]));
  assert(O.some(o=>o.kind==='toiture-vitree'&&o.surface==='glass'&&o.x===x&&o.z===z));
  for (const tx of [a.x1+.002,x,a.x2-.002])for (const tz of [z1-.001,z1,z,z2-.001,z2])
   assert(q.lookup(tx,tz)>=a.roof+.08-1e-8,JSON.stringify([a.id,tx,tz]));
 }
 const M=new Proxy({},{get:(_,p)=>p}),Q=[];
 const result=renderJanusWeatherRoof({plan,M,box(){},piece(){},quad:(...v)=>Q.push(v),low:true});
 assert(result.panes>15);assert.equal(result.spans,2);
 assert(Q.every(([m,o,u,v])=>m==='skyGlass'&&u[0]>0&&v[2]>0));
});
test('small buildings, the sas and lift stay dry without removing lower outdoor rain',()=>{
 for(const [x,z,height] of [[-36,78,3.2],[12,64,2.98],[55,10,24],[-5,20,5.94],[88,4,22.09]])
  assert(q.lookup(x,z)>=height-.0001,JSON.stringify([x,z,height,q.lookup(x,z)]));
 // The open drain strip in the gallery and the landing yard are still open.
 for(const [x,z] of [[-5.3,-44.15],[34,79],[88,-81],[39,99]])assert.equal(q.lookup(x,z),-Infinity);
 assert(q.intersectsCover(8,64,1.66),'puddle can overlap a booth even though its centre is out');
 assert(!q.intersectsCover(34,79,2));
 assert(q.lookup(-5-.03,20,-5+.02)>5.9,'wind-lean closes the centre seam');
 assert(q.lookup(-39.06,78,-39.06+JANUS_RAIN_SLOPE)>0,'line touching a small roof edge is caught');
});
test('generated streaks never breach a roof while low rain remains outside',()=>{
 const N=4096,R={N,roofAt:q,pos:new Float32Array(N*6),seeds:new Float32Array(N*3),cache:new Float64Array(N),x:Infinity,z:Infinity};
 let seed=2304;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
 for(let i=0;i<N;i++){const j=i*3;R.seeds[j]=rand()*40-20;R.seeds[j+1]=rand()*24;R.seeds[j+2]=rand()*40-20;}
 let outdoor=0,above=0;
 for(const [x,y,z] of [[-6.1,1.67,20],[0,2,18],[22,1.7,25],[-70,1.5,-68],[12.15,1.5,65],[88,1.65,4],[33,1.5,78],[28,22,17]]){
  updateJanusRainStreaks(R,{x,y,z},1/60);
  for(let j=0;j<R.visible*6;j+=6){
   const [a,b,c,a2,b2]=R.pos.subarray(j,j+5);
   const covered=q.lookup(a,c,a2);
   if(Number.isFinite(covered)){assert(b>=covered-.00004,JSON.stringify([a,b,c,a2,b2,covered]));above++;}
   else if(b<4)outdoor++;
  }
 }
 assert(outdoor>80&&above>500);
});
