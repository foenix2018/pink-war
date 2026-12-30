import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {decodeAstra,astraPieces,astraMaterials} from '../dist/hero-astra.js';
import {ArenaGame} from '../dist/game-logic.js';
import {ARMOR_STAGES,suitCapabilities} from '../dist/armor-progression.js';
import {configureNanoForge,discoverNanoBlueprint,fabricateNano,nanoRecipes,normaliseNanoProfile,equipNanoSuit} from '../dist/nano-forge.js';
const read=p=>readFileSync(new URL('../dist/assets/'+p,import.meta.url));
test('Astra · maillage Blender complet, index et normales, budget 3P',()=>{
 const data=decodeAstra(gunzipSync(read('heroes/astra.bin.gz')));
 const names=[...new Set(data.map(p=>p.bone))];
 for(const b of ['Head','Neck','Spine','Spine1','Spine2','Hips',...['Left','Right'].flatMap(s=>['Arm','ForeArm','UpLeg','Leg'].map(n=>s+n))])assert.ok(names.includes(b),b);
 for(const p of data){
  assert.ok(p.idx.every(i=>i<p.ao.length),p.bone);
  assert.equal(p.idx.length%3,0);
  assert.ok(p.pos.every(x=>Number.isFinite(x)&&Math.abs(x)<2));
  assert.ok(p.ao.every(x=>x>0&&x<=1));
 }
 assert.ok(data.find(p=>p.finish==='Visiere'&&p.bone==='Head').idx.length>500);
 const mats=astraMaterials(),pieces=astraPieces(data,mats,b=>names.indexOf(b));
 assert.equal(pieces.length,7);
 const count=pieces.reduce((n,p)=>n+p.geometry.index.count/3,0);
 assert.ok(!names.some(n=>n.endsWith('Foot')),'aucune paire de bottes superposée');
 const raw=gunzipSync(read('hero-boots/pw-b06.glb.gz'));
 const info=JSON.parse(raw.subarray(20,20+raw.readUInt32LE(12)));
 const pair=2*info.meshes.reduce((sum,m)=>sum+m.primitives.reduce((n,p)=>n+info.accessors[p.indices].count/3,0),0);
 assert.equal(pair,12176);
 assert.ok(count>0&&count+pair<100000);
 for(const p of pieces){assert.ok(p.geometry.attributes.skinWeight.array.every((w,i)=>w===Number(i%4===0)));p.geometry.dispose();}
 for(const m of Object.values(mats))m.dispose();
});
for(const hero of ['ghju','lylu']){
 test(hero+' · atelier, sauvegarde et retour en tenue 6',()=>{
  const g=new ArenaGame([],()=>.5,{height:()=>0,surfaces:()=>[],routes:[],lifts:[]},hero);
  g.configureWeaponAccess({mode:'campaign',level:17});g.nano=null;const db=new Map();configureNanoForge(g,{storage:{getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)}});
  g.enableArmorShield();g.enableProjectedShields();g.inHideout=true;g.nano.profile.balance=9400;
  assert.equal(fabricateNano(g,'suit:7'),false);
  for(let n=2;n<=6;n++){assert.ok(discoverNanoBlueprint(g,'tenue-'+n));assert.ok(fabricateNano(g,'suit:'+n));}
  const before=normaliseNanoProfile(g.nano.profile);
  assert.equal(before.equippedSuit,6);assert.equal(before.suitStage,6);
  assert.equal(nanoRecipes(g).find(r=>r.id==='suit:7').cost,0);
  assert.ok(fabricateNano(g,'suit:7'));assert.equal(g.nano.profile.balance,0);
  assert.equal(normaliseNanoProfile(g.nano.profile).equippedSuit,7);
  assert.deepEqual(suitCapabilities(7),suitCapabilities(6));
  assert.equal(g.suitStats.name,'Astra');assert.equal(g.shieldCapacity,ARMOR_STAGES[5].shield);
  assert.ok(equipNanoSuit(g,6));assert.equal(g.suitStats.name,'Ultimate Carbon');
  assert.ok(equipNanoSuit(g,7));g.inHideout=false;g.step(.01,{});
  assert.equal(g.equipment.level,7);assert.equal(g.equipment.name,'Astra');
 });
 test(hero+' · silhouettes du casque et de la tenue dans le terminal',()=>{
  const b=gunzipSync(read('terminal/silhouette-'+hero+'-7.bin.gz'));
  const info=JSON.parse(b.subarray(4,4+b.readUInt32LE(0)));
  assert.equal(info.stage,7);assert.ok(info.items['tenue-7']);assert.equal(info.items['casque-7'].mode,'head');
 });
}

test('Astra · alternance des tenues, appuis et pose sans dérive au fil des images',async t=>{
 const T=await import('../dist/vendor/three.webgpu.min.js');
 const {attachAstra,astraSleeve}=await import('../dist/hero-astra.js');
 const {createHeroMotionActor,ALLONGE_COU}=await import('../dist/hero-motion-actor.js');
 const payload=read('heroes/astra.bin.gz');
 t.mock.method(globalThis,'fetch',async()=>new Response(payload));
 const names=new Set(decodeAstra(gunzipSync(payload)).map(p=>p.bone));
 names.add('RightFoot');names.add('LeftFoot');
 const bones=Array.from(names,name=>({name:'mixamorig'+name,p:[0,0,0],q:[0,0,0,1],parent:-1,inverse:new T.Matrix4().toArray()}));
 for(const cou of Object.values(ALLONGE_COU)){
  const actor=createHeroMotionActor({bones,clips:[]},{cou});
  const nativeSkeleton=new T.Skeleton(actor.bones),helmet={removed:false},originalSoles=[[],[]];
  let soles;
  const model={root:actor.root,actor,nativeSkeleton,setFootSoles:s=>{soles=s;}};
  const astra=attachAstra(model,helmet,()=>{},'ghju');
  // La chaussure commune est seule responsable des contacts.
  model.setFootSoles(originalSoles);
  astra.sync(7);
  astra.sync(6);
  assert.ok(await astra.ready);
  assert.equal(astra.visible,false);
  assert.ok(astra.batches.every(b=>!b.visible));
  const y=name=>actor.bone(name).position.y;
  for(const n of [7,6,7,5]){
   astra.sync(n);
   for(let i=0;i<60;i++)actor.animateNative(i/60,1/60);
   assert.equal(y('Head'),n===7?0:cou);
   assert.equal(y('Hips'),n===7 ? .047 : 0);
   assert.ok(Math.abs(y('Hips')+y('Spine')+y('Spine1')+y('Spine2'))<1e-8);
   assert.equal(astra.batches.filter(b=>b.visible).length,n===7?7:0);
   if(n===7){
    assert.equal(soles,originalSoles);
    helmet.removed=true;astra.syncHead();actor.animateNative(1);
    assert.equal(y('Head'),cou);
    assert.equal(astra.batches.filter(b=>b.visible).length,3);
    helmet.removed=false;astra.syncHead();
   }else assert.equal(soles,originalSoles);
  }
  astra.dispose();nativeSkeleton.dispose();actor.dispose();
 }
 const {primitives}=await astraSleeve();
 assert.deepEqual(primitives.map(p=>p.material),['ivoire','alliage','signal']);
 for(const {geometry} of primitives){
  assert.ok(geometry.index.count>0);
  assert.ok(geometry.attributes.position.array.every(Number.isFinite));
  geometry.dispose();
 }
});

test('Astra · repères du casque, plastron, jambes et manches par personnage, optique or inchangée',async t=>{
 t.mock.method(globalThis,'fetch',async()=>new Response(read('heroes/astra.bin.gz')));
 const T=await import('../dist/vendor/three.webgpu.min.js');
 const {astraSleeve}=await import('../dist/hero-astra.js');
 const {astraAccent}=await import('../dist/astra-colors.js');
 const mesh=decodeAstra(gunzipSync(read('heroes/astra.bin.gz')));
 const markers=mesh.filter(p=>p.finish==='Rubis');
 const gold=mesh.find(p=>p.finish==='Or');
 assert.ok(markers.length&&gold);
 const roles=[['GHJU',0xff587f],[{id:'lylu'},0x51b5ff],[{id:'nox',masculine:true},0xffffff],[undefined,0xffffff],[{id:'ghju',astraId:'autre'},0xffffff]];
 for(const [hero,want] of roles){
  assert.equal(astraAccent(hero),want);
  const mats=astraMaterials({hero,helmet:false});
  assert.equal(mats.verre,undefined);
  const pieces=astraPieces([...markers,gold],mats);
  const check=(g,i,color)=>{
   const actual=new T.Color().fromBufferAttribute(g.attributes.color,i).multiplyScalar(1/1.4);
   assert.equal(actual.getHex(),color);
  };
  assert.equal(pieces.length,2);
  for(const {geometry:g,name} of pieces){
   check(g,0,want);
   if(name.startsWith('casque/'))check(g,g.attributes.color.count-1,gold.color.getHex());
   g.dispose();
  }
  const {primitives}=await astraSleeve(hero);
  check(primitives.find(p=>p.material==='signal').geometry,0,want);
  for(const p of primitives)p.geometry.dispose();
  for(const m of Object.values(mats))m.dispose();
 }
});

test('PW-B06 · mêmes crampons, mêmes contacts et retour au carbone de la tenue 6',async t=>{
 const T=await import('../dist/vendor/three.webgpu.min.js');
 const {GLTFLoader}=await import('../dist/vendor/s19-gltf-loader.js');
 const {attachAirBoots}=await import('../dist/hero-air-boots.js');
 const {setAstraFinish}=await import('../dist/astra-colors.js');
 // Conserver toutes les données du GLB. Node ne décode pas les images intégrées au glTF.
 const raw=gunzipSync(read('hero-boots/pw-b06.glb.gz')),n=raw.readUInt32LE(12);
 const info=JSON.parse(raw.subarray(20,20+n));
 for(const m of info.materials)delete m.pbrMetallicRoughness.baseColorTexture;
 const header=Buffer.from(JSON.stringify(info));
 assert.ok(header.length<=n);
 raw.fill(32,20,20+n);header.copy(raw,20);
 globalThis.self=globalThis;
 t.after(()=>{delete globalThis.self;});
 const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),'');
 const map=new T.Texture();
 scene.traverse(m=>{if(m.material?.name==='Carbon')m.material.map=map;});
 const root=new T.Group(),bones=['LeftFoot','LeftLeg','RightFoot','RightLeg'].map(name=>Object.assign(new T.Bone(),{name}));
 const actor={bones,bone:name=>bones.find(b=>b.name===name),data:{bones:bones.map(()=>({inverse:new T.Matrix4().toArray()}))}};
 const originalSoles=[[],[]],limbGroups=['Left','Right'].map(side=>Object.assign(new T.Group(),{name:'Shadow / segmented boot '+side}));
 let contacts;
 const model={root,actor,nativeSkeleton:new T.Skeleton(bones),setFootSoles:x=>{contacts=x;}};
 const api=attachAirBoots(model,{id:'lylu'},{armour:{originalSoles,limbGroups},load:async()=>scene});
 api.sync(6);assert.ok(await api.ready);
 const plates=api.batches.find(m=>m.name.endsWith('Carbon')).material;
 assert.equal(plates.map,map);
 const saved=api.batches.map(m=>m.geometry.attributes.position.array.slice()),probes=contacts;
 assert.deepEqual(probes.map(p=>p.length),[95,95]);
 const initial=plates.color.getHex(),ground=api.soleHeight();
 assert.ok(Number.isFinite(ground));
 for(const b of bones){b.position.y=.12;b.updateMatrixWorld(true);}
 assert.ok(Math.abs(api.soleHeight()-ground-.12)<1e-6);
 for(const n of [7,6,7,5]){
  api.sync(n);
  assert.equal(contacts,probes);
  assert.equal(api.snapshot().triangles,12176);
  for(const [j,m]of api.batches.entries()){
   const {position,skinWeight}=m.geometry.attributes;
   if(n!==7)assert.deepEqual(position.array,saved[j]);
   for(let i=0;i<position.count;i++)if(!skinWeight.getY(i))assert.equal(position.getY(i),saved[j][3*i+1]);
  }
  if(n===7){
   assert.equal(plates.map,null);
   setAstraFinish('lylu','black');assert.equal(plates.color.getHex(),0x171a20);assert.ok(plates.roughness<.2);
   setAstraFinish('lylu','ivory');assert.equal(plates.color.getHex(),0xc9bbad);
  }else{
   setAstraFinish('lylu','black');assert.equal(plates.color.getHex(),initial);assert.equal(plates.map,map);
  }
 }
 api.sync(4);assert.equal(contacts,originalSoles);assert.equal(api.soleHeight(),null);
 api.dispose();map.dispose();setAstraFinish('lylu','ivory');
});

test('Astra · finition par porteur, coques et bras FPS, visière et balises préservées',async t=>{
 const {astraFinish,setAstraFinish}=await import('../dist/astra-colors.js');
 const db=new Map();
 globalThis.localStorage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
 t.after(()=>{delete globalThis.localStorage;});
 const ghju=astraMaterials({hero:{id:'ghju'}}),fps=astraMaterials({hero:'ghju',helmet:false}),other=astraMaterials({hero:'lylu'});
 const original=[ghju.ivoire.color.getHex(),fps.ivoire.color.getHex()];
 assert.equal(astraFinish('ghju'),'ivory');assert.ok(setAstraFinish('GHJU','black'));
 assert.equal(astraFinish({id:'ghju'}),'black');assert.equal(db.size,1);
 assert.equal(ghju.ivoire.roughness,.19);assert.equal(fps.ivoire.roughness,.19);
 assert.equal(other.ivoire.roughness,.48);assert.equal(astraFinish('lylu'),'ivory');
 assert.equal(ghju.verre.roughness,.125);assert.equal(ghju.signal.userData.accent,0xff587f);
 assert.equal(setAstraFinish('ghju','invalid'),false);
 setAstraFinish('ghju','ivory');assert.deepEqual([ghju.ivoire.color.getHex(),fps.ivoire.color.getHex()],original);
 for(const set of [ghju,fps,other])for(const mat of Object.values(set))mat.dispose();
});
