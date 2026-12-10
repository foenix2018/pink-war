import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {SOUTH_PORTAL,REFUGE_GALLERY,REFUGE_CAMP,ENTRY_CONTROL_ROOM,REFUGE_SPURS,m12ShellPoint,refugeShellColliders} from '../dist/m12-refuge-shell-plan.js';
import {buildRefugeShell,refugeSpur} from '../dist/m12-refuge-shell.js';
import {civilBuildingParts} from '../dist/rigid-civil-buildings.js';
import {floorAt,ROUTE} from '../dist/m12-layout.js';
import {footprintContains,bodyOverlapsHeight} from '../dist/world-collision.js';

test('faceted portal and embarkation gallery remain aligned with a wide, actually open walkway',()=>{
 for(const a of [SOUTH_PORTAL,...REFUGE_GALLERY]){
  assert.ok(a.outside[0][0]<a.inside[0][0]);
  assert.ok(a.inside[3][1]>4.55);
  assert.equal(floorAt(a.x,a.z),a.y);
  assert.ok(a.inside.at(-1)[0]>3.45);
 }
 const colliders=refugeShellColliders();
 for(const [i,b] of ROUTE.slice(1).entries())for(let j=0;j<=16;j++){
  const [x,y,z]=ROUTE[i].map((v,k)=>v+(b[k]-v)*j/16);
  assert.ok(!colliders.some(o=>footprintContains(o,x,z,.30)&&bodyOverlapsHeight({x,z,elevation:y,bodyHeight:1.75},o)));
 }
 assert.equal(colliders.filter(o=>o.civilBuilding&&o.kind==='roof').length,REFUGE_CAMP.length+1);
 assert.notDeepEqual(m12ShellPoint(REFUGE_GALLERY[0],3,0),[REFUGE_GALLERY[0].x+3,4,REFUGE_GALLERY[0].z]);
});
test('baked architecture contains complete arch geometry and three different civilian shelters',()=>{
 const mats={steel:new T.MeshStandardMaterial(),concrete:new T.MeshStandardMaterial()},noop=()=>{};
 const group=new T.Group();
 const s=buildRefugeShell(T,group,{box:noop,beam:noop,mesh:noop,light:noop,fixed:noop,mats},{compact:true});
 assert.equal(s.arches,5);assert.equal(s.bays,3);assert.equal(s.abris,3);assert.equal(s.entryRoom,ENTRY_CONTROL_ROOM.id);assert.ok(s.batches<12);
 assert.equal(new Set(REFUGE_CAMP.map(p=>civilBuildingParts(p).ceiling)).size,3);
 s.dispose();assert.equal(group.children.length,0);
});
test('seven gorge spurs have unequal slopes and no shared rectangular crown on the horizon',()=>{
 for(const [i,o] of REFUGE_SPURS.entries()){
  const m=refugeSpur(T,o,i,{compact:true}),p=m.attributes.position;
  const levels=new Set(Array.from({length:p.count},(_,k)=>Math.round(p.getY(k)*20)));
  assert.ok(levels.size>15);
  assert.ok(p.count>48&&m.index.count>260);
  m.dispose();
 }
});

test('the AEGIS entry repeats the low amber guide on supported floor only, with the lane clear',async()=>{
 const {southRefugeGuide}=await import('../dist/m12-refuge-shell.js');
 const {linesFor}=await import('../dist/m12-story.js');
 const p=SOUTH_PORTAL,at=southRefugeGuide();
 assert.equal(at.length,8);
 for(const [x,y,z] of at){
  assert.ok(Math.abs(y-floorAt(x,z)-.016)<1e-8);
  assert.ok(Math.abs(x-p.x)>2&&Math.abs(x-p.x)<3);
  assert.ok(z>p.z);
 }
 const boxes=[],lights=[],noop=()=>{};
 const mats={steel:new T.MeshStandardMaterial(),concrete:new T.MeshStandardMaterial()};
 const fixture=buildRefugeShell(T,new T.Group(),{box:(...p)=>boxes.push(p),beam:noop,mesh:noop,light:(...p)=>lights.push(p),fixed:noop,mats});
 assert.equal(boxes.filter(([x,y,z,w,h,d,m])=>z>72&&m==='gold'&&h===.008).length,8);
 assert.equal(boxes.filter(([x,y,z,w,h,d,m])=>z>73&&m==='warm'&&h===.63).length,8);
 assert.equal(lights.filter(([x,y,z])=>z>73).length,2,'retain both existing entry lights only');
 assert.match(linesFor('intro')[0].text,/corridor du barrage/);
 assert.match(linesFor('intro')[0].text,/ORDRE a coupé les sorties/);
 fixture.dispose();
});
