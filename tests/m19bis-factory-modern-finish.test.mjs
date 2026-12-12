import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {FACTORY_Z,FACTORY_ROUTE,FACTORY_Y} from '../dist/m19bis-factory-plan.js';
import {buildFactoryWelderKit,attachFactoryWelder,detailInspectionTrolleys,inspectionTrolleySites,WELDER_TIP} from '../dist/m19bis-factory-modern-finish.js';

test('Blender welder stays in three rotating parts and retains the existing sparking tip',()=>{
 const kit=buildFactoryWelderKit(T),m=new T.MeshBasicMaterial();
 const parts={base:new T.Group(),arm:new T.Group(),fore:new T.Group()};
 attachFactoryWelder(T,kit,parts,{copper:m,serviceSteel:m,safetyPaint:m,dark:m});
 assert.ok(Object.values(parts).every(p=>p.children.length>=3));
 const count=Object.values(kit).flat().reduce((n,[,g])=>n+g.index.count/3,0);
 assert.ok(count<2000&&count>1500);
 assert.deepEqual(WELDER_TIP,[0,2.18,.22]);
 const head=kit.fore.find(([key])=>key==='copper')[1];
 head.computeBoundingBox();
 assert.ok(Math.abs(head.boundingBox.max.y-WELDER_TIP[1])<.01);
});

test('inspection trolleys attach to two real rails and do not enter the player aisle',()=>{
 for(const low of [false,true]){
  const sites=inspectionTrolleySites(FACTORY_Z,low),placed=[];
  assert.equal(sites.length,low?7:12);
  for(const s of sites)assert.ok(s.rails[0]<s.z&&s.rails[1]>s.z&&FACTORY_ROUTE.every(([,z])=>z-s.z>7.5));
  detailInspectionTrolleys(sites,FACTORY_Y,{box(key,p){placed.push(p);},rod(key,a,b){placed.push(a,b);}});
  assert.ok(placed.length>sites.length*10);
  assert.ok(placed.every(p=>p[1]>FACTORY_Y+9.9));
 }
});
