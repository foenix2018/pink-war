import test from 'node:test';
import assert from 'node:assert/strict';
import {REFUGE_SPHERES,isRefugeSphere,createGalleryRefugeSphere} from '../dist/gallery-refuge-spheres.js';
class Group{
 constructor(name=''){this.name=name;this.children=[];this.parent=null;this.userData={};this.position={set:(...v)=>{this.xyz=v}};this.rotation={y:0};this.scale={setScalar:n=>{this.scaleValue=n}};}
 add(o){o.removeFromParent();this.children.push(o);o.parent=this;}
 removeFromParent(){if(this.parent){this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null;}}
 traverse(f){f(this);for(const o of this.children)o.traverse(f)}
 getObjectByName(name){if(this.name===name)return this;for(const c of this.children){const found=c.getObjectByName(name);if(found)return found}}
 clear(){for(const o of [...this.children])o.removeFromParent();}
}
function fixture(name){
 const spec=REFUGE_SPHERES[name],asset=new Group('asset'),body=spec.body?new Group(spec.body):asset,rotor=new Group(spec.rotor),iris=new Group(spec.shutter);
 if(spec.body){asset.add(body);asset.add(new Group('LE0_Dock'));}
 body.add(rotor);body.add(iris);iris.morphTargetDictionary={Closed:0};iris.morphTargetInfluences=[1];
 let disposed=0;const m={dispose:()=>disposed++};rotor.material=m;iris.material=m;
 return {asset,body,rotor,iris,disposed:()=>disposed};
}
test('uses existing authentic refuge asset paths and official IDs only',()=>{
 assert.ok(isRefugeSphere('LE-0')&&isRefugeSphere('ZOZ-0'));assert.equal(isRefugeSphere('GAB-1'),false);
 assert.match(REFUGE_SPHERES['LE-0'].asset,/le0-planque\.glb\.gz\?v=atlas-v3-1$/);
 assert.match(REFUGE_SPHERES['ZOZ-0'].asset,/zoz-planque\.glb\.gz$/);
 assert.equal(REFUGE_SPHERES['ZOZ-0'].scale,.31);
});
test('native loader isolates body, opens real shutter, runs turbine and disposes resources once',async()=>{
 for(const id of ['LE-0','ZOZ-0']){
  const f=fixture(id);let fetched='';
  const e=await createGalleryRefugeSphere({Group},id,{fetchImpl:async url=>{fetched=url.href;return {ok:true,arrayBuffer:async()=>new Uint8Array([0x67,0x6c,0x54,0x46]).buffer};},parseModel:async()=>({scene:f.asset})});
  assert.ok(fetched.includes(id==='LE-0'?'le0-planque':'zoz-planque'));
  assert.equal(e.root.children[0],f.body);
  assert.equal(e.root.getObjectByName('LE0_Dock'),undefined);
  assert.equal(f.iris.morphTargetInfluences[0],0);
  e.animate(0,.05);
  assert.ok(f.rotor.rotation.y>0);
  if(id==='ZOZ-0')assert.equal(f.body.scaleValue,.31);
  e.dispose();e.dispose();assert.equal(f.disposed(),1);assert.equal(e.root.children.length,0);
 }
});
test('rejects incomplete or unavailable native model rather than inventing a substitute',async()=>{
 assert.equal(await createGalleryRefugeSphere({Group},'unknown'),null);
 await assert.rejects(createGalleryRefugeSphere({Group},'LE-0',{fetchImpl:async()=>({ok:false,status:404})}),/indisponible/);
 const asset=new Group('empty');
 await assert.rejects(createGalleryRefugeSphere({Group},'ZOZ-0',{fetchImpl:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(4)}),parseModel:async()=>({scene:asset})}),/incomplet/);
});
