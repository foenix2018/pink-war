import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../dist/m13-layout.js';
import * as D from '../dist/m14-layout.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {detailedRailShots} from '../dist/infrastructure-shot-collisions.js';
import {traceShotCollider,segmentBox} from '../dist/world-collision.js';

const isRail=c=>c.kind.startsWith('rail');
for(const [chapter,L,n] of [[13,C,88],[14,D,96]])test('N'+chapter+' all rendered flat, upper and sloping rails have proper separate shot shapes',()=>{
 const rails=L.buildCollisions().filter(isRail);
 assert.equal(rails.filter(c=>c.shotParts).length,n);
 assert.ok(rails.some(c=>c.ballistic===false));
 assert.ok(rails.every(c=>c.shotParts||c.ballistic===false));
 const segments=[...L.UPPER_RAILS,...L.SLOPE_RAILS].filter(r=>r.y0!==r.y1);
 for(const r of segments){
  const a=[r.x,r.y0,r.z],b=[r.b,r.y1,r.d],len=Math.hypot(b[0]-a[0],b[2]-a[2]);
  const parts=Math.ceil(len/2.6),t=.5/parts,[x,y,z]=a.map((p,i)=>p+t*(b[i]-p));
  const nx=(b[2]-a[2])/len,nz=(a[0]-b[0])/len;
  const ray=h=>[-.65,.65].map(s=>({x:x+s*nx,y:y+h,z:z+s*nz}));
  // Match the exact authored traverse, not a nearby rail in an adjoining floor.
  const owner=rails.find(c=>c.shotParts?.some(p=>p.a?.every((v,i)=>Math.abs(v-(a[i]+(i===1?.58:0)))<1e-8)&&p.b.every((v,i)=>Math.abs(v-(b[i]+(i===1?.58:0)))<1e-8)));
  assert.ok(owner);
  assert.equal(traceShotCollider(...ray(.82),owner),null);
  assert.ok(traceShotCollider(...ray(.58),owner));
 }
});

test('rails keep their movement footprint and real projectile impact does not fill the gap',()=>{
 const source={kind:'rail',x:0,z:0,y:0,hx:5.2,hz:.12,height:1.3,navPad:.12};
 const [c]=detailedRailShots([-5.2,0,0],[5.2,0,0],[source]);
 const {shotParts,shotBounds,...move}=c;assert.deepEqual(move,source);
 const a={x:1.3,y:.82,z:-1},b={...a,z:1};
 assert.ok(segmentBox(a,b,c)!==null);assert.equal(traceShotCollider(a,b,c),null);
 const player={x:1.3,z:-1,elevation:0};moveInArena(player,0,2,.55,[c]);assert.ok(player.z<-.65);
 const simulate=(y)=>{
  const g=new ArenaGame([c],()=>.5,{routes:[],lifts:[],height:()=>0,surfaces:()=>[]});
  g.nextWave=Infinity;g.toSpawn=0;
  g.bullets.push({id:900,x:1.3,y,z:-1,vx:0,vy:0,vz:90,life:2,damage:20,splash:0,hostile:false,weapon:'vortex'});
  g.step(.032,{});
  return {pass:g.bullets.length===1,impact:g.drainEvents().find(e=>e.type==='impact')};
 };
 assert.equal(simulate(.82).pass,true);assert.equal(simulate(.58).impact.surface,'metal');
});
