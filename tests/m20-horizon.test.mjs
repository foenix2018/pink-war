import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {readFileSync} from 'node:fs';
import {buildVeilleHorizon} from '../dist/m20-horizon.js';
import {dawnWeatherBeat} from '../dist/m20-dawn-cradle.js';
import {GROUND_GRID,groundSample,createTraversal} from '../dist/m20-layout.js';

test('the decorative skirt continues underneath all four map edges and is absent on gameplay land',()=>{
 const geometry=buildVeilleHorizon(T,{sample:groundSample,compact:true,edge:GROUND_GRID.max});
 const m=new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));
 const down=(x,z)=>new T.Raycaster(new T.Vector3(x,180,z),new T.Vector3(0,-1,0)).intersectObject(m);
 const motion=createTraversal();
 assert.equal(down(0,0).length,0);
 for(const [x,z] of [[191,15],[-191,19],[15,191],[19,-191],[14,-320]]){
  assert.ok(down(x,z).length>0);
  assert.equal(motion.surfaces(x,z).length,0);
 }
 const p=geometry.attributes.position;
 for(let i=0;i<176;i++)assert.ok(p.getY(i)<groundSample(p.getX(i),p.getZ(i))-2.8);
 assert.ok(geometry.index.count/3<=3600);
});
test('dawn follows the final quiet beat, never changes the stage or warms the combat sky',()=>{
 for(const elapsed of [0,14,27.999,28,40]){
  const a=dawnWeatherBeat({active:true,quiet:true,elapsed});
  assert.equal(a.active,elapsed>28);
 }
 assert.equal(dawnWeatherBeat({active:false,quiet:true,elapsed:41}).active,false);
 assert.equal(dawnWeatherBeat({active:true,quiet:false,elapsed:41}).active,false);
 assert.ok(dawnWeatherBeat({active:true,quiet:true,elapsed:42}).time>=7);
 assert.deepEqual(dawnWeatherBeat({}, {active:true,time:3}),{active:true,time:3});
});
test('the main sky follows the active camera before the dawn dome is repositioned',()=>{
 const art=readFileSync(new URL('../dist/m20-art.js',import.meta.url),'utf8');
 const render=art.slice(art.indexOf('update(t,dt,camera,player)'));
 assert.match(render,/if\(camera\)placeSkyDome\(sky,camera\)/);
 assert.ok(render.indexOf('placeSkyDome(sky,camera)')<render.indexOf('updateDawnWeather(weather,camera)'));
});
