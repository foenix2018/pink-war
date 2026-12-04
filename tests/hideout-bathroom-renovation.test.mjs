import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {parsePWM} from '../dist/blender-models.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {createHideoutBathroom,HIDEOUT_BATHROOM_BOUNDS,HIDEOUT_BATHROOM_COLLIDERS,replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
const sourceLayout=()=>JSON.parse(fs.readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
test('only original bathroom fixture faces and colliders are replaced',()=>{
 const bin=gunzipSync(fs.readFileSync(new URL('../dist/assets/hideout/planque.pwm.gz',import.meta.url)));
 const parsed=parsePWM(T,bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.byteLength)),layout=sourceLayout();
 const positions=parsed.primitives.map(p=> ({...p,old:p.geometry.index.array.slice()}));
 const partition=layout.colliders.find(p=>p.kind==='mur carrelé de la salle de bain');
 const result=replaceHideoutBathroom(parsed.primitives,layout);
 assert.equal(result.removedColliders,4);assert.ok(result.removedTriangles>1300&&result.removedTriangles<18000);
 assert.ok(layout.colliders.includes(partition));assert.equal(layout.colliders.filter(c=>c.kind==='bath-fixture').length,6);
 // No part of the old metal frame may sit in front of the current glass.
 const metal=parsed.primitives.find(p=>p.material==='Métal brossé').geometry,mp=metal.attributes.position,mi=metal.index;
 const oldFrame=j=>mp.getX(j)>8.02&&mp.getX(j)<9.30&&mp.getY(j)>.974&&mp.getY(j)<2.22&&mp.getZ(j)>-11.17&&mp.getZ(j)<-10.94;
 for(let n=0;n<mi.count;n+=3)assert.ok(![0,1,2].every(k=>oldFrame(mi.getX(n+k))));

 assert.deepEqual(layout.rooms.find(r=>r.id==='bain').bounds,HIDEOUT_BATHROOM_BOUNDS);
 const [x0,z0,x1,z1]=HIDEOUT_BATHROOM_BOUNDS;
 for(const {geometry,old} of positions){
  const kept=new Set();for(let i=0;i<geometry.index.count;i+=3)kept.add(geometry.index.array.slice(i,i+3).join(','));
  const v=geometry.getAttribute('position');
  for(let i=0;i<old.length;i+=3){
   const ids=old.slice(i,i+3);if(kept.has(ids.join(',')))continue;
   for(const j of ids){assert.ok(v.getX(j)>x0&&v.getX(j)<x1);assert.ok(v.getZ(j)>z0&&v.getZ(j)<z1);}
  }
  geometry.dispose();
 }
});
test('original room entrance, rest station, and accessible shower opening remain connected',()=>{
 const layout=sourceLayout();replaceHideoutBathroom([],layout);extendAegisLayout(layout);extendRefugeLayout(layout);
 const nav=createHideoutNavigation(layout),station=layout.stations.find(s=>s.id==='bath');
 assert.deepEqual([station.x,station.z],[8.5,-6.4]);
 assert.ok(nav.path(layout.spawn,station)?.length);assert.ok(nav.path(station,layout.spawn)?.length);
 assert.ok(nav.free(6.32,-8.5,0),'walk-in opening');
 assert.ok(nav.free(6.30,-9.52,0),'shower interior');
 for(const c of HIDEOUT_BATHROOM_COLLIDERS)assert.equal(nav.free(c.x,c.z,c.y),false,c.id);
});
test('richer bathroom assembly has separate tiled surfaces, translucent enclosure, bounded light and disposal',()=>{
 const b=createHideoutBathroom(T,new Map(),{low:true});const scene=new T.Scene();scene.add(b.root);
 const ext=new T.Box3().setFromObject(b.root),[x0,z0,x1,z1]=HIDEOUT_BATHROOM_BOUNDS;
 assert.ok(ext.min.x>x0&&ext.min.z>z0&&ext.max.x<x1&&ext.max.z<z1);
 assert.ok(b.snapshot().triangles<11500);assert.ok(b.root.children.length<=15);
 assert.ok(b.root.getObjectByName('AEGIS bain / vitrage douche').material.transparent);
 assert.ok(b.root.getObjectByName('AEGIS bain / miroir et patine'));
 assert.equal(b.root.getObjectByName('AEGIS bain / lumière de travail').intensity,0);
 b.update({x:7,z:-7,elevation:0});assert.ok(b.root.getObjectByName('AEGIS bain / lumière de travail').intensity>0);
 b.update({x:7,z:-7,elevation:-4.6});assert.equal(b.root.getObjectByName('AEGIS bain / lumière de travail').intensity,0);
 b.dispose();assert.equal(scene.children.length,0);
});

test('WC privacy return interrupts the view from both entrance jambs',()=>{
 const screen=HIDEOUT_BATHROOM_COLLIDERS.find(x=>x.id==='bath-toilet-screen');
 for(const entranceZ of [-7.35,-6.35,-5.35])for(const x of [9.71,10.18]){
  const z=-8.93,ratio=(screen.x-4.62)/(x-4.62),hitZ=entranceZ+(z-entranceZ)*ratio;
  assert.ok(Math.abs(hitZ-screen.z)<screen.hz,'door sight line reaches the private screen');
 }
});
