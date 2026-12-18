import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {nanoDamageBand,createCampaignDamageNano} from '../dist/campaign-damage-nano.js';
test('four progressive levels, never for a healthy or defeated enemy',()=>{
 assert.deepEqual([100,99,90,65,41,20,0].map(h=>nanoDamageBand(h,100)),[0,0,1,2,3,4,0]);
 const bursts=[90,65,41,20].map(hp=>{
  const f=createCampaignDamageNano(T,new T.Group()),e={hp,maxHp:100,x:0,z:0,elevation:0,form:'rec04'},m=new T.Group();
  for(let i=0;i<480;i++){f.update(.05);f.mark(e,m);}
  const n=f.stats().pulses;f.dispose();return n;
 });
 assert.ok(bursts.every((n,i)=>n>(bursts[i-1]??0)),bursts);
});
test('human sparks require equipment, use its local anchor, respect mobile cap',()=>{
 const scene=new T.Group(), f=createCampaignDamageNano(T,scene,{low:true,camera:{position:{x:0,z:0}}});
 const e={hp:1,maxHp:10,x:1,z:2,human:true},m=new T.Group();
 for(let i=0;i<100;i++){f.update(.05);f.mark(e,m);}
 assert.equal(f.stats().pulses,0);
 const gear=new T.Group();m.add(gear);gear.position.set(1,2,3);
 f.update(.05);assert.equal(f.gearHit(gear),true);assert.equal(f.gearHit(gear),false);
 assert.ok(scene.children.find(x=>x.isSprite&&x.visible).position.distanceTo(new T.Vector3(1,2.026,3.13))<.021);
 f.reset();assert.equal(f.stats().pulses,0);
 const distant={hp:1,maxHp:10,x:50,z:0,form:'rec04'};
 for(let i=0;i<100;i++){f.update(.05);f.mark(distant,null);}
 assert.equal(f.stats().pulses,0);
 f.dispose();
});
