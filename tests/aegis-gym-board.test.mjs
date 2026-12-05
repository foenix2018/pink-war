import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {drawGymActivity,buildGymBoard,GYM_BOARD} from '../dist/hideout-gym-equipment.js';
import {APARTMENT_GYM,APARTMENT_V3_WALLS,installApartmentV3} from '../dist/aegis-apartment-v3.js';
import {advanceFitness,createFitnessSession,extendFitnessLayout,normalizeFitness} from '../dist/hideout-fitness.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';

test('live board renders actual elapsed time and reps or timed goal, without claiming workouts',()=>{
 const labels=[],marks=[],ctx={save(){},restore(){},scale(){},fillText(s){labels.push(s);},fillRect(...r){marks.push(r);}};
 const canvas={width:640,height:320,getContext:()=>ctx},fitness=normalizeFitness({sessions:4,seconds:126,strength:4});
 drawGymActivity(canvas,'ghju',fitness);
 for(const t of ['GHJU','04','OBJECTIF  100','CUMUL  2 min 06 s','FORCE','AGILITÉ','RÉSISTANCE'])assert.ok(labels.includes(t),t);
 labels.length=0;
 const squat=createFitnessSession('squat');for(let i=0;i<100;i++)advanceFitness(squat,.08);
 drawGymActivity(canvas,'lylu',fitness,squat);
 for(const t of ['LYLU','SQUAT BARRE','00:08','RÉPÉTITIONS','2 / 10'])assert.ok(labels.includes(t),t);
 labels.length=0;
 const tread=createFitnessSession('treadmill');advanceFitness(tread,.08);
 drawGymActivity(canvas,'ghju',fitness,tread);
 for(const t of ['COURSE SUR TAPIS','OBJECTIF TEMPS','1 min 00 s'])assert.ok(labels.includes(t),t);
 assert.ok(!squat.claimed&&!tread.claimed&&fitness.sessions===4&&marks.length>50);
});

test('both wall-mounted variants leave the display visibly clear with a small mesh budget',()=>{
 const mats=new Map(['Métal brossé','Cuir et joints'].map(n=>[n,new T.MeshStandardMaterial()]));
 for(const apartment of [true,false]){
  const frame=new T.Group();buildGymBoard(T,frame,mats,{apartment});
  const screen=new T.Mesh(new T.PlaneGeometry(GYM_BOARD.screenW,GYM_BOARD.screenH),new T.MeshBasicMaterial());
  screen.position.set(0,GYM_BOARD.screenY,GYM_BOARD.screenZ);frame.add(screen);frame.updateMatrixWorld(true);
  for(const [x,y] of [[-.76,-.35],[-.76,.39],[.76,-.35],[.76,.39],[0,0]]){
   const ray=new T.Raycaster(new T.Vector3(x,y,1),new T.Vector3(0,0,-1));
   assert.equal(ray.intersectObject(frame,true)[0]?.object,screen);
  }
  assert.ok(frame.children.length<=6);
  assert.ok(frame.children.reduce((sum,m)=>sum+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0)<7000);
 }
});

test('V3 uses the north partition, not the doorway, and the five existing exercise approaches remain clear',()=>{
 const p=APARTMENT_GYM.monitor,wall=APARTMENT_V3_WALLS.find(w=>w.id.startsWith('mur-ouest')&&w.z===4.45);
 assert.ok(wall&&Math.abs(wall.x-p.x)+GYM_BOARD.width/2<wall.w/2);
 assert.ok(Math.abs((p.z-.0295*.87)-(wall.z+wall.d/2))<.006);
 for(const hero of ['ghju','lylu']){
  const l=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
  extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);extendFitnessLayout(l);installApartmentV3(l,{hero});
  const nav=createHideoutNavigation(l);
  assert.ok(nav.free(-8.65,6.85,0));
  assert.equal(l.fitnessEquipment.length,5);
  for(const a of l.fitnessEquipment)assert.ok(nav.free(a.x,a.z,0)&&nav.path(l.spawn,a)?.length,a.id);
 }
});
