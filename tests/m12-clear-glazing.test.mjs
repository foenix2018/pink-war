import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {BUILDINGS,LOCKED_BUILDINGS,buildCollisions} from '../dist/m12-layout.js';
import {refugeFacadePlates} from '../dist/m12-refuge-plates.js';
import {drawM12Buildings,planM12Buildings} from '../dist/m12-refuge-buildings.js';
import {readFileSync} from 'node:fs';

test('glass faces use depth-safe alpha, and each surveyed window opens onto a real interior pocket',()=>{
 const mats=Object.fromEntries(['m12Sand','m12Cement','m12Marine','m12Plinth','m12Trim','m12WindowLit','m12Glazing','m12Pane','m12BayInterior','dark']
 .map(n=>[n,new T.MeshBasicMaterial({name:n,transparent:n==='m12Pane',depthWrite:n!=='m12Pane'})]));
 const root=new T.Group(),plans=planM12Buildings(LOCKED_BUILDINGS,refugeFacadePlates(BUILDINGS));
 const before=JSON.stringify(buildCollisions()),stats=drawM12Buildings(T,root,plans,mats,{compact:true});
 assert.equal(stats.windows,271);assert.ok(stats.triangles<16000);assert.ok(stats.batches<=9);
 root.updateMatrixWorld(true);
 let surveyed=0,lit=0,unlit=0;
 for(const p of plans.filter(p=>p.slots.length)){
  for(const s of p.slots){
   const u=s.u-s.w*.17,y=p.y+(s.hi+s.lo)*.5;
   const x=p.x+p.nz*u+p.nx*(p.fixed+.4),z=p.z-p.nx*u+p.nz*(p.fixed+.4);
   const hits=new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(-p.nx,0,-p.nz),0,1.32).intersectObjects(root.children);
   assert.equal(hits[0]?.object.material.name,'m12Pane',JSON.stringify({site:p.i,side:p.side,u,y,first:hits[0]?.object.material.name}));
   assert.ok(hits[0].object.userData.noWorldShadow&&!hits[0].object.castShadow);
   const inside=hits.find(q=>q.object.material.name==='m12BayInterior');
   assert.ok(inside&&inside.distance-hits[0].distance>=.39);
   surveyed++;if(s.lit)lit++;else unlit++;
  }
 }
 assert.equal(surveyed,271);assert.ok(lit>20&&unlit>100);
 assert.equal(JSON.stringify(buildCollisions()),before);
});
test('thin glazing is scoped to the refugee buildings and clear van glass, not opaque screens or frosted privacy glass',()=>{
 const art=readFileSync(new URL('../dist/m12-art.js',import.meta.url),'utf8');
 const shell=readFileSync(new URL('../dist/m12-refuge-shell.js',import.meta.url),'utf8');
 const vans=readFileSync(new URL('../dist/m12-civil-vans.js',import.meta.url),'utf8');
 assert.match(art,/mats\.m12Pane=new [^\n]+transparent:true,opacity:\.18,depthWrite:false/);
 assert.match(shell,/glass:mats\.m12RoomGlass\?'m12RoomGlass':'glass'/);
 assert.match(vans,/part\.material\.name==='glass'/);
 assert.doesNotMatch(vans,/part\.material\.name==='frosted'/);
});
