import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {readFileSync} from 'node:fs';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
import {createHideoutNanoChambers,NANO_ARMOR_TIERS,outfitReturnStation} from '../dist/hideout-nano-chambers.js';

test('six material tiers match the crafted stages and chapter plan gates',()=>{
 assert.deepEqual(NANO_ARMOR_TIERS.map(t=>t.gameLevel),[1,2,3,4,5,6,7]);
 assert.deepEqual(NANO_ARMOR_TIERS.map(t=>t.planLevel),[1,2,5,9,15,17,17]);
 assert.match(NANO_ARMOR_TIERS[5].name,/Ultimate Carbon/);assert.match(NANO_ARMOR_TIERS[5].material,/carbone ultime/i);
 assert.match(NANO_ARMOR_TIERS[4].material,/carbonatium.*kevlar.*céramique/i);
});

test('both chambers start empty and have a separate bottom injection and articulated front door',()=>{
 const scene=new T.Scene();
 const forge=createHideoutNanoChambers(T,{scene,low:true,locations:[
  {hero:'ghju',x:-8.9,z:4.45},
  {hero:'lylu',x:-6.4,z:4.45}
 ]});
 assert.equal(scene.children.includes(forge.root),true);
 assert.equal(forge.root.children.length,2);
 assert.equal(forge.phase('ghju').loaded,false);
 assert.equal(forge.phase('lylu').loaded,false);
 assert.equal(forge.recover('ghju'),false,'door stays sealed without completed fabrication');
 assert.equal(forge.equip('ghju'),false,'cannot equip a suit before opening the completed chamber');
 assert.equal(forge.root.getObjectsByProperty('name','Porte avant vitrée / mobile').length,2);
 assert.equal(forge.root.getObjectsByProperty('name','Nanites injectées par le tuyau').length,2);
 assert.equal(forge.root.getObjectsByProperty('name','Vortex turbulent de nanoparticules').length,2);
 assert.equal(forge.root.getObjectsByProperty('name','Vortex volumétrique · sept turbulences').length,2);
 assert.equal(forge.root.getObjectsByProperty('name','Micro-vortex · condensation de la pièce').length,2);
 forge.update(1/60,.45);
 assert.equal(forge.phase('ghju').phase,'idle');
 assert.equal(forge.root.children[0].getObjectByName('Nanites injectées par le tuyau').count,0);
 for(const vortex of forge.root.getObjectsByProperty('name','Vortex volumétrique · sept turbulences')){
  assert.ok([...vortex.geometry.attributes.position.array].every(Number.isFinite));
 }
 forge.dispose();
 assert.equal(scene.children.includes(forge.root),false);
});

test('each suit return is reachable from the aisle in front of its own cylinder',()=>{
 const layout=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
 // Match loadHideoutArt: remove the walls retired in the district before planning.
 replaceHideoutBathroom([],layout);extendAegisLayout(layout);extendRefugeLayout(layout);normalizeDistrictPlan(layout);
 const navigation=createHideoutNavigation(layout);
 const stations=layout.showcase.outfits.map(cylinder=>{
  const station=outfitReturnStation(layout,cylinder.hero);
  assert.equal(station.x,cylinder.x);
  assert.ok(station.z>cylinder.z);
  assert.ok(navigation.inRoom(station,station.room));
  assert.ok(navigation.free(station.x,station.z,station.y));
  assert.ok(navigation.path(layout.spawn,station)?.length);
  return station;
 });
 assert.ok(Math.hypot(stations[0].x-stations[1].x,stations[0].z-stations[1].z)>stations[0].radius+stations[1].radius);
});

test('native suit stays fixed above the deck and leaves the capsule after equipment transfer',async()=>{
 const scene=new T.Scene();let animations=0,installedModel=null;
 let failPreparation=false;
 const installSoldier=async(T,into)=>{
  const root=new T.Group(),feet=[];
  for(const side of [-1,1]){
   const foot=new T.Group();foot.position.x=side*.16;
   const sole=new T.Mesh(new T.BoxGeometry(.22,.20,.36),new T.MeshStandardMaterial());
   sole.position.y=-.14;foot.add(sole);root.add(foot);feet.push(foot);
  }
  const breast=new T.Mesh(new T.BoxGeometry(.6,1.25,.32),new T.MeshStandardMaterial());
  breast.position.y=1.1;root.add(breast);
  const cape=new T.Mesh(new T.PlaneGeometry(.55,.9),new T.MeshStandardMaterial());
  cape.name='Shadow / cape dorsale tissée';cape.position.y=1.25;root.add(cape);
  into.add(root);
  const model={root,feet,shadowUnit:{gear:{ready:Promise.resolve(true)}},setLevel(){if(failPreparation)throw new Error('test : tenue indisponible');},
   animate(){animations++;},dispose(){}};
  installedModel=model;
  return{model,dispose(){root.removeFromParent();}};
 };
 const forge=createHideoutNanoChambers(T,{scene,low:true,
  locations:[{hero:'ghju',x:-8.9,z:4.45}],installSoldier});
 assert.equal(await forge.preview('ghju',2),true);
 assert.equal(forge.phase('ghju').phase,'preview');assert.equal(forge.phase('ghju').tier,2);assert.equal(forge.phase('ghju').progress,0);assert.ok(forge.phase('ghju').visible);
 assert.equal(forge.recover('ghju'),false,'a preview alone is not a completed fabrication');
 const camera=new T.PerspectiveCamera(34,4/3,.05,80);assert.ok(forge.framePreview('ghju',camera));assert.ok(camera.layers.isEnabled(28));assert.ok(!camera.layers.isEnabled(29));assert.equal(forge.framePreview('missing',camera),false);const previewLights=scene.getObjectByName('Éclairage de sélection des tenues');assert.ok(previewLights.children.every(light=>!light.layers.isEnabled(0)),'studio lights never change the normal room lighting');
 forge.update(.1,.1);assert.ok(forge.phase('ghju').visible,'the selected suit remains visible without running the combat animation');
 assert.equal(await forge.inject('ghju',5),true);
 const modelRoot=installedModel.root;
 assert.ok(forge.root.children.includes(modelRoot),'original rig is attached to the forge scene');
 const boots=new T.Box3();
 for(const foot of modelRoot.children.filter(o=>o.type==='Group'))boots.expandByObject(foot,true);
 assert.ok(Math.abs(boots.min.y-.315)<.001,'boot soles rest above the inner floor');
 forge.update(14,14);
 assert.equal(forge.phase('ghju').phase,'ready');
 assert.equal(forge.recover('ghju'),true);
 assert.equal(forge.equip('ghju'),true);
 forge.update(.5,14.5);
 assert.equal(forge.phase('ghju').phase,'equipped');
 assert.equal(modelRoot.visible,false,'the suit disappears once equipped');
 assert.equal(animations,1,'combat breathing animation only runs once to establish bind pose');
 forge.close('ghju');forge.update(.5,15);
 assert.ok(await forge.store('ghju',5,{animate:true}));
 assert.equal(forge.phase('ghju').phase,'storing');
 assert.equal(forge.phase('ghju').visible,false);
 assert.equal(forge.recover('ghju'),false);
 for(let i=0;i<120;i++)forge.update(1/60,15+i/60);
 assert.equal(forge.phase('ghju').phase,'ready');
 assert.equal(forge.phase('ghju').tier,5);
 assert.equal(forge.phase('ghju').visible,true);
 assert.equal(forge.phase('ghju').doorOpen,false);
 assert.equal(forge.recover('ghju'),true,'the same suit is ready to wear again');
 let charges=0;
 failPreparation=true;
 assert.equal(await forge.inject('ghju',4,{commit:()=>++charges>0}),false);
 assert.equal(forge.phase('ghju').phase,'error');
 assert.equal(charges,0,'a failed model preparation cannot start the purchase');
 failPreparation=false;
 assert.equal(await forge.inject('ghju',4,{commit:()=>false}),false);
 assert.equal(forge.phase('ghju').phase,'preview');
 assert.equal(await forge.inject('ghju',4,{commit:()=>++charges>0}),true,'a fresh request can retry the failed preparation');
 assert.equal(charges,1);
 forge.dispose();
});

test('portable refuge keeps exactly one outfit rig through loading, equip, return and re-equip', async()=>{
 const scene=new T.Scene();
 let installed=0,live=0,peak=0;
 const installSoldier=async(T,into)=>{
  installed++;live++;peak=Math.max(peak,live);
  await Promise.resolve();
  const root=new T.Group(),body=new T.Mesh(new T.BoxGeometry(.8,2,.4),new T.MeshStandardMaterial());
  root.add(body);into.add(root);
  return {model:{root,feet:[],animate(){},setLevel(level){this.level=level;}},dispose(){root.removeFromParent();body.geometry.dispose();body.material.dispose();live--;}};
 };
 const forge=createHideoutNanoChambers(T,{scene,singleRig:true,low:true,locations:[
  {hero:'ghju',x:-8.9,z:4.45},{hero:'lylu',x:-6.4,z:4.45}
 ],installSoldier});
 const p=forge.preview('lylu',2);
 assert.equal(await forge.preview('ghju',1),false,'cannot start a second concurrent load');
 assert.equal(await p,true);
 assert.equal(await forge.preview('ghju',6),true);
 assert.equal(forge.phase('lylu').loaded,false);
 assert.equal(forge.recover('ghju',{allowPreview:true}),true);
 const rig=forge.takeRig('ghju');
 assert.ok(rig);assert.equal(rig.model.root.parent,scene);assert.equal(rig.model.level,6);
 assert.equal(forge.phase('ghju').loaded,false);
 assert.equal(await forge.preview('lylu',2),false,'the worn rig owns the only slot');
 assert.equal(forge.returnRig('ghju',rig),false,'wait for transfer');
 forge.update(.5,1);
 assert.equal(forge.phase('ghju').phase,'equipped');
 assert.equal(forge.returnRig('ghju',rig),true);
 assert.equal(rig.model.root.parent,forge.root);
 forge.update(.5,2);
 assert.equal(forge.phase('ghju').phase,'ready');
 assert.equal(forge.recover('ghju'),true);
 assert.strictEqual(forge.takeRig('ghju'),rig);
 assert.equal(peak,1);assert.equal(installed,2,'only LYLU and GHJU, no equip/return reloads');
 assert.equal(scene.getObjectByName('Éclairage de sélection des tenues'),undefined);
 forge.dispose();
 assert.equal(live,0);
});

test('mission arrival starts with the existing armor worn, and restows the same rig',async()=>{
 const scene=new T.Scene();let installs=0;
 const forge=createHideoutNanoChambers(T,{scene,singleRig:true,low:true,locations:[
  {hero:'ghju',x:-8.9,z:4.45},{hero:'lylu',x:-6.4,z:4.45}
 ],installSoldier:async(T,into)=>{
  installs++;
  const root=new T.Group();root.add(new T.Mesh(new T.BoxGeometry(.8,2,.4),new T.MeshStandardMaterial()));into.add(root);
  return {model:{root,feet:[],animate(){},setLevel(level){this.level=level;}},dispose(){root.removeFromParent();}};
 }});
 const first=forge.arriveWorn('lylu',5);
 assert.equal(await forge.arriveWorn('ghju',1),null);
 const rig=await first;assert.equal(installs,1);assert.equal(rig.model.level,5);
 assert.equal(rig.model.root.parent,scene);assert.equal(forge.phase('lylu').phase,'equipped');
 assert.equal(forge.phase('lylu').loaded,false);assert.equal(forge.phase('lylu').doorOpen,false);
 assert.equal(forge.returnRig('lylu',rig),true);
 forge.update(.5,1);
 assert.equal(forge.phase('lylu').phase,'ready');
 assert.strictEqual(rig.model.root.parent,forge.root);
 assert.equal(installs,1);
 forge.dispose();
});
