import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {M07_CLINIC_DOOR as D,m07ClinicDoorPresence,m07ClinicDoorState,buildM07ClinicDoor,buildM07ClinicFloor} from '../dist/m07-clinic-finish.js';
import {ArenaGame,moveInArena,segmentBox} from '../dist/game-logic.js';
import {createM07Mission} from '../dist/m07-mission.js';
import {buildCollisions,createTraversal,INTERACTIONS} from '../dist/m07-layout.js';

test('closed transfer door blocks movement and a ray; both leaves slide clear of the actual opening',()=>{
 const door=m07ClinicDoorState(3.8);
 const blocked=()=>door.boxes.some(b=>segmentBox({x:75,y:5.2,z:-5.5},{x:75,y:5.2,z:-9},b)!==null);
 const walk=(start,target)=>{
  const p={x:75,z:start,elevation:3.8,grounded:true};moveInArena(p,0,target-start,.55,door.boxes);return p.z;
 };
 assert.equal(blocked(),true);assert.ok(walk(-6.8,-9)>D.z);
 assert.ok(walk(-8.6,-7)<D.z);assert.equal(m07ClinicDoorPresence({x:73,z:-3.9}),false);
 for(let i=0;i<60;i++)door.update(1/60,{x:75,z:-6});
 assert.equal(door.slide,1);assert.equal(blocked(),false);assert.equal(walk(-6.8,-9),-9);assert.equal(walk(-8.6,-6.7),-6.7);
 for(let i=0;i<180;i++)door.update(1/60,{x:75,z:D.z});
 assert.equal(door.slide,1,'anti-pincement');
 for(let i=0;i<170;i++)door.update(1/60,{x:70,z:-1},[{x:75,z:D.z,hp:3}]);
 assert.equal(door.slide,1,'keep open for occupants at the threshold');
 for(let i=0;i<180;i++)door.update(1/60,{x:70,z:-1});
 assert.equal(door.slide,0);assert.equal(blocked(),true);
});
test('campaign checkpoint keeps live collision references and the dossier stays inside the new door',()=>{
 const door=m07ClinicDoorState(3.8),game=new ArenaGame(buildCollisions(),()=>.44,createTraversal(),'ghju');
 let live;
 const mission=createM07Mission({game,extraObstacles:door.boxes,hooks:{setObstacles:x=>{live=x;}}});
 assert.equal(typeof mission.start,'function');
 mission.start();
 assert.ok(live.includes(door.boxes[0])&&game.obstacles.includes(door.boxes[1]));
 assert.ok(INTERACTIONS.find(i=>i.id==='doc-dossier').z<D.z-.75);
 const before=door.boxes[0].x;door.update(.6,{x:75,z:-6});assert.ok(live.at(-2).x<before);
});
test('visible leaves track the collision, and the walk surface stays flush',()=>{
 const r=new T.Group(),door=buildM07ClinicDoor(T,r,3.8,{low:true});
 const mesh=door.root.children.find(x=>x.isGroup);
 const a=mesh.position.x;door.update(.15,{x:75,z:-6});
 assert.equal(mesh.position.x,door.boxes[0].x);assert.ok(mesh.position.x<a);
 const floor=buildM07ClinicFloor(T,r,3.8,{low:true});
 assert.ok(floor.draws<=7&&floor.triangles<800);
 const g=r.children.find(x=>x.name.startsWith('VEILLE · résine'));r.updateMatrixWorld(true);
 const b=new T.Box3().setFromObject(g);
 assert.ok(b.max.y<3.86&&b.min.y>=3.8);
});

test('the playable floor has the same datum as the resin, and the ramp meets the court',()=>{
 const t=createTraversal();
 for(const x of [72.18,73,75,77,77.82])for(const z of [-13.55,-12,-11,-10,-9,-8,-7.4])
  assert.ok(Math.abs(t.height(x,z)-3.8)<1e-8);
 let prev=t.height(75,-7.24);
 for(let z=-7.19;z<=-3.39;z+=.05){
  const next=t.height(75,z);assert.ok(next<=prev+1e-5&&prev-next<.013);prev=next;
 }
 assert.equal(t.height(75,-3.4),3.2);
});
