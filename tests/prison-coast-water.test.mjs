import test from 'node:test';
import assert from 'node:assert/strict';
import {prisonSeaWave} from '../dist/prison-coast-water.js';
test('coastal swell moves over time and along shore within bounded motion',()=>{
 const samples=[];
 for(let t=0;t<20;t+=.1)for(let x=-30;x<30;x+=3)for(let z=150;z<255;z+=7)samples.push(prisonSeaWave(x,z,t));
 assert.ok(Math.max(...samples)>.15);assert.ok(Math.min(...samples)<-.15);
 assert.ok(samples.every(x=>Number.isFinite(x)&&Math.abs(x)<=.172));
 assert.notEqual(prisonSeaWave(0,200,0),prisonSeaWave(0,200,2));
 assert.notEqual(prisonSeaWave(0,200,0),prisonSeaWave(8,200,0));
});
import * as Three from '../dist/vendor/three.webgpu.min.js';
import {createPrisonCoastWater} from '../dist/prison-coast-water.js';
test('authored sea and separate foam both move without an extra render pass',()=>{
 const T={...Three,TextureLoader:class{load(_path,success){success(new Three.Texture());}}};
 const scene=new T.Scene(),world=new T.Group(),sea=new T.Group();scene.background=new T.Color(0x070b10);sea.name='U_CoastalSea';world.add(sea);scene.add(world);
 const make=(name,y)=>{const g=new T.PlaneGeometry(10,10,5,5);g.rotateX(-Math.PI/2);g.translate(0,y,200);const m=new T.MeshStandardMaterial({color:0xffffff});m.name=name;const mesh=new T.Mesh(g,m);sea.add(mesh);return mesh;};
 const water=make('Coastal ocean',-32.72),foam=make('Sea foam',-32.60);const indoor=scene.background;
 const controller=createPrisonCoastWater(T,world,scene,{compact:true});
 controller.update(1,true);const w1=Array.from(water.geometry.attributes.position.array),f1=Array.from(foam.geometry.attributes.position.array);
 assert.notEqual(scene.background,indoor);
 controller.update(2,true);const w2=Array.from(water.geometry.attributes.position.array),f2=Array.from(foam.geometry.attributes.position.array);
 assert.notDeepEqual(w1,w2);assert.notDeepEqual(f1,f2);
 assert.ok(w2.filter((_,i)=>i%3===1).every(y=>Math.abs(y+32.72)<.18)); 
 assert.ok(f2.filter((_,i)=>i%3===1).every(y=>Math.abs(y+32.60)<.20));
 controller.update(3,false);assert.equal(scene.background,indoor);assert.deepEqual(w2,Array.from(water.geometry.attributes.position.array));
});
import {prisonBatchRange} from '../dist/prison-coast-water.js';
test('coastal prison silhouette and shelves remain visible, interior geometry still culled on phone',()=>{
 assert.ok(prisonBatchRange('D_Roof',true,true)>100);
 assert.ok(prisonBatchRange('P_Fortifications',true,true)>100);
 assert.ok(prisonBatchRange('R_CoastCliff_Upper',true,true)>100);
 assert.equal(prisonBatchRange('B_Detention',true,true),44);
 assert.equal(prisonBatchRange('R_CoastCliff_Upper',false,true),44);
});
import {prisonBatchVisible} from '../dist/prison-coast-water.js';
test('Blender distant LOD never overlaps original mesh',()=>{
 assert.equal(prisonBatchVisible('P_Fortifications',32,true,true,true),true);
 assert.equal(prisonBatchVisible('P_Fortifications_LOD',32,true,true,false),false);
 assert.equal(prisonBatchVisible('P_Fortifications',90,true,true,true),false);
 assert.equal(prisonBatchVisible('P_Fortifications_LOD',90,true,true,false),true);
 assert.equal(prisonBatchVisible('P_Fortifications_LOD',90,false,true,false),false);
});
test('distant cliff LOD activates earlier on the phone without affecting nearby rocks',()=>{
 assert.equal(prisonBatchVisible('R_CoastCliff_Upper',24,true,true,true),true);
 assert.equal(prisonBatchVisible('R_CoastCliff_Upper',50,true,true,true),false);
 assert.equal(prisonBatchVisible('R_CoastCliff_Upper_LOD',50,true,true,false),true);
});
