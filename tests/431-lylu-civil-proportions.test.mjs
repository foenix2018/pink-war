import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createLyluCivilShape,hasLyluCivilGarments} from '../dist/lylu-civil-fit.js';
import {LYLU_CIVIL_ASSET} from '../dist/lylu-civil-hideout.js';

// The real MakeHuman GLB, rebuilt without textures: one shared vertex buffer, one
// skinned primitive per material and the civil joint names used by the refuge.
const RENAME={Hips:'Pelvis',Spine2:'Chest',LeftArm:'UpperArm_L',RightArm:'UpperArm_R',LeftForeArm:'ForeArm_L',RightForeArm:'ForeArm_R',
 LeftHand:'Hand_L',RightHand:'Hand_R',LeftUpLeg:'Thigh_L',RightUpLeg:'Thigh_R',LeftLeg:'Shin_L',RightLeg:'Shin_R',LeftFoot:'Foot_L',RightFoot:'Foot_R'};
function loadLylu(){
 const glb=readFileSync(new URL(LYLU_CIVIL_ASSET)),size=glb.readUInt32LE(12),json=JSON.parse(glb.toString('utf8',20,20+size));
 const bin=glb.subarray(28+size);
 const read=(index,Type)=>{
  const a=json.accessors[index],v=json.bufferViews[a.bufferView],n={SCALAR:1,VEC3:3,VEC4:4,MAT4:16}[a.type];
  const C={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
  const start=(v.byteOffset||0)+(a.byteOffset||0),bytes=bin.buffer.slice(bin.byteOffset+start,bin.byteOffset+start+a.count*n*C.BYTES_PER_ELEMENT);
  return {array:Type?Type.from(new C(bytes)):new C(bytes),n};
 };
 // Une géométrie par matière depuis la v11 : les numéros de sommets du test sont globaux (décalage par primitive).
 const prims=json.meshes.flatMap(m=>m.primitives),parts=[];
 const poids=i=>{const c=json.accessors[i].componentType,k=c===5121?1/255:c===5123?1/65535:1;return new T.BufferAttribute(read(i,Float32Array).array.map(x=>x*k),4);};
 const inverses=read(json.skins[0].inverseBindMatrices).array;
 const bones=json.skins[0].joints.map((node,k)=>{const b=new T.Bone();b.name=RENAME[json.nodes[node].name]||json.nodes[node].name;b.userData.inverse=new T.Matrix4().fromArray(inverses,k*16);return b;});
 const root=new T.Group(),materials=new Map();
 for(const p of prims){
  const name=json.materials[p.material].name,geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(read(p.attributes.POSITION).array,3));
  geometry.setAttribute('skinIndex',new T.BufferAttribute(read(p.attributes.JOINTS_0,Uint16Array).array,4));
  geometry.setAttribute('skinWeight',poids(p.attributes.WEIGHTS_0));
  const base=parts.length?parts.at(-1).base+parts.at(-1).geometry.attributes.position.count:0;parts.push({name,base,geometry});
  geometry.setIndex(new T.BufferAttribute(read(p.indices,Uint32Array).array,1));
  const material=new T.MeshStandardMaterial();material.name=name;
  const mesh=new T.SkinnedMesh(geometry,material);mesh.bind(new T.Skeleton(bones,bones.map(b=>b.userData.inverse)),new T.Matrix4());
  root.add(mesh);
  const set=materials.get(name)||new Set();for(const i of geometry.index.array)set.add(i+base);materials.set(name,set);
 }
 const joint=name=>{const b=bones.find(x=>x.name===name);return new T.Vector3().setFromMatrixPosition(b.userData.inverse.clone().invert());};
 const part=i=>parts.findLast(q=>q.base<=i),attribut=n=>({getX:i=>{const q=part(i);return q.geometry.attributes[n].getX(i-q.base);},getY:i=>{const q=part(i);return q.geometry.attributes[n].getY(i-q.base);},
  getZ:i=>{const q=part(i);return q.geometry.attributes[n].getZ(i-q.base);},getComponent:(i,k)=>{const q=part(i);return q.geometry.attributes[n].getComponent(i-q.base,k);},
  get array(){return parts.flatMap(q=>Array.from(q.geometry.attributes[n].array));},get usage(){return parts.find(q=>q.name==='Oversized tee').geometry.attributes[n].usage;}});
 const position=attribut('position'),skinIndex=attribut('skinIndex'),skinWeight=attribut('skinWeight');
 return {root,bones,position:()=>position,skinIndex,skinWeight,materials,joint};
}
const group=(lylu,...names)=>[...new Set(names.flatMap(n=>[...lylu.materials.get(n)||[]]))];
// Torso outline of the tee below the armpit; the flanks follow the arm a little, the sleeves mostly.
function torso(lylu,y0,y1){
 const p=lylu.position(),{skinIndex,skinWeight}=lylu,tee=group(lylu,'Oversized tee');
 const arms=new Set(['UpperArm_L','UpperArm_R'].map(n=>lylu.bones.findIndex(b=>b.name===n)));let a=0,f=-1,b=1;
 for(const i of tee){
  const y=p.getY(i);if(y<y0||y>y1)continue;
  let arm=0;for(let k=0;k<4;k++)if(arms.has(skinIndex.getComponent(i,k)))arm+=skinWeight.getComponent(i,k);
  if(arm>.5||Math.abs(p.getX(i))>.215)continue;a=Math.max(a,Math.abs(p.getX(i)));f=Math.max(f,p.getZ(i));b=Math.min(b,p.getZ(i));
 }
 return {a,f,b};
}
// 90th percentile radius around a bone, on the vertices mostly skinned to that bone.
function radius(lylu,material,from,to,t0,t1){
 const p=lylu.position(),A=lylu.joint(from),B=lylu.joint(to),u=B.clone().sub(A),L=u.length();u.divideScalar(L);
 const {skinIndex,skinWeight}=lylu,bone=lylu.bones.findIndex(b=>b.name===from);
 const weight=i=>{let w=0;for(let k=0;k<4;k++)if(skinIndex.getComponent(i,k)===bone)w+=skinWeight.getComponent(i,k);return w;};
 const v=new T.Vector3(),r=[];
 for(const i of group(lylu,material)){if(weight(i)<.5)continue;v.set(p.getX(i),p.getY(i),p.getZ(i)).sub(A);const t=v.dot(u)/L;if(t<t0||t>t1)continue;const d=v.addScaledVector(u,-v.dot(u)).length();if(d<.16)r.push(d);}
 r.sort((x,y)=>x-y);return r[Math.floor(r.length*.9)];
}
const snapshot=(lylu,...names)=>{const p=lylu.position();return group(lylu,...names).map(i=>[p.getX(i),p.getY(i),p.getZ(i)]);};

test('LYLU civil : la carrure modélisée dans Blender a des proportions d’homme athlétique',()=>{
 const lylu=loadLylu();
 assert.ok(hasLyluCivilGarments(lylu.root));
 const shape=createLyluCivilShape(T,lylu.root);shape.set(0);
 assert.ok(shape.fitted&&shape.snapshot().vertices>3000);
 assert.equal(lylu.position().usage,T.StaticDrawUsage,'au repos, le modèle Blender est affiché tel quel');
 const chest=torso(lylu,1.22,1.29),waist=torso(lylu,1.06,1.12),sleeve=radius(lylu,'Oversized tee','UpperArm_L','ForeArm_L',.3,.6);
 // Repères de la planche du 30 décembre 2026 : t-shirt droit, un peu large en bas, porté sur une carrure d’athlète.
 assert.ok(chest.a>.145&&chest.a<.205,'poitrine sans les bras : '+chest.a);
 assert.ok(waist.a<.178&&waist.a-chest.a<.022,'t-shirt droit, sans évasement : '+waist.a);
 assert.ok(chest.f-chest.b>.235&&chest.f-chest.b<.30,'profondeur de poitrine 24–30 cm : '+(chest.f-chest.b));
 assert.ok(sleeve>.06&&sleeve<.092,'manche ajustée au bras : '+sleeve);
 const forearm=radius(lylu,'Skin','ForeArm_L','Hand_L',.15,.45);
 assert.ok(forearm>.04,'avant-bras ≥ 25 cm de tour');
 // Épaules, trapèzes et poitrine, relevés sur le tissu.
 const p=lylu.position(),tee=group(lylu,'Oversized tee','Tee rib'),top=(x0,x1)=>Math.max(...tee.filter(i=>Math.abs(p.getX(i))>x0&&Math.abs(p.getX(i))<x1).map(i=>p.getY(i)));
 const deltoid=radius(lylu,'Oversized tee','UpperArm_L','ForeArm_L',0,.25);
 assert.ok(lylu.joint('UpperArm_L').x+deltoid>.245,'épaules ≥ 49 cm deltoïdes compris');
 assert.ok(top(.09,.12)-top(.17,.19)>.02,'trapèzes : la ligne descend du cou vers l’épaule');
 // Pectoraux plats : le profil avant ne creuse pas sous la poitrine (pas de seins).
 const front=y=>Math.max(...tee.filter(i=>Math.abs(p.getY(i)-y)<.012&&Math.abs(p.getX(i))<.12).map(i=>p.getZ(i)));
 assert.ok(front(1.36)-front(1.24)<.022,'poitrine en avant du haut du ventre : '+(front(1.36)-front(1.24)));
 assert.ok(Math.abs(front(1.12)-front(1.24))<.022,'ventre plat');
});

test('LYLU civil : la prise de muscle épaissit épaules, poitrine, bras, cou et jambes sans gonfler la taille',()=>{
 const lylu=loadLylu(),shape=createLyluCivilShape(T,lylu.root);
 const pec=()=>{const p=lylu.position();return Math.max(...group(lylu,'Oversized tee').filter(i=>Math.abs(p.getY(i)-1.36)<.015&&Math.abs(p.getX(i))<.10).map(i=>p.getZ(i)));};
 const measure=()=>({pec:pec(),chest:torso(lylu,1.22,1.29),waist:torso(lylu,1.06,1.12),sleeve:radius(lylu,'Oversized tee','UpperArm_L','ForeArm_L',0,.6),
  forearm:radius(lylu,'Skin','ForeArm_L','Hand_L',.15,.45),thigh:radius(lylu,'Cargo joggers','Thigh_L','Shin_L',.2,.45),calf:radius(lylu,'Cargo joggers','Shin_L','Foot_L',.1,.35)});
 shape.set(0);const lean=measure();shape.set(1);const fit=measure();
 assert.ok(fit.chest.a-lean.chest.a>.004,'dorsaux et pectoraux élargissent le buste');
 assert.ok(fit.pec-lean.pec>.003,'les pectoraux avancent');
 assert.ok(fit.waist.a-lean.waist.a<.008,'la taille reste fine');
 assert.ok(fit.sleeve-lean.sleeve>.005&&fit.sleeve<.099,'deltoïdes et bras, sans manche ballon');
 assert.ok(fit.forearm/lean.forearm>1.05,'avant-bras');
 assert.ok(fit.thigh/lean.thigh>1.02&&fit.calf>lean.calf,'cuisses et mollets');
 assert.ok(fit.chest.a<.215,'pas de buste gonflé');
});

test('LYLU civil : visage, cheveux, mains et chaussures restent ceux du modèle de référence',()=>{
 const lylu=loadLylu(),fixed=['Eyes','Eyelashes','Teeth','Tongue','Hair','Sneaker leather','Sneaker midsole','Sneaker outsole','Sneaker laces'];
 const authored=snapshot(lylu,...fixed);
 const p=lylu.position(),hand=lylu.joint('Hand_L'),fingers=group(lylu,'Skin').filter(i=>p.getY(i)<hand.y-.02&&p.getX(i)>hand.x-.02);
 const fingerBefore=fingers.map(i=>p.getX(i));
 const shape=createLyluCivilShape(T,lylu.root);
 for(const level of [0,.5,1]){
  shape.set(level);
  assert.deepEqual(snapshot(lylu,...fixed),authored);
  assert.deepEqual(fingers.map(i=>p.getX(i)),fingerBefore);
 }
});

test('LYLU civil : les couches ne se traversent pas (t-shirt sur le pantalon, bras dans la manche, col sur le cou)',()=>{
 const lylu=loadLylu(),shape=createLyluCivilShape(T,lylu.root),p=lylu.position();
 const tee=group(lylu,'Oversized tee'),pants=group(lylu,'Cargo joggers');
 const polar=(ids,select,cx,cz)=>{const m=new Map();for(const i of ids){const y=p.getY(i);if(!select(i))continue;const x=p.getX(i)-cx,z=p.getZ(i)-cz,k=Math.floor((y-.8)/.02)*64+Math.floor((Math.atan2(z,x)+Math.PI)/(2*Math.PI)*32);m.set(k,Math.max(m.get(k)??0,Math.hypot(x,z)));}return m;};
 for(const level of [0,.5,1]){
  shape.set(level);
  // Tee hem and body over the trousers, sampled per height and angle around the torso axis.
  const cz=.01,low=i=>p.getY(i)>.9&&p.getY(i)<1.12,inner=polar(pants,low,0,cz),outer=polar(tee,i=>low(i)&&Math.abs(p.getX(i))<.24,0,cz);
  let crossings=0;for(const [k,r] of inner){const o=outer.get(k);if(o!==undefined&&o<r-.002)crossings++;}
  assert.ok(crossings<=3,'t-shirt sous le pantalon ('+level+') : '+crossings);
 }
 // Arm skin under the sleeve.
 for(const level of [0,1]){
  shape.set(level);
  const A=lylu.joint('UpperArm_L'),B=lylu.joint('ForeArm_L'),u=B.clone().sub(A),L=u.length();u.divideScalar(L);
  // Per angle around the arm: the skin stays under the sleeve surface in the same direction.
  const e1=new T.Vector3(0,0,1).cross(u).normalize(),e2=new T.Vector3().crossVectors(u,e1),v=new T.Vector3();
  const polarArm=i=>{v.set(p.getX(i),p.getY(i),p.getZ(i)).sub(A);const t=v.dot(u)/L;v.addScaledVector(u,-v.dot(u));return {t,r:v.length(),a:Math.atan2(v.dot(e2),v.dot(e1))};};
  const sleeve=tee.map(polarArm).filter(o=>o.t>.2&&o.t<.72&&o.r<.1);
  let checked=0;
  for(const i of group(lylu,'Skin')){
   const o=polarArm(i);if(o.t<.25||o.t>.65)continue;
   const near=sleeve.filter(s=>Math.abs(s.t-o.t)<.08&&Math.abs(Math.atan2(Math.sin(s.a-o.a),Math.cos(s.a-o.a)))<.35).map(s=>s.r).sort((a,b)=>a-b);
   if(!near.length)continue;checked++;
   assert.ok(o.r<near[near.length>>1],'bras dans la manche ('+level+') : '+o.r.toFixed(3)+' / '+near[near.length>>1].toFixed(3));
  }
  assert.ok(checked>=6);
 }
});

test('LYLU civil : set(0) après set(1) revient exactement à la silhouette de départ, et le fusil suit le dos',()=>{
 const lylu=loadLylu(),shape=createLyluCivilShape(T,lylu.root);
 shape.set(0);const lean=Array.from(lylu.position().array);
 assert.ok(shape.backShift(0)<0&&shape.backShift(0)>-.035,'dos du t-shirt ajusté plus proche : '+shape.backShift(0));
 shape.set(1);assert.ok(shape.backShift(1)>shape.backShift(0),'le dos s’épaissit avec l’entraînement');
 shape.set(0);assert.deepEqual(Array.from(lylu.position().array),lean);
 const civ=readFileSync(new URL('../dist/lylu-civil-hideout.js',import.meta.url),'utf8');
 assert.match(civ,/hasLyluCivilGarments\(visual\)\?createLyluCivilShape/);
 assert.ok(shape.fitted);assert.match(civ,/if\(!shape\?\.fitted\)shape=createAthleticShape/,'repli sur la déformation générique si le modèle change');
 assert.match(civ,/rackRoot\.position\.copy\(rackBase\)\.addScaledVector\(rackBack,shape\.backShift\(level\)\)/);
});
