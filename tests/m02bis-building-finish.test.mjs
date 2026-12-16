import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {attachM02BuildingFinish,BUILDING_SECTIONS} from '../dist/m02bis-building-finish.js';

const ray=(root,p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(root,true);
function built(sector){
 const area=new T.Group();
 const root=attachM02BuildingFinish(T,area,sector);
 area.updateMatrixWorld(true);
 return {area,root};
}

test('the eight shells cover each authored subsection and stay within the polygon budget',()=>{
 let total=0;
 for(const [sector,parts] of Object.entries(BUILDING_SECTIONS)){
  const {area,root}=built(sector);
  assert.equal(root.parent,area);
  assert.deepEqual(root.children.map(o=>o.name).sort(),[...parts].sort());
  root.traverse(o=>{
   if(!o.isMesh)return;
   assert.equal(o.geometry.getAttribute('position').count,o.geometry.getAttribute('color').count);
   assert.ok(o.geometry.getAttribute('normal'));
   total+=o.geometry.index.count/3;
  });
  assert.ok(root.children.every(g=>g.children.length<=10));
 }
 assert.ok(total>17500&&total<25200,total);
});

test('shell architecture has physical overhead detail and attached walls, but leaves movement corridors free',async()=>{
 const routes={
  arrival:[[34.5,1.66,92],[-1,0,0],21.5],
  radio:[[34,1.66,89.30],[0,0,-1],6.82],
  market:[[10.8,1.50,92.01],[-1,0,0],36],
  street:[[0,1.60,72],[0,0,-1],101],
  transit:[[-5.0,1.60,-61.36],[0,0,-1],6.77],
  tower:[[0,1.53,-82.56],[0,0,-1],7.45],
  vault:[[-15,1.55,-88],[-1,0,0],16.2],
  dock:[[15,1.60,-90],[1,0,0],29.5]
 };
 for(const [id,[p,d,f]] of Object.entries(routes)){
  const {root}=built(id);
  assert.equal(ray(root,p,d,f).length,0,id);
 }
 const ceilings={
  arrival:[[20.16,1.7,87.05],3.24],
  radio:[[34,1.68,85.02],3.08],
  market:[[7.23,1.82,82.11],6.20],
  street:[[-6.44,1.72,53.42],3.39],
  transit:[[-5,1.72,-64.80],4.15],
  tower:[[0,1.72,-89.04],7.36],
  vault:[[-27,1.72,-89.23],5.42],
  dock:[[25.9,1.73,-91.82],9.74]
 };
 for(const [id,[p,limit]] of Object.entries(ceilings)){
  const {root,area}=built(id);
  if(id==='street'){
   const {GLTFLoader}=await import('../dist/vendor/addons/loaders/GLTFLoader.js');
   const {MeshoptDecoder}=await import('../dist/vendor/addons/libs/meshopt_decoder.module.js');
   const b=readFileSync(new URL('../dist/assets/m02bis/rue-et-poste-de-soins.glb',import.meta.url));
   const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
      .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
   area.add(scene);area.updateMatrixWorld(true);
  }
  assert.ok(ray(id==='street'?area:root,p,[0,1,0],limit-p[1]).length,id);
 }
 const {root:dock}=built('dock');
 assert.equal(ray(dock,[46.46,2.2,-90.04],[1,0,0],13).length,0,'tunnel');
 assert.ok(ray(dock,[54.86,2.39,-91.2],[0,0,-1],3).length,'wall liner');
});

test('care and radio carts block their own footprints but never erase an older checkpoint',async()=>{
 const {M02_SERVICE_FURNITURE,recoverM02ServicePosition}=await import('../dist/m02bis-service-furniture.js');
 const {canOccupy}=await import('../dist/m02bis-world.js');
 const {validateM02CampaignSave}=await import('../dist/m02-campaign-checkpoint.js');
 const can=(x,z)=>canOccupy(x,z,true,.27,true);
 for(const [id,stage] of [['clinic',2],['radio',5]]){
  const item=M02_SERVICE_FURNITURE[id];assert.equal(can(item.x,item.z),false,id);
  const old={version:1,hero:'ghju',x:item.x,z:item.z,y:0,yaw:.77,stage,seenIntro:true};
  const fixed=validateM02CampaignSave(old,'ghju');
  assert.ok(fixed&&can(fixed.x,fixed.z));assert.equal(fixed.stage,stage);assert.equal(fixed.yaw,old.yaw);
  assert.ok(Math.hypot(fixed.x-old.x,fixed.z-old.z)<.96);
  assert.deepEqual(recoverM02ServicePosition(fixed.x,fixed.z,can),{x:fixed.x,z:fixed.z});
 }
 for(const [x,z] of [[20,89.2],[20,85],[22,84.43],[34,89],[31.45,87.4],[32,82.8]])assert.ok(can(x,z),[x,z]);
});
