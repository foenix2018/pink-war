import test from 'node:test';
import assert from 'node:assert/strict';
import {M02_DORMITORIES,M11_RESCUE_BUILDINGS,CIVIL_PORTAL,civilLocalToWorld,civilBuildingParts,civilBuildingColliders} from '../dist/rigid-civil-buildings.js';
import {extensionObstacles} from '../dist/m02-extension-layout.js';
import {buildCollisions,createTraversal,INTERACTIONS} from '../dist/m11-layout.js';
import {ArenaGame,segmentBox} from '../dist/game-logic.js';

import * as M12 from '../dist/m12-layout.js';
import * as M15 from '../dist/m15-layout.js';
import {REFUGE_CAMP} from '../dist/m12-refuge-shell-plan.js';
import {M15_SUPPLY_BUILDING} from '../dist/m15-trail-shelters.js';

function local(site,u,y,v){const [x,h,z]=civilLocalToWorld(site,u,y,v);return{x,y:h,z};}
function overlap(a,b){return Math.abs(a.x-b.x)<a.hx+b.hx-.014&&Math.abs(a.z-b.z)<a.hz+b.hz-.014&&a.y+a.height>b.y+.03&&b.y+b.height>a.y+.03;}
for(const [chapter,sites,cols,traversal] of [
 [2,M02_DORMITORIES,extensionObstacles({open:['grille']}),{height:()=>0,surfaces:()=>[{height:0}],maxMoveStep:.06}],
 [11,M11_RESCUE_BUILDINGS,buildCollisions(),createTraversal()],
 [12,REFUGE_CAMP,M12.buildCollisions(),M12.createTraversal()],
 [15,[M15_SUPPLY_BUILDING],M15.buildCollisions({open:['archive']}),M15.createTraversal()],
]){
 for(const site of sites)test('N'+chapter+' '+site.id+' is enclosed, with a solid roof and a usable doorway',()=>{
  const colliders=cols.filter(o=>o.civilBuilding===site.id);
  const old=cols.filter(o=>!o.civilBuilding&&!o.walkableSurface&&o.surface!=='water');
  assert.ok(colliders.length>=12);
  assert.ok(colliders.some(b=>b.kind==='roof'));
  for(const a of colliders)assert.ok(!old.some(b=>overlap(a,b)),a.id+' intersects previous solid');
  assert.ok(civilBuildingParts(site).parts.some(p=>p.id==='open-door-leaf'&&p.solid));
  const depth=site.d/2;
  const door=local(site,0,1.1,depth+1),inside=local(site,0,1.1,.08),wall=local(site,0,1.1,-depth-1);
  assert.equal(cols.some(b=>!b.walkableSurface&&segmentBox(door,inside,b)!==null),false);
  assert.equal(colliders.some(b=>segmentBox(wall,inside,b)!==null),!site.through);
  assert.ok(colliders.some(b=>segmentBox(local(site,0,CIVIL_PORTAL.height+.1,depth+1),local(site,0,CIVIL_PORTAL.height+.1,.08),b)!==null));
  const g=new ArenaGame(cols,()=>.5,traversal);g.reset();
  Object.assign(g.player,{x:door.x,z:door.z,elevation:traversal.height(door.x,door.z),grounded:true});
  for(let i=0;i<126;i++){
   const dx=inside.x-g.player.x,dz=inside.z-g.player.z,length=Math.hypot(dx,dz);
   if(length<.21)break;
   g.step(1/60,{x:dx/length,z:dz/length,moveYaw:0,yaw:0});
  }
  assert.ok(Math.hypot(g.player.x-inside.x,g.player.z-inside.z)<.32,'physically walk through the door');
 });
}
test('legacy outdoor tent footprints are gone and the main civil interaction is not moved',()=>{
 assert.ok(extensionObstacles().every(o=>o.kind!=='tent'));
 const objective=INTERACTIONS.find(i=>i.id==='civils');
 assert.deepEqual([objective.x,objective.y,objective.z],[-68,8,17]);
 assert.equal(civilBuildingColliders(M11_RESCUE_BUILDINGS).some(o=>segmentBox({x:-68,y:9.1,z:16.5},{x:-68,y:9.1,z:17.5},o)!==null),false);
});
