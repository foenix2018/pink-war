import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {M21_PORTAL_APERTURE} from '../dist/m21-cave-portal.js';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {footprintContains,segmentBox} from '../dist/world-collision.js';
import {
 M21_UPPER_CAVE_START as start,M21_UPPER_CAVE_EXIT as exit,M21_UPPER_CAVE_ROUTE as route,
 m21UpperCaveFloor as floor,m21UpperCaveSolids as obstacles,buildM21UpperCave as build,
} from '../dist/m21-upper-cave.js';

test('escape cave: continuous sloping floor, bent walk route and unobstructed door-to-exit approach',()=>{
 assert.equal(floor(start.x,start.z),14.6);
 assert.ok(Math.abs(floor(exit.x,exit.z)-exit.y)<.001);
 assert.equal(floor(0,49),null);
 assert.equal(floor(13,80),null);
 assert.ok(Math.max(...route.map(a=>a[1]))>3.7);
 const solids=obstacles(),walls=solids.filter(o=>o.kind!=='grotte-voute');
 for(let i=1;i<route.length;i++){
  const [za,xa,ya]=route[i-1],[zb,xb,yb]=route[i];
  assert.ok(Math.abs(yb-ya)/(zb-za)<.21);
  for(let n=0;n<=20;n++){
   const t=n/20,x=xa+(xb-xa)*t,z=za+(zb-za)*t,elevation=ya+(yb-ya)*t,y=elevation+1.6;
   assert.ok(Math.abs((floor(x,z)??999)-elevation)<1e-8);
   if(z>exit.z)continue;
   assert.ok(walls.every(w=>!footprintContains(w,x,z,.45)));
   assert.ok(solids.every(o=>segmentBox({x:x-.45,y,z},{x:x+.45,y,z},o)===null));
  }
 }
 assert.ok(solids.some(o=>o.kind==='grotte-balustrade-finale'&&o.z>exit.z));
});
test('escape cave: lite visual LOD reuses exact collisions and reduces triangle count',()=>{
 const full=build(T,new T.Scene(),{low:false}),lite=build(T,new T.Scene(),{low:true});
 assert.deepEqual(lite.solids,full.solids);
 assert.equal(lite.stats.batches,10);
 assert.equal(lite.stats.textures,3);
 assert.ok(lite.stats.roughs.deposits>=10&&full.stats.roughs.deposits>lite.stats.roughs.deposits);
 assert.ok(full.solids.some(o=>o.kind==='grotte-rocher'));
 assert.ok(lite.stats.tris<full.stats.tris*.81);
 for(const {group} of [full,lite])group.traverse(m=>{if(m.isMesh)assert.ok(m.geometry.boundingSphere&&Number.isFinite(m.geometry.boundingSphere.radius));});
 assert.ok(full.stats.portalTriangles>lite.stats.portalTriangles);
 assert.ok(full.stats.landscapeTriangles>lite.stats.landscapeTriangles);
});
test('side deposits respond to feet on the upper path, not to the archives below',()=>{
 const cave=build(T,new T.Scene(),{low:true});
 let hit=0;
 for(let z=63.5;z<87;z+=.23)for(let x=-6;x<7;x+=.19){
  const y=floor(x,z);if(y==null)continue;
  if(cave.sandUnder(x,z,y)){hit++;assert.equal(cave.sandUnder(x,z,0),false);}
 }
 assert.ok(hit>75);
});

test('mouth relief breaks silhouette and both photo sets ship inside the game',()=>{
 const rim=M21_PORTAL_APERTURE;
 assert.ok(rim.length>=20);
 assert.ok(Math.max(...rim.map(p=>p[2]))-Math.min(...rim.map(p=>p[2]))>2);
 assert.notEqual(rim[2][1],rim.at(-3)[1]);
 for(const name of ['gres-fracture','falaise-erodee'])for(const [size,budget] of [['compact',24000],['hd',75000]]){
   const f=new URL('../dist/assets/m21-geologie/'+name+'-'+size+'.webp',import.meta.url);
   assert.ok(statSync(f).size<budget);
 }
});
