import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,moveInArena,clipMuzzleOrigin} from '../dist/game-logic.js';
import {AEGIS_RAILS,BRIDGE_RAILS,CREST_RAILS,buildCollisions} from '../dist/m11-layout.js';
import {CREST_APPROACH_RAILS} from '../dist/m11-crest-v202-spec.js';
import {M11_PLATFORM_RAILS} from '../dist/m11-platform-rails-v209.js';
import {drawM11OpenRail,m11OpenRailCollision} from '../dist/m11-open-rails.js';
import {segmentBox,segmentShotTube,traceShotCollider} from '../dist/world-collision.js';

const [[a,b]]=CREST_RAILS,rail=m11OpenRailCollision(a,b,'crest');
const x=a[0]+1.6,z=a[2];
const line=(height,x0=x)=>[{x:x0,y:a[1]+height,z:z-1.6},{x:x0,y:a[1]+height,z:z+1.6}];

test('the game mounts the open geometry on the actual N11 bridge and crest rails',()=>{
 const rails=buildCollisions().filter(o=>o.shotParts&&o.tag!=='quai-helix-v197');
 assert.equal(rails.length,CREST_RAILS.length+BRIDGE_RAILS.length+AEGIS_RAILS.length+CREST_APPROACH_RAILS.length+M11_PLATFORM_RAILS.length);
 for(const [style,segments] of [['crest',[...CREST_RAILS,...CREST_APPROACH_RAILS,...AEGIS_RAILS,...M11_PLATFORM_RAILS.map(({a,b})=>[a,b])]],['bridge',BRIDGE_RAILS]])for(const [a,b] of segments){
  const c=m11OpenRailCollision(a,b,style),parts=[];
  drawM11OpenRail({rod:(...v)=>parts.push(v),box:(...v)=>parts.push(v)},a,b,style);
  assert.equal(parts.length,c.shotParts.length);
  for(const [i,p] of c.shotParts.entries())if(p.a)assert.deepEqual(parts[i],[p.a,p.b,p.r,p.material]);
  const mid=a.map((v,i)=>(v+b[i])/2),vector=[b[2]-a[2],a[0]-b[0]],length=Math.hypot(...vector);
  // A point directly across the upper tube must hit even on a steep descent.
  for(const part of c.shotParts.filter(p=>p.a).slice(0,2)){
   const height=(part.a[1]+part.b[1])/2;
   const sides=[-1,1].map(s=>({x:mid[0]+s*vector[0]/length,y:height,z:mid[2]+s*vector[1]/length}));
   assert.ok(traceShotCollider(...sides,c),'tube covered by broad phase');
  }
 }
});

test('round tubes handle a tangent, axial end caps and clear space beyond the cap',()=>{
 const tube={a:[0,0,0],b:[0,1,0],r:.2};
 assert.ok(Math.abs(segmentShotTube({x:-2,y:.6,z:.2},{x:2,y:.6,z:.2},tube)-.5)<1e-8);
 assert.equal(segmentShotTube({x:0,y:-1,z:0},{x:0,y:1,z:0},tube),.5);
 assert.equal(segmentShotTube({x:-2,y:1.02,z:0},{x:2,y:1.02,z:0},tube),null);
});

test('legs and bars stop shots, the open gap does not, and movement remains solid',()=>{
 for(const h of [.48,1.08])for(const direction of [0,1]){
  const ends=line(h);assert.ok(traceShotCollider(ends[direction],ends[1-direction],rail));
 }
 assert.ok(traceShotCollider(...line(.78,a[0]),rail),'post');
 assert.equal(traceShotCollider(...line(.78),rail),null,'opening');
 assert.ok(segmentBox(...line(.78),rail),'movement envelope unchanged');
 const player={x,z:z-1.6,elevation:a[1]};
 moveInArena(player,0,3.2,.55,[rail]);assert.ok(player.z<z-.65);
 const start={x,z:z-1.2,elevation:a[1],crouched:true},muzzle={x,y:a[1]+.78,z:z+.4};
 assert.deepEqual(clipMuzzleOrigin(start,muzzle,[rail]),muzzle,'muzzle can see an open gap');
});

test('actual N11 enemy takes damage through a gap, not through the visible post or crossbar',()=>{
 function exercise(px,height){
  const bounds={min:-165,max:165},g=new ArenaGame([rail],()=>.5,{routes:[],lifts:[],height:()=>25,surfaces:()=>[],bounds});
  g.nextWave=Infinity;g.wave=2;g.spawnEnemy();g.toSpawn=0;
  Object.assign(g.player,{x:px,z:z-1.45,elevation:25,grounded:true});
  const e=g.enemies[0];Object.assign(e,{x:px,z:z+1.45,elevation:25,homeHeight:25,grounded:true,speed:0,stunnedUntil:1e6});
  const health=e.hp;
  g.bullets.push({id:900,x:px,y:height+25,z:z-1.45,vx:0,vy:0,vz:135,life:2,damage:20,splash:0,hostile:false,weapon:'vortex'});
  g.step(.032,{});
  return {hit:e.hp<health,impact:g.drainEvents().find(e=>e.type==='impact')};
 }
 const gap=exercise(x,.78),bar=exercise(x,1.08),post=exercise(a[0],.78);
 assert.equal(gap.hit,true);
 assert.equal(gap.impact?.enemy,true);
 for(const hit of [bar,post]){
  assert.equal(hit.hit,false);
  assert.equal(hit.impact?.surface,'metal');
  assert.ok(Math.abs(hit.impact.normal.z)>.96);
 }
});
