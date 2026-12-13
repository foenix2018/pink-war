import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {isGroundShadowCaster,softShadowPose,createSoftShadowCoverage} from '../dist/soft-shadow-coverage.js';
import {setShadowsEnabled} from '../dist/shadow-options.js';

const light={x:-3,y:7,z:2,directional:true,power:2};
const prop={x:1,y:0,z:0,hx:.9,hz:.43,height:1.9,kind:'cabinet'};
const floor=(x,z,max)=>max<-.005?-100:0;
test('solid objects follow light direction; decals, passages and water are not caster boxes',()=>{
 assert.ok(isGroundShadowCaster(prop));
 for(const kind of ['phased portal','floor','dalle','verre','fence','water'])assert.equal(isGroundShadowCaster({...prop,kind}),false);
 const a=softShadowPose(prop,floor,[light]),b=softShadowPose(prop,floor,[{...light,x:3,z:-2}]);
 assert.ok(a.x>prop.x&&a.z<prop.z&&b.x<prop.x&&b.z>prop.z);
 const task=softShadowPose(prop,floor,[light,{x:4,y:5,z:0,power:2,range:8}]);
 assert.ok(task.x<prop.x);
 assert.equal(softShadowPose({...prop,z:2},()=>-100,[light]),null);
});
test('ground-relative colliders attach on sloped terrain, and casts at a deck edge shrink or vanish',()=>{
 const terrain=(x,z)=>3.2+x*.05-z*.025;
 const pose=softShadowPose({...prop,shadowTerrain:true},terrain,[light]);
 assert.ok(pose.y>3.1&&pose.y<3.5&&Math.abs(pose.tiltX-.05)<.002);
 const edge=(x,z,max)=>Math.abs(z)<.22?floor(x,z,max):-65;
 const a=softShadowPose(prop,edge,[]);
 assert.ok(a===null||a.d<.5);
 assert.equal(softShadowPose({...prop,y:12},floor,[],{actor:true}),null);
});
test('two capped pools cover structures and actors, clear when disabled and repopulate on enable',()=>{
 const scene=new T.Scene(),ally=new T.Group();
 ally.position.set(1,0,2);ally.userData.shadowActor={scale:.85};scene.add(ally);scene.updateMatrixWorld(true);
 setShadowsEnabled(false);
 const shadows=createSoftShadowCoverage(T,scene,{compact:true});
 const game={time:1,player:{x:0,z:0,elevation:0},enemies:[{x:2,z:0,hp:3,elevation:0},{x:0,z:0,hp:0},{x:4,z:0,hp:2,elevation:3}],obstacles:Array.from({length:92},(_,i)=>({...prop,x:i%10,z:Math.floor(i/10)})),surfaceHeight:(x,z,t,max)=>floor(x,z,max)};
 shadows.update(game);assert.equal(shadows.stats().pools,0);
 setShadowsEnabled(true);shadows.update(game);
 const state=shadows.stats();assert.equal(state.pools,2);assert.equal(state.staticCasters,62);assert.equal(state.actors,4);assert.equal(state.shadowPasses,0);
 let staticPool=scene.getObjectByName('Ombres de contact / décor unifié');
 assert.equal(staticPool.count,62);
 game.time+=.1;shadows.update(game);assert.equal(shadows.stats().staticBuilds,state.staticBuilds);
 setShadowsEnabled(false);shadows.update(game);assert.equal(staticPool.count,0);assert.equal(staticPool.visible,false);
 setShadowsEnabled(true);shadows.update(game);assert.equal(staticPool.count,62);
 shadows.dispose();assert.equal(scene.children.length,1);
});
for(const n of [4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20]){
 test('campaign layout '+n+': real casters receive terrain-compatible shadows',async()=>{
  const level=await import('../dist/'+(n===5?'ligne9':'m'+String(n).padStart(2,'0'))+'-layout.js');
  const terrain=level.createTraversal(),supported=(x,z,max)=>terrain.height(x,z,0,max);
  const props=level.buildCollisions().filter(isGroundShadowCaster);
  assert.ok(props.some(b=>softShadowPose(b,supported,[light])));
 });
}
test('the 20 gameplay entries and extra modes use the shared coverage rather than another graphics option',async()=>{
 const {readFile}=await import('node:fs/promises');
 const paths=['m01bis-play','m02bis-play','niveau3','niveau4','ligne9',...Array.from({length:15},(_,i)=>'niveau'+(i+6))];
 assert.equal(paths.length,20);
 for(const name of paths){
  const code=await readFile(new URL('../dist/'+name+'.js',import.meta.url),'utf8');
  if(name.startsWith('m0')){
   assert.match(code,/createShadowControl\(/,name);
   assert.match(code,/shadowCoverage\.update\(shadowScene\)/,name);
  }else{
   assert.match(code,/createArmorFeedback\(/,name);
   assert.match(code,/(?:armorFx|armor)\??\.update\(game,dt\)/,name);
  }
 }
 const game=await readFile(new URL('../dist/game.js',import.meta.url),'utf8');
 const refuge=await readFile(new URL('../dist/planque.js',import.meta.url),'utf8');
 assert.match(game,/armorFeedback\(\)\.update\(game,dt\)/);
 assert.match(refuge,/if\(firstFrameDone\)refugeShadowCoverage\?\.update/);
});
