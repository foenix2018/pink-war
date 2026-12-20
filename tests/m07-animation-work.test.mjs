import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
const source=readFileSync(new URL('../dist/foret.js',import.meta.url),'utf8');

test('patrol probe paths are exact with one terrain evaluation per drone, not per frame',()=>{
 const scene=new T.Scene();let samples=0;
 const expr=(x,z)=>Math.sin(x*.03)+Math.cos(z*.07);
 const code=source.slice(source.indexOf('function probes(scene)'),source.indexOf('// Dust and ash'));
 const drones=new Function('T','scene','terrainHeight',code+'return probes(scene);')(T,scene,(x,z)=>{samples++;return expr(x,z);});
 const setup=[[0,20,38,24,.11],[-30,-30,26,28,-.14],[35,-40,20,30,.17]];
 for(let i=0;i<60;i++){
  const t=i*.093;drones.update(t);
  scene.children.forEach((g,j)=>{
   const [cx,cz,r,h,sp]=setup[j],a=cx+t*sp;
   assert.deepEqual(g.position.toArray(),[cx+Math.cos(a)*r,expr(cx,cz)+h+Math.sin(t*1.3+cx)*.6,cz+Math.sin(a)*r]);
   assert.equal(g.rotation.y,-a+(sp>0?0:Math.PI));
  });
 }
 assert.equal(samples,3);
});

test('both dust densities retain the original Float32 positions exactly',()=>{
 const code=source.slice(source.indexOf('function motes(scene, count)'),source.indexOf('// ---------------------------------------------------------------- Player'));
 for(const count of [120,260]){
  const randomSeed=i=>(Math.sin(i*12.32)*41359.1)%1;
  let index=0;
  const scene=new T.Scene();
  const dust=new Function('T','scene','count','rng',code+'return motes(scene,count);')(T,scene,count,()=>()=>randomSeed(index++));
  const seeds=Float32Array.from({length:count},(_,i)=>randomSeed(i));
  for(const time of [0,.025,1.3,8.2,1004.22]){
   const p={x:14-time*.1,y:3+time*.02,z:12-time*.4};dust.update(time,p);
   const expected=new Float32Array(count*3);
   seeds.forEach((s,i)=>{const a=s*977;expected[i*3]=p.x+((a*13.1+time*.3)%24)-12;
     expected[i*3+1]=p.y+((s*7+time*.08*(s+.3))%6);expected[i*3+2]=p.z+((a*7.7+time*.2)%24)-12;});
   assert.deepEqual(scene.children[0].geometry.attributes.position.array,expected);
  }
 }
});
