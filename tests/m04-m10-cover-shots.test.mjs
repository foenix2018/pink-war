import test from 'node:test';
import assert from 'node:assert/strict';
import * as C04 from '../dist/m04-layout.js';
import * as C05 from '../dist/ligne9-layout.js';
import * as C06 from '../dist/m06-layout.js';
import * as C07 from '../dist/m07-layout.js';
import * as C08 from '../dist/m08-layout.js';
import * as C09 from '../dist/m09-layout.js';
import * as C10 from '../dist/m10-layout.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {segmentBox,shotIntersection,traceShotCollider} from '../dist/world-collision.js';
import {gardenRailLines} from '../dist/m09-rail-shots.js';

const hits=(c,a,b)=>shotIntersection(a,b,c)!==null;
const centerRay=(c,h,off=0)=>[-1,1].map(s=>c.hx>c.hz?
 ({x:c.x+off,y:c.y+h,z:c.z+s*.85}):({x:c.x+s*.85,y:c.y+h,z:c.z+off}));

for(const [n,L,count,filter,gap,stop] of [
 [4,C04,4,c=>c.kind==='rail',.70,1.03],
 [6,C06,3,c=>c.kind==='rail',.70,1.03],
 [8,C08,2,c=>c.look==='roof-rail',.80,1.04],
 [10,C10,8,c=>c.kind.startsWith('rail'),.78,1.12]
])test(`N${n} keeps the whole actual rail for movement but allows air between the visible bars`,()=>{
 const rails=L.buildCollisions().filter(c=>filter(c)&&c.shotParts);
 assert.equal(rails.length,count);
 for(const r of rails){
  assert.ok([.17,.43,.57,.99].some(off=>segmentBox(...centerRay(r,gap,off),r)!==null&&!hits(r,...centerRay(r,gap,off))));
  assert.ok(hits(r,...centerRay(r,stop)));
 }
 if(n===8)assert.ok(L.buildCollisions().some(c=>c.kind==='rail'&&!c.shotParts),'visibly solid Janus deck rail stays solid');
});

test('N05 no longer stops an in-game shot in the space below an open bench or scaffold',()=>{
 const bodies=C05.buildCollisions().filter(c=>c.shotParts);
 assert.equal(bodies.filter(c=>c.kind==='bench').length,3);assert.equal(bodies.filter(c=>c.kind==='scaffold').length,2);
 for(const c of bodies){
  const level=c.kind==='bench'?c.height-.05:3.18;
  const ray=h=>[-1,1].map(s=>({x:c.x,y:h,z:c.z+s*(c.hz+.25)}));
  assert.equal(hits(c,...ray(.32)),false);
  assert.ok(hits(c,...ray(level)));
 }
 const c=bodies.find(c=>c.kind==='bench'),z=c.z-c.hz-1;
 const g=new ArenaGame([c],()=>.5,{routes:[],lifts:[],height:()=>0,surfaces:()=>[],bounds:{min:-200,max:200}});
 g.nextWave=Infinity;g.toSpawn=0;
 g.bullets.push({id:900,x:c.x,y:.32,z,vx:0,vy:0,vz:144,life:2,damage:20,splash:0,hostile:false,weapon:'vortex'});
 g.step(.04,{});assert.equal(g.bullets.length,1);
});

test('N06 diamond wire pattern and rendered posts have solid spots and clear apertures in both orientations',()=>{
 const bodies=C06.buildCollisions().filter(c=>c.look==='fence'&&c.shotParts);
 assert.equal(bodies.length,3);assert.equal(new Set(bodies.map(c=>c.shotParts.at(-1).along)).size,2);
 for(const c of bodies){
  const p=c.shotParts.at(-1),v=2.5;
  const ray=u=>[-1,1].map(s=>p.along?
    ({x:p.x-p.span/2+u,y:p.y+v,z:p.z+s*.45}):({x:p.x+s*.45,y:p.y+v,z:p.z+p.span/2-u}));
  assert.equal(hits(c,...ray(.18)),false,'empty part of diamond');
  const wire=traceShotCollider(...ray(.50),c);assert.equal(wire?.part.kind,'shot-sheet','wire stripe');
  assert.ok(hits(c,...ray(.50).reverse()));
  assert.ok(hits(c,...ray(0)),'steel post');
 }
});

test('N07 forest fence mesh gaps pass rounds but the visible rails and plaque stop them',()=>{
 const host=C07.buildCollisions().find(c=>c.kind==='fence'&&c.shotParts);
 const ray=(x,y)=>[{x,y,z:81.4},{x,y,z:82.6}];
 const plate=host.shotParts.find(p=>p.x===-92&&p.hx===2.5);
 assert.ok(hits(host,...ray(-92,plate.y+1)));
 const bar=host.shotParts.find(p=>p.hx===1.5&&p.x>-80);
 assert.ok(hits(host,...ray(bar.x,bar.y+.03)));
 const x=bar.x+.16;
 assert.equal(hits(host,...ray(x,bar.y+.17)),false);
});

test('all 365 N09 rails use the Blender centre lines and retain their old movement extents',()=>{
 const lines=gardenRailLines(C09.DATA,C09.linkEnds,C09.linkPoint),cs=C09.buildCollisions().filter(c=>c.kind==='garde-corps');
 assert.equal(lines.length,365);assert.equal(cs.length,365);
 for(const [i,c] of cs.entries()){
  assert.ok(c.shotParts?.length>=3);
  const a=lines[i].a,b=lines[i].b,len=Math.hypot(b[0]-a[0],b[2]-a[2]),nx=(b[2]-a[2])/len,nz=(a[0]-b[0])/len;
  const [x,y,z]=a.map((v,k)=>(v+b[k])/2);
  const ray=h=>[-.65,.65].map(s=>({x:x+s*nx,y:y+h,z:z+s*nz}));
  assert.equal(hits(c,...ray(.86)),false);assert.ok(hits(c,...ray(.52)));assert.ok(hits(c,...ray(1.25)));
  const old=C09.DATA.colliders.filter(c=>c.kind==='garde-corps')[i];
  const {shotParts,shotBounds,...rest}=c;assert.deepEqual(rest,old);
 }
 const c=cs[0],actor={x:c.x-.95,z:c.z,elevation:c.y,worldBounds:{min:-200,max:200}};
 moveInArena(actor,1.9,0,.55,[c]);assert.ok(actor.x<c.x);
});
