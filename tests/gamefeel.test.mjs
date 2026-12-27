import test from 'node:test';import assert from 'node:assert/strict';import * as T from '../dist/vendor/three.module.min.js';
import {enemyVisualResponse,describeEnemyImpact,createImpactMotion} from '../dist/enemy-body-response.js';
import {impactVisualProfile,createEnemyLaserBurst} from '../dist/enemy-laser-burst.js';
import {createHitFeedback} from '../dist/hit-feedback.js';
test('weight shifts only the presentation impulse, with bounded and stable settlement',()=>{
 const source={x:-3,z:0},at={x:-.2,z:0},base={x:0,z:0,hp:100,maxHp:100,yaw:0};
 assert.ok(enemyVisualResponse('probe').gain>enemyVisualResponse('stalker').gain);
 assert.ok(enemyVisualResponse('brute').gain>enemyVisualResponse('prime').gain);
 const sample=form=>{
  const e=describeEnemyImpact({...base,form},at,source,25,0,'limb'),m=createImpactMotion();
  let max=0;for(let i=0;i<100;i++){m.update(1/120,i/120,e);max=Math.max(max,Math.abs(m.state.roll));}
  return max;
 };
 assert.ok(sample('probe')>sample('brute'));assert.ok(sample('brute')>sample('prime'));
 for(const form of ['probe','stalker','brute','prime'])assert.ok(sample(form)<.22);
});
test('existing plasma uses one draw, compact rays, follows size and expires',()=>{
 const e={x:0,y:1,z:0,weapon:'lance',targetForm:'brute',normal:{x:0,y:0,z:1}};
 assert.ok(impactVisualProfile(e,true).size>impactVisualProfile({...e,targetForm:'probe'},true).size);
 assert.ok(impactVisualProfile(e,true).rays<impactVisualProfile(e,false).rays);
 const group=new T.Group(),fx=createEnemyLaserBurst(T,group,true);for(let i=0;i<30;i++)fx.emit(e,new T.Color(0xff70b9));
 assert.equal(group.children.length,1);fx.update(.03);assert.ok(fx.active<=6);assert.ok(group.children[0].visible);
 assert.ok(group.children[0].geometry.drawRange.count<=group.children[0].geometry.index.count);
 for(let i=0;i<30;i++)fx.update(.02);assert.equal(fx.active,0);fx.reset();fx.dispose();assert.equal(group.children.length,0);
});
test('hit confirmation continues to suppress damage-less nonshield and fades shield without camera motion',()=>{
 const camera=new T.PerspectiveCamera(),fx=createHitFeedback(T,camera,{shieldCue:true});
 assert.equal(fx.hit({type:'hit',damage:0}),false);
 assert.equal(fx.hit({type:'hit',damage:0,absorbed:10,zone:'shield'}),true);
 fx.update(.03);assert.ok(fx.mesh.material.opacity<.72);assert.equal(camera.position.length(),0);
 fx.update(.2);assert.equal(fx.mesh.visible,false);fx.dispose();
});
