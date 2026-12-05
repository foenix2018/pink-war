import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROBOT_WORKSHOP_LOCATION,createHideoutRobotWorkshop} from '../dist/hideout-robot-workshop.js';

function setup(low=true){
 const scene=new T.Scene(),notices=[];
 const workshop=createHideoutRobotWorkshop(T,{scene,low,onStatus:e=>notices.push(e)});
 const step=(seconds)=>{for(let i=0;i<Math.round(seconds*60);i++)workshop.update(1/60);};
 return {workshop,scene,notices,step};
}
test('tabletop station places the authentic four/six-petal phase shells without adding an aisle obstacle',()=>{
 const {workshop,scene}=setup();
 assert.equal(workshop.root.parent,scene);
 assert.deepEqual(workshop.root.position.toArray(),[ROBOT_WORKSHOP_LOCATION.x,ROBOT_WORKSHOP_LOCATION.y,ROBOT_WORKSHOP_LOCATION.z]);
 for(const [id,count] of [['GAB-1',4],['CAR-14',6]]){
  const node=workshop.root.getObjectByName(id+' / trajectoire');
  let bones=0;node.traverse(o=>{if(o.isBone)bones++;});
  assert.equal(bones,count);
 }
 scene.updateMatrixWorld(true);
 const bounds=new T.Box3().setFromObject(workshop.root);
 assert.ok(bounds.min.x>=4.60&&bounds.max.x<=10.10);
 assert.ok(bounds.min.z>=-1.855&&bounds.max.z<=-.38);
 assert.ok(bounds.min.y>=.949&&bounds.max.y<1.90);
 workshop.dispose();
 assert.equal(workshop.root.parent,null);
 assert.equal(workshop.request('gab-1'),false);
 workshop.dispose();
});
test('only one companion may use the socket, and either can return to standby',()=>{
 const {workshop,notices,step}=setup();
 assert.deepEqual(workshop.status().map(u=>u.phase),['standby','standby']);
 assert.equal(workshop.request('invalid'),false);
 assert.equal(workshop.status('invalid'),null);
 assert.equal(workshop.request('gab-1'),true);
 assert.equal(workshop.request('car-14'),false);
 step(1.55);
 assert.equal(workshop.status('gab-1').phase,'docked');
 assert.equal(workshop.recall('gab-1'),true);
 assert.equal(workshop.request('car-14'),false);
 step(1.4);
 assert.equal(workshop.request('car-14'),true);
 step(1.55);
 const active=workshop.root.getObjectByName('CAR-14 / trajectoire');
 assert.ok(Math.abs(active.position.x-.06)<1e-8&&Math.abs(active.position.z-.225)<1e-8);
 assert.deepEqual(notices.map(e=>e.id+':'+e.phase),['gab-1:arriving','gab-1:docked','gab-1:returning','gab-1:standby','car-14:arriving','car-14:docked']);
 workshop.dispose();
});
test('recalling an approaching robot smoothly reverses instead of teleporting or mutating reported status',()=>{
 const {workshop,notices,step}=setup();
 workshop.request('car-14');step(.75);
 const robot=workshop.root.getObjectByName('CAR-14 / trajectoire'),at=robot.position.clone();
 assert.equal(workshop.recall('car-14'),true);
 assert.equal(robot.position.distanceTo(at),0);
 step(1/60);
 assert.ok(robot.position.distanceTo(at)>0&&robot.position.distanceTo(at)<.03);
 step(.8);
 assert.equal(workshop.status('car-14').phase,'standby');
 assert.deepEqual(notices.map(e=>e.phase),['arriving','returning','standby']);
 const data=workshop.status('car-14');
 data.phase='docked';assert.equal(workshop.status('car-14').phase,'standby');
 workshop.dispose();
});
test('mobile boot keeps the bench and dispatch states without starting either animated rig',()=>{
 const scene=new T.Scene(), workshop=createHideoutRobotWorkshop(T,{scene,low:true,deferRigs:true});
 const root=workshop.root;
 const gab=root.getObjectByName('GAB-1 / trajectoire'),car=root.getObjectByName('CAR-14 / trajectoire');
 workshop.update(1/60,{player:{x:0,z:8.9,elevation:0}});
 assert.equal(gab.children.length+car.children.length,0);
 assert.equal(root.visible,true);
 assert.deepEqual(workshop.status().map(u=>u.phase),['standby','standby']);
 assert.equal(workshop.request('gab-1'),true);
 assert.equal(gab.children.length,1);
 for(let i=0;i<100;i++)workshop.update(1/60,{player:{x:0,z:8.9,elevation:0}});
 assert.equal(workshop.status('gab-1').phase,'docked');
 assert.equal(gab.visible,true);
 assert.equal(car.children.length,0);
 workshop.update(1/60,{player:{x:8,z:0,elevation:-4.6}});
 assert.equal(car.children.length,0,'same coordinates on another floor do not start a rig');
 workshop.update(1/60,{player:{x:8,z:0,elevation:0}});
 assert.equal(car.children.length,1);
 assert.equal(car.visible,true);
 workshop.update(1/60,{player:{x:0,z:8.9,elevation:0}});
 assert.equal(car.visible,false);
 const rig=car.children[0];
 workshop.update(1/60,{wideView:true});
 assert.equal(car.visible,true);
 assert.equal(car.children[0],rig,'moving the camera does not rebuild the same rig');
 workshop.dispose();
});

test('the two sound emitters sit on the tabletop keys, not at the operator',async()=>{
 const {resolveControl}=await import('../dist/world-controls-audio.js');
 const world=new T.Group();world.position.set(1,0,8.2);
 const console=createHideoutRobotWorkshop(T,{scene:world,low:true,deferRigs:true});
 const left=console.controlPoint('gab-1'),right=console.controlPoint('car-14');
 assert.equal(console.root.userData.robotWorkshopTerminal,true);
 assert.equal(console.hardware().operatorKeys,2);
 assert.ok(console.hardware().draws<17);
 assert.ok(right.x-left.x>.36&&right.x-left.x<.42);
 for(const p of [left,right]){
  assert.ok(Math.abs(p.z-(ROBOT_WORKSHOP_LOCATION.z+8.2+.702))<1e-8);
  assert.ok(p.y>1.07&&p.y<1.12);
  assert.deepEqual(resolveControl({...p,id:'robots',kind:'switch'}),{category:'power',x:p.x,y:p.y,z:p.z});
 }
 console.dispose();
});
