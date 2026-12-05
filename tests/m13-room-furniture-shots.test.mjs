import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {DRESS_PROPS,chapterSpaces,buildCollisions} from '../dist/m13-layout.js';
import {chapterSpaceCollisions} from '../dist/campaign-space-plan.js';
import {planM13EverydayObjects,drawM13Fixture} from '../dist/m13-room-objects.js';
import {segmentBox,traceShotCollider} from '../dist/world-collision.js';

const plan=chapterSpaces(),old=chapterSpaceCollisions(plan),body=buildCollisions(),sites=planM13EverydayObjects(plan,DRESS_PROPS);
const clip=(o)=>{const {shotParts,shotBounds,ballistic,...move}=o;return move;};
const dims=s=>Math.abs(Math.sin(s.yaw))>.5?[s.d,s.w]:[s.w,s.d];
const collidersFor=s=>body.filter(o=>o.kind===s.fixture||o.id?.startsWith(s.fixture+'-part-'));
function point(s,u,h,v){
 const [w,d]=dims(s);u*=w;v*=d;
 return {x:s.x+u*Math.cos(s.yaw)+v*Math.sin(s.yaw),y:s.y+h*s.h,z:s.z-u*Math.sin(s.yaw)+v*Math.cos(s.yaw)};
}
const line=(s,u,h)=>[-.53,.53].map(v=>point(s,u,h,v));

test('all 23 authored N13 fixtures carry their actual constituent shapes; movement and unreplaced props are unchanged',()=>{
 assert.equal(body.filter(c=>c.shotParts&&!c.kind.startsWith('rail')).length,23);
 for(const s of sites.filter(s=>s.fixture)){
  const pieces=collidersFor(s),c=pieces.find(o=>o.shotParts),drawn=[];
  drawM13Fixture({box:(...p)=>drawn.push(p),shell:(...p)=>drawn.push(p),cyl:(...p)=>drawn.push(p)},s);
  assert.equal(c.shotParts.length,drawn.length,s.fixture);
  const former=old.filter(o=>o.id?.startsWith(s.fixture+'-part-'));
  if(former.length)assert.deepEqual(pieces.map(clip),former,s.fixture);
  else{
   const p=DRESS_PROPS.find(o=>o.id===s.fixture);
   assert.deepEqual(clip(c),{kind:p.id,x:p.x,z:p.z,y:p.y,hx:p.w/2,hz:p.d/2,height:p.h,navPad:.35});
  }
 }
 assert.equal(body.find(c=>c.kind==='v4-bio-0').shotParts,undefined);
});

test('both rotated tables, the clinical beds, and the archive cart lose phantom cover in the real level',()=>{
 for(const [id,gap,solid] of [
  ['s13-bio-0-furn',.45,.625],['s13-bio-1-furn',.45,.625],['v4-bio-3',.45,.625],
  ['v4-stase-0',.30,.421],['v4-stase-west-0',.30,.421],['v4-archives-2',.39,.476],['v4-research-2',.45,.625]
 ]){
  const s=sites.find(p=>p.fixture===id),pieces=collidersFor(s),c=pieces.find(o=>o.shotParts);
  assert.ok(pieces.some(o=>segmentBox(...line(s,0,gap),o)!==null),id+' old belly');
  for(const signs of [line(s,0,gap),line(s,0,gap).reverse()]){
   assert.equal(body.some(o=>traceShotCollider(...signs,o)),false,id+' open in actual level');
  }
  assert.ok(traceShotCollider(...line(s,0,solid),c),id+' solid plate');
 }
 const s=sites.find(p=>p.fixture==='v4-stase-0');
 const e={x:s.x,z:s.z-1.6,elevation:s.y,worldBounds:{min:-200,max:200}};
 moveInArena(e,0,3.2,.55,collidersFor(s));assert.ok(e.z<s.z-.8);
});

test('actual shot reaches target below a clinic table but not through the tabletop',()=>{
 const s=sites.find(o=>o.fixture==='v4-bio-3'),pieces=collidersFor(s);
 function shoot(h){
  const g=new ArenaGame(pieces,()=>.5,{routes:[],lifts:[],height:()=>s.y,surfaces:()=>[],bounds:{min:-200,max:200}});
  g.nextWave=Infinity;g.wave=2;g.spawnEnemy();g.toSpawn=0;
  Object.assign(g.player,{x:s.x,z:s.z-1.7,elevation:s.y,grounded:true});
  const e=g.enemies[0];Object.assign(e,{x:s.x,z:s.z+1.7,elevation:s.y,homeHeight:s.y,grounded:true,speed:0,stunnedUntil:1e6});
  const hp=e.hp;
  g.bullets.push({id:900,x:s.x,y:s.y+h*s.h,z:s.z-1.7,vx:0,vy:0,vz:136,life:2,damage:20,splash:0,hostile:false,weapon:'vortex'});
  g.step(.034,{});
  return {hit:e.hp<hp,impact:g.drainEvents().find(e=>e.type==='impact')};
 }
 const empty=shoot(.50),table=shoot(.625);
 assert.ok(empty.hit&&empty.impact?.enemy);
 assert.ok(!table.hit&&table.impact?.surface==='metal');
});
