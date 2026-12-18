import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {ROAD_SPANS,BRIDGE_RAILS,WALKWAY_CAPS,ROUTE,AEGIS_RAIL_GAP,createTraversal,buildCollisions,walkSurfaces} from '../dist/m11-layout.js';
import {buildM11Roads} from '../dist/m11-structures.js';
import {AEGIS_EAST,EAST_RAILS,isM11ExtractionRail,eastWalkSurface} from '../dist/m11-extraction-v208-spec.js';
import {ArenaGame} from '../dist/game-logic.js';
test('Palier carré, pas de chevauchement avec la volée ou le quai',()=>{
 const {land:L,stair:S}=AEGIS_EAST;
 assert.equal(L.z1,S.foot);assert.deepEqual(AEGIS_RAIL_GAP,[S.left,S.right]);
 assert.equal(walkSurfaces(109,-40.5).length,1); assert.equal(walkSurfaces(109,-49).length,1);
 assert.equal(eastWalkSurface(112,-49),null);
 assert.deepEqual(ROAD_SPANS.filter(p=>p.index>=18).map(p=>[p.index,p.steps]),[[18,0],[20,47]]);
 assert.ok(WALKWAY_CAPS.every(c=>c.index<17||c.index>21));
 assert.ok(7/S.count<.15&&(S.foot-S.head)/S.count>.26);
});
test('Cinq sections de garde-corps et repli exhaustif',()=>{
 const run=extraction=>{const c=[0,0,0],f=i=>()=>c[i]++;buildM11Roads({box:f(0),rod:f(1),quad:f(2),sector:()=>{}},{extraction});return c;};
 const all=run('all'),only=run('only'),rest=run('omit');
 assert.deepEqual(rest.map((n,i)=>n+only[i]),all);
 assert.ok(only[2]>100);assert.equal(only[0],0);
 assert.equal(BRIDGE_RAILS.filter(([a,b])=>isM11ExtractionRail(a,b)).length,EAST_RAILS.length);
});
test('La passerelle est franchissable à pied dans les deux sens et protège le côté droit',()=>{
 const g=new ArenaGame(buildCollisions(),()=>.5,createTraversal());g.nextWave=-1;
 const route=[ROUTE[17],ROUTE[18],ROUTE[19],ROUTE[20],ROUTE[21]];
 Object.assign(g.player,{x:route[0][0],z:route[0][2],elevation:25,grounded:true,verticalSpeed:0});
 function walk(x,y,z,limit=850){
  for(let i=0;i<limit;i++){
   const p=g.player,dx=x-p.x,dz=z-p.z,n=Math.hypot(dx,dz);
   if(n<.22&&Math.abs(p.elevation-y)<.24)return true;
   const yaw=Math.atan2(-dx,-dz);
   g.step(1/60,{x:0,z:-Math.min(1,n*3),yaw,moveYaw:yaw});
   assert.ok(p.elevation>=24.9);
  }
  return false;
 }
 for(const v of [...route.slice(1),...route.slice(0,-1).reverse()])assert.ok(walk(...v),JSON.stringify({want:v,actual:g.player}));
 assert.ok(walk(109,25,-40.5));
 assert.equal(walk(114,25,-40.5,175),false);
 assert.ok(g.player.x<111.9);
});
test('Compact : moins de 1900 triangles et pas de ville fictive dans l’eau',()=>{
 const z=readFileSync(new URL('../dist/assets/m11/refit208/jonction-aegis-v208-compact.glb.gz',import.meta.url)),raw=gunzipSync(z);
 const j=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12))),p=j.meshes.flatMap(m=>m.primitives).map(p=>j.accessors[p.indices].count/3);
 assert.equal(p.length,6);assert.ok(p.reduce((a,b)=>a+b,0)<1900);assert.ok(z.length<29_000);
 const src=readFileSync(new URL('../dist/m11-art.js',import.meta.url),'utf8');
 assert.doesNotMatch(src,/createVesperBuildings/);assert.match(src,/coteaux du bassin/);
});
