import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROBOT_WORKSHOP_LOCATION,createHideoutRobotWorkshop} from '../dist/hideout-robot-workshop.js';
import {createCompanionRoute,COMPANION_PASSAGE} from '../dist/refuge-companion-travel.js';
import {parsePWM} from '../dist/blender-models.js';
import {liftableCompanionMeshes} from '../dist/aegis-dock-display.js';
import {bodyOverlapsHeight,footprintContains} from '../dist/world-collision.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {installGymFurniture} from '../dist/aegis-gym-art.js';
import {installOutfitLockers} from '../dist/aegis-outfit-lockers.js';
import {extendFitnessLayout} from '../dist/hideout-fitness.js';
import {installApartmentV3,apartmentPoint} from '../dist/aegis-apartment-v3.js';
import {replaceDockFoyer} from '../dist/aegis-companion-docks.js';
import {createHideoutDoorState} from '../dist/hideout-doors.js';

const file=name=>readFileSync(new URL('../dist/assets/hideout/'+name,import.meta.url));
const layout=()=>JSON.parse(file('layout.json'));
const bench=apartmentPoint('atelier',ROBOT_WORKSHOP_LOCATION);
function setup(){
 const scene=new T.Scene(),notices=[],home=layout().showcase.companions;
 const actors=Object.fromEntries(home.map(d=>{
  const origin={x:d.x,y:d.y,z:d.z};let p=origin,away=false;
  return [d.id,{halfHeight:.153,position:()=>({...p}),dockPosition:()=>origin,place(next){away=true;p=next;},release(){away=false;p=origin;},away:()=>away}];
 }));
 const doors=createHideoutDoorState({doors:[{...COMPANION_PASSAGE,axis:'x',width:1.88,y:0,manual:true}]});
 const actuator=doors.states[0],player={x:8.9,z:8.7,elevation:0};
 const workshop=createHideoutRobotWorkshop(T,{scene,low:true,actors,door:{open:()=>doors.open('atelier'),clear:()=>actuator.open>=COMPANION_PASSAGE.minOpen},location:bench,onStatus:e=>notices.push(e)});
 let doorBlocked=false;
 const step=(seconds)=>{for(let i=0;i<Math.round(seconds*60);i++){workshop.update(1/60);if(!doorBlocked)doors.update(1/60,player);}};
 return {workshop,scene,notices,step,actors,actuator,blockDoor:x=>{doorBlocked=x;}};
}
test('the bench has no second set of companion models, and the original meshes are extracted intact',()=>{
 const {workshop,scene}=setup(),g=workshop.root;
 assert.equal(g.parent,scene);assert.equal(workshop.hardware().extraCompanionModels,0);
 assert.equal(g.children.filter(o=>/trajectoire|sphère flottante/.test(o.name)).length,0);
 const catalogue=JSON.parse(file('showcase-materials.json')).catalogue.companions;
 const raw=gunzipSync(file('showcase.pwm.gz')),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength)),counts={};
 for(const {geometry} of model.primitives){
  const before=geometry.index.count;
  const meshes=liftableCompanionMeshes(T,geometry,catalogue);
  assert.equal(geometry.index.count+meshes.reduce((n,x)=>n+x.geometry.index.count,0),before);
  for(const x of meshes){counts[x.id]=(counts[x.id]??0)+x.geometry.index.count/3;x.geometry.dispose();}
  geometry.dispose();
 }
 for(const slot of catalogue)assert.equal(counts[slot.id],slot.triangles);
 workshop.dispose();assert.equal(g.parent,null);assert.equal(workshop.request('gab-1'),false);
});
test('both routes fit the actual apartment and land at the service socket without touching the bench',()=>{
 const l=layout();replaceDockFoyer([],l);extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);installGymFurniture(l);installOutfitLockers(l);extendFitnessLayout(l);installApartmentV3(l);
 for(const home of l.showcase.companions){
  const r=createCompanionRoute(home,bench);
  assert.deepEqual(r.sample(0),{x:home.x,y:home.y,z:home.z});
  assert.deepEqual(r.sample(1),r.seat);
  assert.ok(Math.abs(r.seat.y-.153-(bench.y+.142))<1e-8);
  for(let i=0;i<=600;i++){
   const p=r.sample(i/600),body={x:p.x,z:p.z,elevation:p.y-.155,bodyHeight:.315};
   const hit=l.colliders.find(b=>!b.noCollision&&bodyOverlapsHeight(body,b)&&footprintContains(b,p.x,p.z,.18));
   assert.ok(!hit,JSON.stringify({id:home.id,p,collider:hit}));
  }
 }
});
test('the same GAB-1 crosses an opened door, lands, returns and releases the station for CAR-14',()=>{
 const {workshop,actors,notices,step,actuator,blockDoor}=setup();
 assert.equal(workshop.status('unknown'),null);assert.equal(workshop.request('invalid'),false);
 const g=actors.gaby.position(),c=actors.cara.position();
 assert.equal(workshop.request('gab-1'),true);
 assert.equal(workshop.request('car-14'),false);
 assert.deepEqual(actors.gaby.position(),g);
 blockDoor(true);step(6);
 assert.equal(actuator.open,0);assert.equal(workshop.status('gab-1').phase,'arriving');
 assert.ok(actors.gaby.position().x<COMPANION_PASSAGE.x-.25);
 blockDoor(false);step(6);assert.equal(workshop.status('gab-1').phase,'docked');
 assert.ok(Math.abs(actors.gaby.position().x-8.99)<1e-8);
 assert.deepEqual(actors.cara.position(),c);
 assert.ok(actors.gaby.away());assert.equal(workshop.recall('gab-1'),true);
 step(7);assert.deepEqual(actors.gaby.position(),g);assert.ok(!actors.gaby.away());
 assert.equal(workshop.request('car-14'),true);
 step(5);assert.equal(workshop.status('car-14').phase,'docked');
 assert.deepEqual(notices.map(e=>e.id+':'+e.phase),['gab-1:arriving','gab-1:docked','gab-1:returning','gab-1:standby','car-14:arriving','car-14:docked']);
 workshop.dispose();assert.deepEqual(actors.cara.position(),c);
});
test('recalling an approaching companion reverses smoothly, with no second actor',()=>{
 const {workshop,actors,notices,step}=setup();
 workshop.request('car-14');step(.75);
 const before=actors.cara.position();assert.ok(workshop.recall('car-14'));
 assert.deepEqual(actors.cara.position(),before);
 step(1/60);
 const after=actors.cara.position(),d=Math.hypot(after.x-before.x,after.y-before.y,after.z-before.z);
 assert.ok(d>0&&d<.10);
 step(.8);assert.equal(workshop.status('car-14').phase,'standby');
 assert.deepEqual(notices.map(e=>e.phase),['arriving','returning','standby']);
 workshop.dispose();
});
test('when no original actor is loaded, the console does not create one to replace it',()=>{
 const scene=new T.Scene(),a=createHideoutRobotWorkshop(T,{scene,low:true});
 assert.equal(a.request('gab-1'),false);assert.equal(a.hardware().extraCompanionModels,0);
 assert.ok(a.status().every(s=>!s.available&&s.phase==='standby'));a.dispose();
});
test('the two sounds start on the tabletop keys',async()=>{
 const {resolveControl}=await import('../dist/world-controls-audio.js'),{workshop}=setup();
 const l=workshop.controlPoint('gab-1'),r=workshop.controlPoint('car-14');
 assert.equal(workshop.root.userData.robotWorkshopTerminal,true);assert.equal(workshop.hardware().operatorKeys,2);
 assert.ok(workshop.hardware().draws<17);assert.ok(r.x-l.x>.36&&r.x-l.x<.42);
 for(const p of [l,r]){
  assert.ok(Math.abs(p.z-(bench.z+.702))<1e-8);assert.ok(p.y>1.07&&p.y<1.12);
  assert.deepEqual(resolveControl({...p,id:'robots',kind:'switch'}),{category:'power',x:p.x,y:p.y,z:p.z});
 }
 workshop.dispose();
});
