import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createArchitecturalGlazing} from '../dist/architectural-glazing.js';
import {HELIX_BUILDING,buildCollisions,DOORS,janusServiceDoors} from '../dist/m08-layout.js';
import {renderJanusHallGlass,badgeBoothSide,renderJanusHelixWindows,buildJanusServiceLeaf} from '../dist/m08-local-glazing.js';
import {renderEastServiceShed} from '../dist/m08-east-corridor.js';
import {SERVICE_SHEDS} from '../dist/m08-janus-depth.js';
import {attachM08CommandCrown} from '../dist/m08-janus-command-crown.js';
const M=new Proxy({localDepotGlazing:true},{get:(v,p)=>Object.hasOwn(v,p)?v[p]:p});
const pane=m=>m==='glass'||m==='glassSmoked';
const inside=(v,a,b)=>v>a+1e-6&&v<b-1e-6;

test('shared real glass reflects the scene, transmits through the pane and does not need a capture per window',()=>{
 const fallback=new T.Texture(),sky=new T.Texture();
 const g=createArchitecturalGlazing(T,fallback);
 assert.equal(g.bindEnvironment({}),false);
 for(const m of Object.values(g.panels))assert.equal(m.envMap,fallback);
 assert(g.bindEnvironment(sky));
 for(const m of Object.values(g.panels))assert(m.isMeshPhysicalMaterial&&m.transparent&&m.opacity<.35&&!m.depthWrite&&m.envMap===sky&&m.envMapIntensity>=1);
 g.dispose();
});

test('interconnection hall windows appear above real sill and retain collision',()=>{
 const o=buildCollisions({open:DOORS.map(d=>d.id)}).find(o=>o.kind==='wall'&&o.look==='glass');
 const walls=[],parts=[];
 const count=renderJanusHallGlass(o,M,{box:(...p)=>walls.push(p),piece:(...p)=>parts.push(p)});
 assert.equal(count,24);assert.equal(parts.filter(p=>pane(p[0])).length,count);
 for(const [m,x,y,z,w,h,d] of parts.filter(p=>pane(p[0]))){
  assert(Math.abs(z-o.z)<1e-6&&Math.abs(x-o.x)+w/2<=o.hx);
  assert(walls.every(([,x1,x2,y1,y2])=>!inside(x,x1,x2)||!inside(y+h/2,y1,y2)));
  assert(d<o.hz);
 }
});

test('side windows in the dock cabin are openings, not overlays',()=>{
 const p=[];badgeBoothSide(M,(...v)=>p.push(v),{x:1,z:0,depth:4,sill:1.02,roof:2.78});
 const [,x,y,z,,h]=p.find(t=>pane(t[0]));
 assert(p.filter(t=>!pane(t[0])).every(([,u,b,v,w,H,d])=>!inside(x,u-w/2,u+w/2)||!inside(y+h/2,b,b+H)||!inside(z,v-d/2,v+d/2)));
});

test('service doors have one see-through inset and keep their original colliders',()=>{
 const doors=janusServiceDoors();
 assert(doors.length>0);
 const collision=buildCollisions();
 for(const d of doors){
  const p=[];buildJanusServiceLeaf(M,(...a)=>p.push(a),d.gap/2-.022,d.h-.105,1);
  const a=p.filter(t=>pane(t[0]));assert.equal(a.length,1);
  const [,x,y,z]=a[0];
  for(const [,u,v,w,s,h,k] of p.filter(t=>!pane(t[0])))assert(!inside(x,u-s/2,u+s/2)||!inside(y,v-h/2,v+h/2)||!inside(z,w-k/2,w+k/2));
  assert(collision.some(o=>o.id===d.id));
 }
});

test('HELIX ribbon windows open into recessed floors without changing the solid game envelope',()=>{
 const b=HELIX_BUILDING,blocks=[],parts=[];
 const panes=renderJanusHelixWindows(b,M,{box:(...v)=>blocks.push(v),piece:(...v)=>parts.push(v),low:true});
 assert(panes>200);
 for(const [,x,y,z,,h] of parts.filter(p=>pane(p[0]))){
  assert(blocks.every(([,x1,x2,y1,y2,z1,z2])=>!inside(x,x1,x2)||!inside(y+h/2,y1,y2)||!inside(z,z1,z2)));
 }
 assert(parts.some(p=>p[0]==='vesperRoomLight'));
 assert(buildCollisions().some(c=>c.kind==='helix-building'&&c.height===b.h));
});

test('the command crown uses the same reflective material as the rest of the site',()=>{
 const reflect=new T.Texture(),g=createArchitecturalGlazing(T,reflect);
 const mesh=new T.Group(),m=new Proxy({},{get:(_,p)=>new T.MeshStandardMaterial({name:p})});
 attachM08CommandCrown(T,mesh,HELIX_BUILDING,m,{low:true,glass:g.panels.smoked});
 const pane=mesh.children.find(o=>o.name.endsWith('controlGlass'));
 assert.equal(pane.material.envMap,reflect);
 assert.equal(pane.material,g.panels.smoked);
});

test('two near depots have apertures with lit depth, no newly glazed background meshes',()=>{
 for(const b of SERVICE_SHEDS.filter(b=>[121,130].includes(b.x))){
  const solids=[],parts=[];
  renderEastServiceShed(M,b,(...v)=>solids.push(v),()=>{},(...p)=>parts.push(p),true);
  const windows=parts.filter(p=>pane(p[0]));
  assert(windows.length>30&&parts.some(p=>p[0]==='vesperRoomLight'));
  for(const [,x,y,z,,h] of windows)
   assert(solids.every(([,x1,x2,y1,y2,z1,z2])=>!inside(x,x1,x2)||!inside(y+h/2,y1,y2)||!inside(z,z1,z2)));
 }
});
