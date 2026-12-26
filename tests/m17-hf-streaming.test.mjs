import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.core.min.js';
import {releaseM17ColdCache} from '../dist/m17-cold-cache.js';
import {createArrivalModelBudget} from '../dist/m17-arrival-model-budget.js';
import {SOURCES,mix,AUDIO_FILES} from '../dist/m17-acoustics.js';
function makeMap(){const t=new T.DataTexture(new Uint8Array(16*16*4),16,16);return t;}
test('cold cache releases only unloaded maps and materials, including live custom depth and cloned patina',()=>{
 const scene=new T.Scene(),group=new T.Group();scene.add(group);
 const live=makeMap(),unused=makeMap(),depthMap=makeMap(),shaderMap=makeMap(),coldPatinaMap=makeMap(),sky=makeMap();
 const base=new T.MeshStandardMaterial({map:live}),layer=base.clone(),dead=new T.MeshStandardMaterial({map:unused}),deadLayer=new T.MeshStandardMaterial({map:coldPatinaMap});
 const mesh=new T.Mesh(new T.BoxGeometry(),layer);mesh.customDepthMaterial=new T.MeshDepthMaterial({alphaMap:depthMap});group.add(mesh);
 const shader=new T.ShaderMaterial({uniforms:{map:{value:shaderMap}}});
 group.add(new T.Mesh(new T.BoxGeometry(),shader));scene.background=sky;
 const matCache=new Map([['base',base],['dead',dead]]),patinaMaterials=new Map([[base,layer],[dead,deadLayer]]);
 const texCache=new Map(Object.entries({live,unused,depthMap,shaderMap,coldPatinaMap,sky}));const textures=[...texCache.values()];
 let gone=[];for(const [k,v] of texCache)v.addEventListener('dispose',()=>gone.push(k));
 const result=releaseM17ColdCache({root:scene,matCache,patinaMaterials,texCache,textures});
 assert.deepEqual(gone.sort(),['coldPatinaMap','unused']);assert.deepEqual(result,{mats:2,maps:2,texels:512});
 assert.equal(matCache.get('base'),base);assert.equal(patinaMaterials.get(base),layer);
 assert.deepEqual([...texCache.keys()],['live','depthMap','shaderMap','sky']);assert.equal(textures.length,4);
 // Return to the old zone with new factory objects; active map refs survive another sweep.
 const restored=makeMap(),m=new T.MeshStandardMaterial({map:restored});matCache.set('dead',m);texCache.set('unused',restored);textures.push(restored);
 const old=new T.Mesh(new T.BoxGeometry(),m);scene.add(old);
 assert.deepEqual(releaseM17ColdCache({root:scene,matCache,patinaMaterials,texCache,textures}),{mats:0,maps:0,texels:0});
 assert.equal(texCache.get('unused'),restored);
});
test('existing Brute arrival model still prebuilds and is reused without a live build',()=>{
 let made=0,discarded=0,t=0;const b=createArrivalModelBudget(u=>({form:u.form,id:++made}),()=>discarded++,{clock:()=>++t});
 const brute={form:'brute',arrivalPending:true,arrivalVisible:false,hp:100};
 b.begin();b.prepare([brute]);b.end();assert.equal(b.stats().ready,1);
 b.begin();brute.arrivalVisible=true;assert.equal(b.take(brute).form,'brute');b.end();
 assert.equal(b.stats().earlyHits,1);assert.equal(b.stats().liveBuilt,0);assert.equal(discarded,0);
});
test('server sounds remain tied to existing S4 mission state and two-voice cap',()=>{
 assert.ok(SOURCES.length>0);const s=SOURCES[0];assert.equal(s.kind,'server');assert.deepEqual(s.on,['s4-0']);
 assert.match(AUDIO_FILES.server,/server-rack-loop.mp3/);
 const player={x:s.x,z:s.z,elevation:s.y-1.55};
 assert.equal(mix(player,0,{done:[]}).sources.length,0);
 const active=mix(player,0,{done:['s4-0']}).sources;assert.ok(active.length<=2);assert.ok(active.some(x=>x.id===s.id));
});
