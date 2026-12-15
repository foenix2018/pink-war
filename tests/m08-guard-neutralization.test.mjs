import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {guardShot,guardFall,createGuardParts} from '../dist/m08-guard-neutralization.js';
import {janusGuardPosts} from '../dist/m08-augmented-guards.js';
import {QUAY_WATCH_ACCESS} from '../dist/m08-quay-enclosure.js';
import {buildCollisions} from '../dist/m08-layout.js';
import {shotIntersection} from '../dist/world-collision.js';
const posts=janusGuardPosts(QUAY_WATCH_ACCESS).map((p,index)=>({...p,index}));
test('shots separate head, chest, and legs; no hit around the prop',()=>{
 const p=posts[0];
 for(const [h,zone] of [[1.50,'haut'],[1.13,'torse'],[.46,'jambes']]){
  const a={x:p.x,y:p.y+h,z:p.z-1},b={x:p.x,y:p.y+h,z:p.z+1};
  assert.equal(guardShot(p,a,b)?.zone,zone);assert.equal(guardShot(p,a,b,.16),null);
  a.x+=.6;b.x+=.6;assert.equal(guardShot(p,a,b),null);
 }
});
test('falls vary and stay on accessible floors rather than dropping through the tower hatch',()=>{
 const kinds=new Set();
 for(const p of posts)for(let i=0;i<42;i++){
  const a=i/42*Math.PI*2;
  for(const zone of ['torse','jambes']){
   const f=guardFall(p,{zone},{vx:Math.sin(a),vz:Math.cos(a),power:(i%4)/3},()=>i/42);
   kinds.add(f.kind);assert.ok(f.span>1.5,p.id);
   if(p.index){
    const deck=QUAY_WATCH_ACCESS[p.index-1].floor;
    for(const k of [.01,.25,.5,.75,.99]){
     const x=f.x+f.dx*f.span*k,z=f.z+f.dz*f.span*k;
     assert.ok(deck.some(d=>x>d.x1&&x<d.x2&&z>d.z1&&z<d.z2),p.id);
    }
   }
  }
 }
 assert.deepEqual(kinds,new Set(['bascule','genoux','flanc']));
});
test('booth allows access and shots through openings, not through glazing',()=>{
 const world=buildCollisions();
 const t=(a,b)=>world.some(o=>shotIntersection(a,b,o)!==null);
 assert.ok(!t({x:15.10,y:1.04,z:65.16},{x:13.12,y:1.04,z:65.16}));
 assert.ok(!t({x:12,y:1.34,z:61.5},{x:12,y:1.34,z:63.6}));
 assert.ok(t({x:12,y:1.72,z:61.5},{x:12,y:1.72,z:63.6}));
});
test('real projectile is stopped by window; accessible shot does not enter robot death or nano drop',()=>{
 const p=posts[0],world=buildCollisions();
 const g=new ArenaGame(world,()=>.5);g.reset('ghju');g.state='playing';
 let event=null;g.campaignPropTarget=(a,b,near,bullet)=>!bullet.hostile?guardShot(p,a,b,near):null;
 g.onCampaignPropImpact=(hit,data)=>{event={hit,bullet:data.bullet};};
 const fire=y=>{g.bullets.push({id:42,x:12.06,y,z:61.7,vx:0,vy:0,vz:48,weapon:'nexus',power:1,damage:10000,life:1});g.step(.05,{});};
 fire(1.73);assert.equal(event,null);
 const kills=g.kills,nanos=g.nano?.drops?.length;
 fire(1.32);assert.equal(event?.hit.guardId,p.id);assert.equal(g.kills,kills);assert.equal(g.nano?.drops?.length,nanos);
});
test('pickup is separate and unique per guard and hero after reload',()=>{
 const store=new Map(),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 const a=createGuardParts('ghju',storage);assert.equal(a.total(),0);assert.equal(a.collect('bogus'),false);
 assert.equal(a.collect('vigie-1'),true);assert.equal(a.collect('vigie-1'),false);
 const b=createGuardParts('ghju',storage);assert.equal(b.total(),1);assert.equal(b.collect('vigie-1'),false);
 assert.equal(b.collect('vigie-2'),true);assert.equal(createGuardParts('lylu',storage).total(),0);
});

test('articulated fall uses delayed, asymmetric contacts and a stable resting pose',async()=>{
 const {fallMotion,settlingContacts}=await import('../dist/m08-guard-fall-motion.js');
 for(const p of posts)for(const zone of ['torse','jambes']){
  const f=guardFall(p,{zone},{vx:-8,vz:6,power:.86},()=>.64);
  const a=fallMotion(f,p,0),b=fallMotion(f,p,.32),c=fallMotion(f,p,1);
  assert.equal(a.roll,0);assert.equal(a.y,p.y);
  assert.ok(b.y<p.y && b.land<.65);assert.ok(b.hands[0]>b.hands[1] && fallMotion(f,p,.54).feet[0]>fallMotion(f,p,.54).feet[1]);
  assert.ok(c.roll>1.5 && c.release===1);assert.deepEqual(c,fallMotion(f,p,2));
  const l=settlingContacts(f,p,0),r=settlingContacts(f,p,1);
  assert.ok(l.hand[1]<0&&r.hand[1]>0&&l.foot[1]<0&&r.foot[1]>0);
  assert.notEqual(l.knee[0],r.knee[0]);
 }
});
