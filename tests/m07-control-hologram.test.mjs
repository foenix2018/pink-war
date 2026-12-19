import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {CONTROL_DISPLAYS,CONTROL_MAP_TABLE} from '../dist/m07-control-room-plan.js';
import {m07SurveyPoint,buildM07ControlHologram} from '../dist/m07-control-hologram.js';
test('the survey copies elevations and preserves the circular plan frame',()=>{
 const root=new T.Group(),ch={x:55.5,z:-91};
 const survey={height:(x,z)=>2+x/8+z/10,riverDistance:()=>8,route:[[-85,4],[12,3]],river:[[-11,-20],[-5,30]],cave:[[29,-70],[54,-90]],landmarks:[[18,0],[-10,51]]};
 const a=m07SurveyPoint(-10,51,survey.height);
 assert.equal(a.h,survey.height(-10,51));
 assert.ok(a.u<0&&a.v>0);
 const map=buildM07ControlHologram(T,root,ch,2.85,-88.92,survey,{low:true});
 const positions=map.group.children[0].geometry.attributes.position;
 assert.equal(map.draws,2);assert.equal(map.samples,495);
 assert.ok(map.meshTriangles>900);
 assert.equal(map.group.position.x,ch.x+CONTROL_MAP_TABLE.dx);
 for(let i=0;i<positions.count;i++){
  assert.ok(Math.hypot(positions.getX(i),positions.getZ(i))<=CONTROL_MAP_TABLE.mapRadius+.001);
  assert.ok(positions.getY(i)>=.018);
 }
 const span=map.group.children[0].geometry.boundingSphere.radius;
 assert.ok(span>1.49);
});
test('eight screens wrap all four directions and leave a wide entry',()=>{
 assert.equal(CONTROL_DISPLAYS.length,8);
 assert.equal(CONTROL_DISPLAYS.filter(d=>d.w>2.7).length,6);
 assert.ok(CONTROL_DISPLAYS.filter(d=>d.id.startsWith('retour')).every(d=>Math.abs(d.dz)-d.w*.52>2.4));
});
