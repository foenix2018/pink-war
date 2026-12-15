import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {attachJanusGuards} from '../dist/m08-augmented-guards.js';
test('the three fitted human rigs bend their knees toward their toes at any map yaw',async()=>{
 const original={fetch:globalThis.fetch,self:globalThis.self,createImageBitmap:globalThis.createImageBitmap};
 globalThis.self=globalThis;
 globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}}); // material maps are not rendered in this geometry test
 globalThis.fetch=async (url,options)=>{
  if(String(url).startsWith('file:')){const f=new URL(url);f.search='';return new Response(await readFile(f));}
  return original.fetch(url,options);
 };
 try{
  for(const [x,z,yaw] of [[14.5,-29,4.3794226],[-36,63,1.9],[0,0,Math.PI]]){
   const scene=new T.Scene(),policy={plan:p=>({home:p,kind:'poste'}),visible:()=>true};
   const stations=Array.from({length:3},(_,i)=>({id:'guard-'+i,x:x+i,y:.134,z,zoning:'test',yaw,duty:'veille',role:'vigie',phase:i*3,weapon:'VIGIE-8'}));
   const guards=attachJanusGuards(T,scene,[],{stations,policy});
   try{
    assert.ok(await guards.ready,guards.stats().error);
    for(let frame=0;frame<24;frame++){
     guards.update(frame/10,{x,y:.134,z});
     for(let i=1;i<=3;i++){
      const rig=scene.getObjectByName('NOX-Rig-'+i);
      for(const side of ['Left','Right']){
       const get=k=>{let b;rig.traverse(o=>{if(o.isBone&&new RegExp('^mixamorig:?'+side+k+'(?:_?\\d+)?$').test(o.userData.name??o.name))b=o});
        return rig.worldToLocal(b.getWorldPosition(new T.Vector3()));};
       const h=get('UpLeg'),k=get('Leg'),f=get('Foot'),toe=get('ToeBase');
       const line=f.clone().sub(h).normalize(),delta=k.clone().sub(h);
       const ahead=delta.clone().addScaledVector(line,-delta.dot(line)).dot(toe.clone().sub(f).setY(0).normalize());
       const bend=k.clone().sub(h).angleTo(f.clone().sub(k))*180/Math.PI;
       assert.ok(ahead>.015,`rearward knee at ${x},${z},${yaw}: ${ahead}`);
       assert.ok(bend>=4&&bend<32,`unnatural standing knee: ${bend}°`);
       assert.ok(f.y>.083&&f.y<.14,`ankle out of ground contact range: ${f.y}`);
      }
     }
    }
   }finally{guards.dispose();}
  }
 }finally{for(const [k,v] of Object.entries(original))if(v===undefined)delete globalThis[k];else globalThis[k]=v;}
});
test('the official entrypoint of each of the 20 levels reaches the revised guard pose',async()=>{
 const entries={1:['niveau1bis','m01bis-play'],2:['niveau2','m02bis-play'],5:['ligne9','ligne9'],7:['foret','niveau7']};
 for(let i=1;i<=20;i++){
  const [html,js]=entries[i]??[`niveau${i}`,`niveau${i}`];
  const body=await readFile(new URL(`../dist/${html}.html`,import.meta.url),'utf8');
  assert.match(body,new RegExp(`\\./${js}\\.js\\?v=[^"' ]+-jambes-1-equipement-5-renforts`),`stale module for level ${i}`);
  const route=await readFile(new URL(`../dist/${js}.js`,import.meta.url),'utf8');
  const next=i===2?'m02-ordre-guards.js?v=7':i===8?'m08-art.js?v=janus-augmented-guards-19':'campaign-human-guards.js?v=7';
  assert.ok(route.includes(next),`stale guard module for level ${i}`);
  const guard=await readFile(new URL(`../dist/${next.split('?')[0]}`,import.meta.url),'utf8');
  assert.ok(guard.includes('m08-augmented-guards.js?v=human-roster-6'),`stale guard pose for level ${i}`);
 }
});
test('all three models have two articulated gloves and no stock palm faces under them',async()=>{
 const original={fetch:globalThis.fetch,self:globalThis.self,createImageBitmap:globalThis.createImageBitmap};
 globalThis.self=globalThis;
 globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});
 globalThis.fetch=async (url,options)=>{
  if(String(url).startsWith('file:')){const f=new URL(url);f.search='';return new Response(await readFile(f));}
  return original.fetch(url,options);
 };
 try{
  const scene=new T.Scene(),policy={plan:p=>({home:p,kind:'poste'}),visible:()=>true};
  const stations=Array.from({length:3},(_,i)=>({id:'guard-'+i,x:i*2,y:.134,z:0,yaw:4.3794226,duty:i===2?'console':'veille',role:'vigie',phase:i*3,weapon:i===0?'VIGIE-8':'NOD-2'}));
  const guards=attachJanusGuards(T,scene,[],{stations,policy});
  try{
   assert.ok(await guards.ready,guards.stats().error);
   guards.setView({});guards.update(6.6,{x:2,y:.134,z:0});
   for(const [i,count] of [4682,4733,4136].entries()){
    const root=scene.getObjectByName('NOX-Rig-'+(i+1)), hands=[];
    root.traverse(o=>{if(o.name.startsWith('ORDRE – gant'))hands.push(o);});
    assert.equal(hands.length,2);
    const boots=root.getObjectByName('Rangers Shadow Unit · ORDRE');
    assert.ok(boots.isSkinnedMesh);
    assert.equal(boots.skeleton.bones.length,4);
    assert.ok(Math.abs(boots.geometry.boundingBox.min.y-.003)<.00001);
    const detail=boots.userData.detailBudget;
    assert.equal(detail.near/3,5688);
    assert.ok(detail.far<detail.near*.6);
    boots.userData.setNearDetail(false);assert.equal(boots.geometry.drawRange.count,detail.far);
    boots.userData.setNearDetail(true);assert.equal(boots.geometry.drawRange.count,detail.near);
    for(const g of hands)assert.equal(g.userData.guardWristBridge.mesh.parent,root);

    let stock;root.traverse(o=>{if(o.isSkinnedMesh&&o.name.startsWith('Visage'))stock=o;});
    assert.ok(stock.geometry.index.count<3*count);
    assert.ok(stock.geometry.index.count>3*(count-650));
    for(const g of hands){
     assert.equal(g.userData.digitBones.length,5);
     const side=g.name.endsWith('gauche')?'Left':'Right';
     const joint=root.getObjectByProperty('isBone',true);
     let wrist;
     joint.traverse(o=>{if(new RegExp('^mixamorig:?'+side+'Hand(?:_?\\d+)?$').test(o.userData.name??o.name))wrist=o;});
     assert.ok(wrist);
     const palm=g.localToWorld(g.userData.rlh.position.clone());
     assert.ok(palm.distanceTo(wrist.getWorldPosition(new T.Vector3()))<.028,`glove cuff drift ${i} ${side}`);
    }
   }
  }finally{guards.dispose();}
 }finally{for(const [k,v] of Object.entries(original))if(v===undefined)delete globalThis[k];else globalThis[k]=v;}
});
test('a single continuous fabric mesh follows the elbow and overlaps the visible glove',async()=>{
 const {makeGuardWristBridge}=await import('../dist/m08-guard-wrists.js');
 const rig=new T.Group(),arm=new T.Object3D(),elbow=new T.Object3D(),wrist=new T.Object3D(),g=new T.Group(),model=new T.Group();
 rig.rotation.y=1.5;rig.position.set(14,.134,-29);
 arm.position.set(.32,1.35,-.06);elbow.position.set(.32,1.08,-.04);wrist.position.set(.185,1.24,.135);
 g.position.set(.176,1.235,.144);g.rotation.set(1.09,-.24,.53);
 g.add(model);g.userData.rlh=model;rig.add(arm,elbow,wrist,g);
 const bridge=makeGuardWristBridge(T,rig,elbow,wrist,g,new T.MeshBasicMaterial(),1,arm);
 const positions=()=>bridge.mesh.geometry.attributes.position;
 const center=(r)=>{const a=positions(),c=new T.Vector3();for(let j=0;j<16;j++)c.add(new T.Vector3().fromBufferAttribute(a,r*16+j));return c.multiplyScalar(1/16)};
 for(let c=0;c<5;c++){
  g.rotateX(.21);g.position.y+=.001;
  bridge.update();
  assert.ok([...positions().array].every(Number.isFinite));
  const proximal=center(0),distal=center(12),palm=rig.worldToLocal(model.localToWorld(new T.Vector3(0,.020,0)));
  const cap=arm.position.clone().lerp(elbow.position,-.055);cap.x*=.93;assert.ok(proximal.distanceTo(cap)<.00001);
  assert.ok(distal.distanceTo(palm)<.00001);
  assert.ok(center(4).distanceTo(elbow.position)<.02);
  for(let row=1;row<=12;row++)assert.ok(center(row).distanceTo(center(row-1))<.11);
  assert.equal(bridge.mesh.geometry.index.count,12*16*6);
 }
});
test('the idle prop points forward rather than across the NPC body',async()=>{
 const {guardCarryOrientation}=await import('../dist/m08-augmented-guards.js');
 const forward=new T.Vector3(0,0,1),up=new T.Vector3(0,1,0);
 for(const ready of [.15,.66,.99])for(const sweep of [-.5,0,.5])for(const cover of [0,.5,1]){
  const q=new T.Quaternion().setFromEuler(new T.Euler(...guardCarryOrientation(ready,sweep,cover)));
  const muzzle=forward.clone().applyQuaternion(q),sight=up.clone().applyQuaternion(q);
  assert.ok(muzzle.z>.90&&Math.abs(muzzle.x)<.16&&muzzle.y<0);
  assert.ok(sight.y>.90);
 }
});
