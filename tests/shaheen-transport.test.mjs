import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.core.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {rigGoeland,spinGoeland,loadGoelandFlight} from '../dist/goeland.js';
import {installHangarGoeland} from '../dist/goeland-hangar.js';
import {rdPoint,RD_HANGAR} from '../dist/aegis-rd-layout.js';
import {extendRefugeLayout,createRefugeTraversal} from '../dist/aegis-refuge-layout.js';
import {installT01,T01_STATION} from '../dist/aegis-t01.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {moveInArena} from '../dist/game-logic.js';
const asset=file=>readFileSync(new URL('../dist/assets/aegis-rd/'+file+'.glb.gz',import.meta.url));
const parse=async file=>(await new GLTFLoader().parseAsync(Uint8Array.from(gunzipSync(asset(file))).buffer,'')).scene;
const bounds=o=>new T.Box3().setFromObject(o,true);
const position=o=>o.getWorldPosition(new T.Vector3());
function original(){
 const group=new T.Group();
 const model=new T.Mesh();model.name='12_|_GOÉLAND_|_peint';group.add(model);
 return {group,model};
}
test('Shaheen • maillage Blender autonome, quatre axes, seuil et sièges',async()=>{
 const rig=rigGoeland(await parse('goeland'));
 const {root,rotors,ramp}=rig;
 assert.ok(asset('goeland').length<900000);
 const size=bounds(root).getSize(new T.Vector3());
 assert.ok(size.x>13.3&&size.x<13.5&&size.z>9&&size.z<9.2&&size.y>2.9);
 assert.equal(root.children.filter(o=>o.name.startsWith('Assise_')).length,14);
 assert.equal(rig.hold.visible,false);
 const centers=rotors.map(position),hinge=position(ramp);
 rig.spin(.7);
 assert.deepEqual(rotors.map(o=>o.rotation.y),[.7,-.7,-.7,.7]);
 for(const [i,o] of rotors.entries())assert.ok(position(o).distanceTo(centers[i])<1e-6);
 for(const u of [.1,.4,.7,1]){
  rig.open(u);assert.ok(position(ramp).distanceTo(hinge)<1e-6);
 }
 assert.equal(rig.hold.visible,true);
 assert.ok(Math.abs(bounds(ramp).min.y)<.012);
 assert.ok(bounds(ramp).max.x>7.5);
 rig.open(0);assert.ok(bounds(ramp).max.x<6.45);
});
test('Shaheen • substitution atomique, dégagement de la porte et de la voie centrale',async()=>{
 const {model,group}=original();assert.equal(installHangarGoeland(group,null),null);
 assert.ok(group.children.includes(model));
 const rig=rigGoeland(await parse('goeland')),apron=await parse('hangar-02');
 const stand=installHangarGoeland(group,rig,apron);group.updateMatrixWorld(true);
 assert.ok(!group.children.includes(model));assert.ok(!group.getObjectByName('Hangar_02'),'l’ancien panneau du sas est retiré');
 assert.ok(bounds(rig.root).max.x<-3);
 assert.ok(bounds(rig.ramp).max.z<RD_HANGAR.z-RD_HANGAR.depth/2-.65);
 assert.ok(Math.abs(bounds(rig.ramp).min.y)<.015);
 stand.update({x:0,z:13},false);assert.equal(rig.root.visible,false);
 stand.update({x:-9,z:38.6},false);assert.equal(rig.hold.visible,true);
 const layout=extendRefugeLayout({stations:[],rooms:[],doors:[],colliders:[]});
 stand.install(layout);installT01(layout);
 assert.ok(!layout.colliders.some(o=>o.id==='rd-hangar-cradle'));
 const nav=createHideoutNavigation(layout),tr=createRefugeTraversal();
 assert.ok(nav.clear(rdPoint(0,20.6),rdPoint(0,59)));
 for(const [x,z] of [[-9,53.8],[-9,48],[-9,43.45],[-6.5,51.98],[-11.6,45.22]]){
  const q=rdPoint(x,z);assert.equal(nav.free(q.x,q.z,q.y),false,JSON.stringify(q));
 }
 const route=[rdPoint(0,40),rdPoint(-9,39.6),rdPoint(-13.5,47),rdPoint(-13.5,53.5),rdPoint(-9,57),rdPoint(-4.3,52),T01_STATION,rdPoint(0,40)];
 const p={...route[0],worldCanWalk:tr.canWalk,worldBounds:tr.bounds};
 for(const target of route.slice(1)){
  const path=nav.path(p,target);assert.ok(path?.length,JSON.stringify(target));
  for(const q of path){
   const count=Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/.06);
   for(let i=0;i<count;i++)moveInArena(p,(q.x-p.x)/(count-i),(q.z-p.z)/(count-i),.55,layout.colliders);
  }
  assert.ok(Math.hypot(p.x-target.x,p.z-target.z)<.15,JSON.stringify({p,target}));
 }
});
test('Shaheen • le vol conserve son harnais et ses repères, y compris si le GLB est absent',async t=>{
 const bytes=asset('goeland');
 for(const available of [true,false]){
  const harness=new T.Group(),group=new T.Group(),body=new T.Group(),rotor=new T.Group();
  group.add(harness,body,rotor);
  const zone={pieces:new Map([['harnais',harness],['rotor-1',rotor]]),group,box:new T.Box3()};
  t.mock.method(globalThis,'fetch',async()=>available?new Response(bytes):new Response(null,{status:404}));
  if(!available)t.mock.method(console,'warn',()=>{});
  const result=await loadGoelandFlight(T,{zone:async name=>{assert.equal(name,'drone');return zone;}});
  assert.equal(result,zone);assert.equal(result.pieces.get('harnais'),harness);
  assert.equal(harness.parent,group);assert.equal(group.children.includes(body),!available);
  spinGoeland(result,.32);
  if(available){
   assert.equal(result.goeland.hold.visible,false);
   assert.equal(result.goeland.rotors[0].rotation.y,.32);
   assert.ok(Math.abs(position(result.goeland.root.getObjectByName('Treuil')).y-.1)<.001);
   assert.ok(result.triangles<80000);
  }else assert.equal(rotor.rotation.y,.32);
  t.mock.restoreAll();
 }
});
