import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MEDICAL_CASES,MEDICAL_BAY} from '../dist/m07-medical-bay-spec.js';
import {m07ClinicDoorState} from '../dist/m07-clinic-finish.js';
import {m07LandingApronPlan,buildM07LandingApron} from '../dist/m07-landing-apron.js';
import {terrainHeight} from '../dist/foret.js';

test('Blender scanner keeps more than a metre behind the opening and clears the swept door',async()=>{
 const b=readFileSync(new URL('../dist/assets/m07-blender/veille-tdm07.glb',import.meta.url));
 const m=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const slot=MEDICAL_CASES[0];m.scene.position.set(slot.x,3.839,slot.z);m.scene.updateMatrixWorld(true);
 const scanner=new T.Box3().setFromObject(m.scene,true),distance=MEDICAL_BAY.z2-scanner.max.z;
 assert.ok(distance>=1.10&&distance<=1.13);
 const door=m07ClinicDoorState(3.8);
 for(let i=0;i<80;i++){
  for(const panel of door.boxes){
   assert.ok(panel.z-panel.hz-scanner.max.z>1.3);
   const p=new T.Box3(new T.Vector3(panel.x-panel.hx,panel.y,panel.z-panel.hz),
     new T.Vector3(panel.x+panel.hx,panel.y+panel.height,panel.z+panel.hz));
   assert.ok(!scanner.intersectsBox(p));
  }
  door.update(1/60,{x:i<40?75:70,z:i<40?-6:2});
 }
});
test('the restored apron is flush with the combat area and uses four static batches',async()=>{
 const scene=new T.Scene(),loader={load(u,ok){ok(new T.DataTexture(new Uint8Array([0,0,0,255]),1,1));}};
 const p=m07LandingApronPlan(),a=buildM07LandingApron(T,scene,terrainHeight,{low:true,loader});
 assert.equal(await a.ready,true);assert.equal(a.stats.draws,4);
 assert.equal(p.beacons.length,6);assert.equal(p.grates.length,15);
 assert.ok(a.stats.triangles<4400);
 assert.ok(statSync(new URL('../dist/assets/m07-cour/dalle-veille.webp',import.meta.url)).size<120_000);
 for(const child of a.root.children){
  const pos=child.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
   const h=terrainHeight(pos.getX(i),pos.getZ(i)),diff=pos.getY(i)-h;
   assert.ok(diff>-.01&&diff<.084);
  }
  assert.ok(child.geometry.index.count>0);
 }
});
