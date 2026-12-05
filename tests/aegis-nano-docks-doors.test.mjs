import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {parsePWM} from '../dist/blender-models.js';
import {createCompanionDockArt,replaceDockFoyer} from '../dist/aegis-companion-docks.js';
import {doorPanelFrame,doorPanelTarget,removeOldDoorControls} from '../dist/aegis-door-controls.js';
import {createHideoutDoorState} from '../dist/hideout-doors.js';
import {APARTMENT_WINGS,normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {extendRefugeLayout,APARTMENT_DOOR} from '../dist/aegis-refuge-layout.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
import {installGymFurniture} from '../dist/aegis-gym-art.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
const get=f=>readFileSync(new URL('../dist/assets/hideout/'+f,import.meta.url));
const layout=()=>JSON.parse(get('layout.json'));

test('six luminous field rings surround the authentic spheres, with separate closed-feed reservoirs',()=>{
 const a=createCompanionDockArt(T,new Map(),{low:true}),s=a.snapshot(),p={x:0,z:8.9,elevation:0};
 assert.equal(s.fieldRings,6);assert.equal(s.reservoirs,2);assert.equal(s.nanoFeedLines,4);
 for(const d of layout().showcase.companions){
  const vortex=a.root.getObjectByName('AEGIS / vortex '+d.id);
  const rings=vortex.children.filter(o=>o.name.startsWith('AEGIS / onde montante '+d.id));
  assert.equal(rings.length,3);assert.equal(vortex.position.x,d.x);assert.equal(vortex.position.z,d.z);
  assert.ok(vortex.position.y<.4&&d.y>1.3);
  a.update(1.0,p,'charge-'+d.id);
  assert.deepEqual(a.snapshot().effects.filter(f=>f.active).map(f=>f.id),[d.id]);
  assert.ok(a.snapshot().effects.every(f=>f.visible&&f.rings===3));
 }
 a.update(2.0,{...p,elevation:-4},null);assert.ok(a.snapshot().effects.every(f=>!f.visible));
 a.update(3.0,p,null);assert.ok(a.snapshot().effects.every(f=>f.visible&&!f.active));a.dispose();
});

test('both faces extend from solid jambs, the interaction is directional and excludes remote sas',()=>{
 const l=layout();replaceDockFoyer([],l);replaceHideoutBathroom([],l);extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);installGymFurniture(l);
 const nav=createHideoutNavigation(l),expected=new Set([...APARTMENT_WINGS.map(d=>d.id),'dortoir','bain',APARTMENT_DOOR.id]);
 for(const d of l.doors){
  for(const s of [-1,1]){
   const f=doorPanelFrame(d,s);
   if(!expected.has(d.id)){assert.equal(f,null);continue;}
   const axis=d.axis==='x',along=axis?'z':'x';
   assert.equal(Math.sign(f[d.axis]-d[d.axis]),s);
   assert.ok(f[along]-d[along]-d.width/2>.3);
   // Pick a clear spot within the range of the panel on its own side, not
   // through the opening. A positive hit must face the real physical housing.
   let p,yaw;
   for(let offset=.64;offset<1.53&&!p;offset+=.05)for(let u=-1.05;u<1.05;u+=.05){
    if(Math.hypot(offset-.09,u)>=1.46)continue;
    const q={x:f.x+f.rx*offset+f.rz*u,z:f.z+f.rz*offset+f.rx*u,elevation:f.y};
    if(nav.free(q.x,q.z,q.elevation)){p=q;yaw=Math.atan2(q.x-f.x,q.z-f.z);break;}
   }
   assert.ok(p,d.id+' face '+s+' has a clear approach');
   assert.equal(doorPanelTarget(l.doors,p,yaw)?.door,d.id);
   assert.equal(doorPanelTarget([d],p,yaw+Math.PI),null);
   assert.equal(doorPanelTarget([d],{...p,elevation:p.elevation-2},yaw),null);
  }
 }
 assert.equal(l.doors.filter(d=>doorPanelFrame(d,1)).length,7);
});

test('pressing the selected panel actuates the original collision leaves and does not unlock other doors',()=>{
 const state=createHideoutDoorState({doors:APARTMENT_WINGS});
 const d=state.states.find(d=>d.id==='gym'),f=doorPanelFrame(d,-1),p={x:f.x-.95,z:f.z,elevation:0};
 const hit=doorPanelTarget(state.states,p,-Math.PI/2);
 assert.equal(hit.door,d.id);state.open(hit.door);
 for(let i=0;i<34;i++)state.update(.016,p);
 assert.equal(d.open,1);
 assert.ok(d.leaves.every(b=>Math.abs(b.z-d.z)-b.hz>d.width/2));
 assert.ok(state.states.filter(g=>g!==d).every(g=>g.open===0&&g.hold===0));
 for(let i=0;i<290;i++)state.update(.016,p);
 assert.equal(d.open,0);assert.ok(d.leaves.every(b=>Math.abs(b.z-d.z)-b.hz<.01));
});

test('only obsolete Blender reader casing and diode are replaced; second pass removes nothing',()=>{
 const raw=gunzipSync(get('planque.pwm.gz')),l=layout();
 const primitives=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength)).primitives;
 const n=removeOldDoorControls(primitives,l.doors);
 assert.ok(n>=100&&n<=2500,n+' legacy reader triangles');
 assert.equal(removeOldDoorControls(primitives,l.doors),0);
 primitives.forEach(p=>p.geometry.dispose());
});

test('only the empty dock powers down while its companion is visiting the workshop',()=>{
 const dock=createCompanionDockArt(T,new Map(),{low:true}),p={x:0,z:8.9,elevation:0};
 dock.update(1,p,'charge-gaby',['gaby']);
 let [gaby,cara]=dock.snapshot().effects;
 assert.equal(gaby.points,0);assert.equal(gaby.visible,false);assert.equal(gaby.active,false);
 assert.equal(cara.visible,true);
 dock.update(1.1,p,null,[]);
 [gaby,cara]=dock.snapshot().effects;
 assert.ok(gaby.visible&&cara.visible);dock.dispose();
});
