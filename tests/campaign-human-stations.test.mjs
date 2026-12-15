import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {CAMPAIGN_ORDRE_STATIONS as roster} from '../dist/campaign-human-stations.js';
import {normalizeGuardStation,guardPlacementOpen,guardStageReached} from '../dist/campaign-human-guards.js';
import {sectorTraversal,sectorObstacles} from '../dist/m03-reconstruction-sector.js';
import * as n3 from '../dist/m03-reconstruction-layout.js';
import {findJanusShelter} from '../dist/m08-defender-posts.js';
import {shotIntersection} from '../dist/world-collision.js';
import * as n19 from '../dist/m19bis-layout.js';
const meta={bundles:Object.assign({},...['ouverture','logistique','relais','terminus'].map(s=>JSON.parse(fs.readFileSync(new URL('../dist/assets/m03-reconstruction/'+s+'.json',import.meta.url))).bundles))};
const layouts={3:n3.reconstructionOpening,19:{STAGES:['archive','factory']}};
const models={3:{traversal:sectorTraversal(),obstacles:sectorObstacles(meta)},19:{traversal:n19.createTraversal(),obstacles:n19.COLLISIONS}};
for(const n of [4,5,6,7,9,10,11,12,13,14,15,16,17,18,20]){
 const file=n===5?'ligne9-layout':n===18?'m18bis-campaign-layout':'m'+String(n).padStart(2,'0')+'-layout';
 const mod=await import('../dist/'+file+'.js');
 layouts[n]=mod;
 models[n]={traversal:mod.createTraversal(),obstacles:n===20?mod.buildCollisions(null):mod.buildCollisions({open:(mod.DOORS??[]).map(d=>d.id),drained:[]})};
}
test('distinct optional stations cover all intended campaign maps without duplication',()=>{
 const ids=Object.values(roster).flatMap(posts=>posts.map(p=>p.id));
 assert.equal(new Set(ids).size,ids.length);
 assert.deepEqual(Object.keys(roster).map(Number),[3,4,5,6,7,9,10,11,12,13,14,15,16,17,18,19,20]);
 assert.deepEqual([...new Set(Object.values(roster).map(a=>a.length))].sort(),[1,3,4,5,6]);
});
for(const [level,stations] of Object.entries(roster))test('N'+level+' · staged guards have walkable spots and patrols',()=>{
 const game=models[level],stages=(layouts[level]?.STAGES??[]).map(s=>s.id??s);
 for(const [i,s] of stations.entries()){
  const p=normalizeGuardStation(s,+level,i,game);
  if(stages.length){
   assert(stages.includes(p.stage),p.id+' unknown stage '+p.stage);
   assert(guardStageReached(p,p.stage,stages));
   if(stages.indexOf(p.stage)>0)assert(!guardStageReached(p,stages[stages.indexOf(p.stage)-1],stages));
  }
  assert(guardPlacementOpen(game,p),p.id+' blocked start at '+p.x+','+p.z+' height '+p.y);
  let a=p;
  for(const b of p.route){
   for(let j=0;j<=16;j++){
    const x=a.x+(b.x-a.x)*j/16,z=a.z+(b.z-a.z)*j/16;
    assert(p.fallWalkable(x,z,.29),p.id+' blocked route at '+x+','+z);
   }
   a=b;
  }
 }
});
test('floor and blockers prevent fictional guards from walking through a wall or onto the lower floor',()=>{
 const game={obstacles:[{x:0,z:0,y:0,hx:.4,hz:.4,height:3}],traversal:{surfaces:x=>[{height:x< -1?0:4}],height:x=>x< -1?0:4}};
 assert.equal(guardPlacementOpen(game,{x:2,z:0,y:0}),false);
 assert.equal(guardPlacementOpen(game,{x:2,z:0,y:4}),true);
 assert.equal(guardPlacementOpen({...game,traversal:{height:()=>0}},{x:0,z:0,y:0}),false);
});

test('the three N3 placements can actually break line of sight behind existing opaque geometry',()=>{
 const witnesses=[[10.71969221,-30.30739168],[-20.68958176,-72.63867358],[-26.71980646,-93.83298391]];
 const game=models[3];
 for(const [i,s] of roster[3].slice(0,3).entries()){
  const p=normalizeGuardStation(s,3,i,game),[x,z]=witnesses[i],floor=game.traversal.height(x,z);
  const player={x,y:floor+1.26,z,elevation:floor};
  assert(!game.obstacles.some(o=>shotIntersection(player,{x:p.x,y:p.y+1.49,z:p.z},o)!==null));
  const plan={post:p,bounds:p.bounds};
  assert(findJanusShelter(p,plan,[],{obstacles:game.obstacles,player},player,{walkable:v=>p.fallWalkable(v.x,v.z),area:plan}),p.id);
 }
});
