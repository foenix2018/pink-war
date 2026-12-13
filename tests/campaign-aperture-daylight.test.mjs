import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {directionToSun,projectedPane,clearAperture,mountDaylightBays,planFoundryDaylight,planJanusDaylight,planGardenDaylight,planMemoryDaylight,planNorthlights} from '../dist/campaign-aperture-daylight.js';
import * as M4 from '../dist/m04bis-layout.js';
import * as M6 from '../dist/m06-layout.js';
import * as M9 from '../dist/m09-layout.js';
import * as M16 from '../dist/m16-layout.js';
import * as M18 from '../dist/m18bis-layout.js';
import {m04HangarRoofPlan,m04HangarLantern} from '../dist/m04-hangar-roof.js';
import {m06RoofSpans} from '../dist/m06-roof-spans.js';
import {memoryRoofPlan} from '../dist/m16-gallery-roof.js';

test('a pane rejects low sun, ceilings, blocking walls and out-of-room floor projections',()=>{
 const source=[[0,6,0],[2,6,0],[2,6,2],[0,6,2]];
 const sun=[-2,4,0],area={x1:-4,x2:7,z1:-2,z2:4},p=projectedPane(source,sun,0);
 assert.equal(projectedPane(source,[2,-1,0],0),null);
 assert.ok(clearAperture(p,sun,[],area));
 assert.ok(!clearAperture(p,sun,[{x:1,y:6.25,z:1,hx:3,hz:3,height:.35}],area));
 assert.ok(!clearAperture(p,sun,[{x:2.5,y:1,z:1,hx:.50,hz:2,height:4}],area));
 assert.ok(!clearAperture(p,sun,[],{...area,x2:3}));
});
test('only clear physical roof bays receive light in the foundry and the four glazed sites',()=>{
 const m4=M4.AREAS.find(a=>a.id==='hangar');
 const n4=planNorthlights(m4,m04HangarRoofPlan,m04HangarLantern,[-34,62,20],M4.buildCollisions().filter(o=>!['verrière JANUS','versant JANUS'].includes(o.kind)));
 assert.ok(n4.length>=12);
 const n6=planFoundryDaylight(M6.AREAS,m06RoofSpans,[-70,45,40],M6.buildCollisions());
 assert.deepEqual(new Set(n6.map(s=>s.currentArea)),new Set(['quai','coeur','chaine','coulee']));
 for(const q of n6)for(const p of q.panes){
  const area=M6.AREAS.find(a=>a.id===q.currentArea);
  assert.ok(m06RoofSpans(area).some(({slot})=>slot&&p.source.every(v=>v[2]>slot[0]&&v[2]<slot[1])));
 }
 const n9=planGardenDaylight(M9.DATA.platforms,[170,210,-150],M9.buildCollisions());
 assert.deepEqual(new Set(n9.map(s=>s.currentArea)),new Set(['research','pavilion','core']));
 const n16=planMemoryDaylight(M16.ROOMS.find(r=>r.id==='memory'),memoryRoofPlan,[-80,110,-75],M16.buildCollisions().filter(o=>o.kind!=='toiture des mémoires'));
 assert.ok(n16.length>=3);
 const n18=planJanusDaylight(M18.JANUS,[5,12,23],M18.SOLIDS.map(o=>({...o,h:o.h??(o.id?.startsWith('janus-paroi')?8.5:2.1)})));
 assert.ok(n18.length>=1);
});
test('only nearby apertures consume draws or keep allocated volume geometry',()=>{
 const p=(x)=>projectedPane([[x,6,0],[x+2,6,0],[x+2,6,2],[x,6,2]],[0,1,1],.015);
 const root=new T.Group(),camera=new T.PerspectiveCamera();
 const fx=mountDaylightBays(T,root,[0,8,16,24,90].map(x=>({p:[x,0,1],panes:[p(x)]})),{low:true,sunDirection:[0,1,1],maxActive:2});
 assert.equal(root.children.length,0);
 camera.position.set(1,2,1);fx.update(camera);assert.equal(root.children.length,2);
 assert.equal(fx.stats().active,2);
 camera.position.set(91,2,1);fx.update(camera);assert.equal(root.children.length,1);
 assert.equal(fx.stats().active,1);fx.dispose();assert.equal(root.children.length,0);
});

test('all four edges follow the same target-relative direction, independent of camera or sun-rig translations',()=>{
 const light=new T.DirectionalLight();
 light.position.set(6,12,10);light.target.position.set(1,0,-13);
 const axis=directionToSun(light);assert.deepEqual(axis,[5,12,23]);
 const ray=new T.Vector3(...axis).normalize();
 for(const hit of planJanusDaylight(M18.JANUS,axis,M18.SOLIDS.map(o=>({...o,h:o.h??(o.id?.startsWith('janus-paroi')?8.5:2.1)}))))for(const pane of hit.panes){
  for(let i=0;i<4;i++){
   const direction=new T.Vector3(...pane.source[i]).sub(new T.Vector3(...pane.footprint[i])).normalize();
   assert.ok(direction.distanceTo(ray)<1e-10);
  }
  assert.ok(pane.footprint.every(p=>Math.abs(p[2]-(M18.JANUS.zBack+.151))<1e-8),'surfaces on the rear wall, not the obstructed floor');
 }
 light.position.addScalar(30);light.target.position.addScalar(30);
 assert.deepEqual(directionToSun(light),axis);
});
