import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {INFIRMARY,m12InfirmaryColliders} from '../dist/m12-infirmary-plan.js';
import {createM12Infirmary,INFIRMARY_MODEL} from '../dist/m12-infirmary.js';
import {buildCollisions,createTraversal} from '../dist/m12-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
const material=()=>({steel:new T.MeshStandardMaterial(),rubber:new T.MeshStandardMaterial()});

test('Blender worktop rests on the deck below the window; both fixtures mount to the ceiling',async()=>{
 const root=new T.Group(),mats=material(),model=createM12Infirmary(T,root,mats,{fetchImpl:async()=>new Response(await readFile(INFIRMARY_MODEL))});
 await model.ready;
 const stats=model.stats();assert.equal(stats.mode,'blender');assert.equal(stats.batches,4);assert.ok(stats.triangles<=2950&&stats.bytes<43000);
 const {x,y,z,console:c,lights}=INFIRMARY;root.updateMatrixWorld(true);
 const ray=(p,d,dist)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,dist).intersectObject(model.group,true);
 const hit=ray([x,y+1.12,z+c.v+.15],[0,-1,0],.25)[0];
 assert.ok(hit&&Math.abs(hit.point.y-(y+.987))<.007);
 for(const l of lights){
  assert.ok(ray([x+l.u+.053,y+2.90,z+l.v],[0,1,0],.3).some(h=>h.object.material.isMeshBasicMaterial));
 }
 assert.ok(ray([x+2.34,y+.6,z-1.955],[0,0,-1],.25).length);
 const meshes=new T.Box3().setFromObject(model.group);
 assert.ok(meshes.min.y>=y && meshes.max.y<y+3.168);
 model.dispose();assert.equal(root.children.length,0);
});

test('an actual player can enter and reach both beds without crossing the rear cabinet',()=>{
 const {x,y,z,console:c}=INFIRMARY,obstacles=buildCollisions();
 const cabinet=m12InfirmaryColliders()[0];assert.ok(obstacles.some(o=>o.kind===cabinet.kind&&o.x===cabinet.x&&o.z===cabinet.z));
 const g=new ArenaGame(obstacles,()=>.5,createTraversal());
 g.nextWave=Infinity;Object.assign(g.player,{x,y,z:z+3.2,elevation:y,grounded:true});
 const walk=(dx,dz)=>{
  for(let n=0;n<300;n++){
   const ux=dx-g.player.x,uz=dz-g.player.z;
   if(Math.hypot(ux,uz)<.13)return true;
   g.step(1/60,{yaw:Math.atan2(-ux,-uz),z:-.55});
  }
  return false;
 };
 assert.ok(walk(x,z+.20),'doorway is clear');assert.ok(walk(x-1.10,z-.7),'left cot remains reachable');
 assert.ok(walk(x+1.10,z-.7),'right cot remains reachable');assert.ok(walk(x,z-1.13),'front of cabinet is reachable');
 assert.equal(walk(x,z+c.v),false,'player cannot cross the new furniture');
 assert.ok(g.player.z>z+c.v+c.d/2);
});

test('fallback still places a cabinet and two connected sources when the asset is unavailable',async()=>{
 const root=new T.Group(),model=createM12Infirmary(T,root,material(),{fetchImpl:async()=>new Response(null,{status:404})});
 await model.ready;
 assert.equal(model.stats().mode,'native');assert.equal(model.group.children.filter(o=>o.material.isMeshBasicMaterial).length,2);
 model.dispose();
});
