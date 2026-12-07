import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {AEGIS_FEATURED_CAST,createAegisFeaturedCast,featuredCastInRange} from '../dist/aegis-featured-cast.js';
import {REFUGE_STAFF} from '../dist/aegis-refuge-layout.js';

const asset=spec=>{
 const gzip=readFileSync(new URL('../dist/assets/aegis-cast/'+spec.asset+'.glb.gz',import.meta.url));
 const raw=gunzipSync(gzip), size=raw.readUInt32LE(12);
 assert.ok(gzip.length<800_000);
 assert.ok(raw.length===spec.bytes&&raw.readUInt32LE(8)===raw.length);
 assert.equal(raw.toString('ascii',0,4),'glTF');
 return JSON.parse(raw.toString('utf8',20,20+size));
};
test('two distinct lightweight, clothed models with bones, facial detail and their own idle pose',()=>{
 const [voss,tech]=Object.values(AEGIS_FEATURED_CAST).map(asset);
 for(const d of [voss,tech]){
  const rig=d.skins[0];assert.ok(rig.joints.length>=20&&rig.joints.length<=30);
  for(const name of ['Hips','Head','LeftForeArm','RightForeArm'])assert.ok(rig.joints.some(i=>d.nodes[i].name===name));
  const parts=d.meshes.flatMap(m=>m.primitives);
  assert.ok(parts.every(p=>Number.isInteger(p.attributes.JOINTS_0)&&Number.isInteger(p.attributes.WEIGHTS_0)));
  const triangles=parts.reduce((n,p)=>n+d.accessors[p.indices].count/3,0);
  assert.ok(triangles>=15_000&&triangles<24_000);
  assert.ok(d.animations.some(a=>a.name==='Idle'&&a.channels.length>10));
 }
 assert.notDeepEqual(voss.accessors,tech.accessors);
 assert.ok(voss.materials.some(m=>m.name==='Hair'));
 assert.ok(tech.materials.some(m=>m.name==='Cargo pants'));
});
test('refuge cast is on demand, floor-aware and never swaps the other character or a distant NPC',async()=>{
 const root=new T.Group(),called=[];
 const staff=REFUGE_STAFF, at=staff.find(p=>p.id==='briefing-officer');
 const player={x:at.x,z:at.z,elevation:at.y};
 const near={...player,x:player.x+2},far={...player,x:player.x+40};
 const load=async spec=>{
  called.push(spec.asset);
  const scene=new T.Group();
  scene.add(Object.assign(new T.Bone(),{name:'Hips'}),Object.assign(new T.Bone(),{name:'Head'}));
  const object=new T.Mesh(new T.BoxGeometry(.4,1.8,.4),new T.MeshStandardMaterial());
  object.position.y=.9;scene.add(object);
  return {scene,animations:[new T.AnimationClip('Idle',2,[new T.NumberKeyframeTrack('Head.rotation[y]',[0,2],[0,.1])])]};
 };
 const world=createAegisFeaturedCast(T,root,{staff,low:true,load});
 assert.equal(featuredCastInRange(at,{...near,elevation:near.elevation+3},true),false);
 world.update(0,far);await new Promise(r=>setImmediate(r));assert.deepEqual(called,[]);
 world.update(0,near);world.update(.1,near);await new Promise(r=>setImmediate(r));world.update(.3,near);
 assert.deepEqual(called,['mara-voss']);assert.equal(world.visible('briefing-officer'),true);
 assert.equal(world.visible('logistics-operator'),false);
 assert.equal(root.children.length,1);assert.equal(root.children[0].position.y,at.y);
 world.update(.4,far);assert.equal(world.visible('briefing-officer'),false);
 world.dispose();assert.equal(root.children.length,0);
});

test('both posts survive transient asset failures and only retry while nearby',async()=>{
 const {createRefugeLife,REFUGE_CROWD_STAFF,AEGIS_EXTRA_SEATS}=await import('../dist/aegis-refuge-life.js');
 const flush=()=>new Promise(r=>setImmediate(r));
 const root=new T.Group(),attempts=new Map();
 let packAttempts=0;
 const space=createRefugeLife(T,root,{low:true,
  loadCrowd:async key=>{
   assert.equal(key,'planque');if(++packAttempts===1)throw Error('offline crowd');
   const scene=new T.Group();
   for(const id of [...Object.values(REFUGE_CROWD_STAFF),...AEGIS_EXTRA_SEATS.map(a=>a.variant)]){
    const body=new T.Group();body.name=id;scene.add(body);
    for(const k of ['Pelvis','Chest','Head','UpperL','UpperR','ElbowL','ElbowR','ThighL','ThighR','KneeL','KneeR','FootL','FootR']){
     body.add(Object.assign(new T.Group(),{name:id+'_'+k}));
    }
   }
   return {scene};
  },
  loadFeatured:async spec=>{
   const n=(attempts.get(spec.asset)??0)+1;attempts.set(spec.asset,n);
   if(n===1||spec.asset==='technicien-aegis')throw Error('offline '+spec.asset);
   const scene=new T.Group();
   scene.add(Object.assign(new T.Bone(),{name:'Hips'}),Object.assign(new T.Bone(),{name:'Head'}));
   const mesh=new T.Mesh(new T.BoxGeometry(.4,1.8,.4),new T.MeshStandardMaterial());mesh.position.y=.9;scene.add(mesh);
   return{scene,animations:[new T.AnimationClip('Idle',2,[new T.NumberKeyframeTrack('Head.rotation[y]',[0,2],[0,.1])])]};
  }
 });
 const at=id=>{const p=REFUGE_STAFF.find(s=>s.id===id);return {x:p.x,z:p.z,elevation:p.y};};
 const mara=at('briefing-officer'),tech=at('logistics-operator'),far={x:1000,z:1000,elevation:0};
 assert.equal(packAttempts,0);
 space.update(1,mara);await flush();
 space.update(4,far);await flush();assert.equal(packAttempts,2);assert.equal(attempts.get('mara-voss'),1);
 assert.equal(space.stats().cast,14);
 space.update(4.1,mara);
 const reserve=root.getObjectByName('AEGIS / briefing-officer / secours');
 assert.equal(reserve.visible,true);assert.equal(root.getObjectByName('AEGIS / Mara Voss'),undefined);
 await flush();space.update(4.2,mara);
 assert.equal(reserve.visible,false);assert.equal(root.getObjectByName('AEGIS / Mara Voss').visible,true);
 space.update(4.3,tech);await flush();space.update(4.4,tech);
 const reserve2=root.getObjectByName('AEGIS / logistics-operator / secours');
 assert.equal(reserve2.visible,true);assert.equal(attempts.get('technicien-aegis'),1);
 space.update(8,tech);await flush();space.update(20,tech);
 assert.equal(reserve2.visible,true);assert.equal(attempts.get('technicien-aegis'),2);
 space.update(21,far);assert.equal(reserve2.visible,false);
 space.dispose();assert.equal(root.children.length,0);
});
