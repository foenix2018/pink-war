import * as T from './vendor/three.webgpu.min.js';
import {parsePWM} from './blender-models.js';
import {carbonUV,ultimateMaterials} from './hero-ultimate-carbon.js';
import {ARM_MODULE_ANCHORS} from './arm-module-anchors.js';

// Module d'avant-bras gauche de GHJU et LYLU (tools/blender/arm_module.py) : petit canon à énergie électrique côté pouce,
// grappin à treuil côté auriculaire et émetteur du bouclier devant. Une pièce rigide portée par l'os LeftForeArm, modélisée
// en pose de liaison sur les lames Ultimate Carbon : elle suit exactement l'avant-bras animé. Les bouches du canon et du
// grappin sont des points attachés au même os (ARM_MODULE_ANCHORS), lus par les effets de tir.
const BASE=new URL('./assets/heroes/',import.meta.url).href;
let file=null;
export const loadArmModule=()=>file??=fetch(BASE+'arm_module_L.pwm').then(r=>{if(!r.ok)throw Error('arm_module_L '+r.status);return r.arrayBuffer();}).then(b=>parsePWM(T,b));
export const ARM_MODULE_BONE='LeftForeArm';
export const armAccent=profile=>(profile?.masculine||profile?.id==='lylu')?0x3fa8ff:0xff1f8f;

export function armModuleMaterials(profile,shared=null){
 const accent=armAccent(profile),uc=shared||ultimateMaterials(profile),own=shared?[]:Object.values(uc);
 const white=new T.Color(0xffffff),bright=new T.Color(accent).lerp(white,.55);
 const extra={
  am_copper:new T.MeshStandardMaterial({name:'Module bras / bobines',color:0xb4703c,metalness:.92,roughness:.3}),
  am_cable:new T.MeshStandardMaterial({name:'Module bras / câble',color:0x3d4852,metalness:.82,roughness:.38}),
  am_anchor:new T.MeshStandardMaterial({name:'Module bras / ancre repliée',color:0x8d99a5,metalness:.88,roughness:.3}),
  am_charge:new T.MeshBasicMaterial({name:'Module bras / fioles de charge',color:accent,toneMapped:false}),
  am_lens:new T.MeshBasicMaterial({name:'Module bras / lentilles',color:bright,toneMapped:false})
 };
 return {materials:{...uc,...extra},owned:[...own,...Object.values(extra)],accent};
}

// Shares the Ultimate Carbon finishes of the hero (weave maps included) when the suit is installed.
export function attachArmModule(model,profile,{load=loadArmModule,materials=model.shadowUnit?.ultimate?.materials||null}={}){
 const bone=model.actor.bone(ARM_MODULE_BONE),index=model.actor.bones.indexOf(bone),data=model.actor.data.bones[index];
 const root=new T.Group();root.name='Module d’avant-bras gauche / grappin + canon à énergie';
 new T.Matrix4().fromArray(data.inverse).decompose(root.position,root.quaternion,root.scale);bone.add(root);
 const {materials:M,owned,accent}=armModuleMaterials(profile,materials),geometries=[];
 // Points in bind-pose model space, carried by the same bone: muzzles and their aiming points 10 cm ahead.
 const point=(name,p)=>{const o=new T.Object3D();o.name=name;o.position.fromArray(p);root.add(o);return o;};
 const ahead=(p,d)=>p.map((v,i)=>v+d[i]*.1);
 const A=ARM_MODULE_ANCHORS;
 const cannon={muzzle:point('Canon / bouche',A.cannon.muzzle),aim:point('Canon / visée',ahead(A.cannon.muzzle,A.cannon.direction))};
 const grapple={muzzle:point('Grappin / bouche',A.grapple.muzzle),aim:point('Grappin / visée',ahead(A.grapple.muzzle,A.grapple.direction))};
 const shield={center:point('Bouclier / émetteur',A.shield.center)};
 const base={charge:M.am_charge.color.clone(),lens:M.am_lens.color.clone()};
 let loaded=false,disposed=false,triangles=0,visible=true;
 const ready=load().then(({primitives})=>{
  if(disposed)return false;
  for(const prim of primitives){
   if(prim.material==='uc_carbon')carbonUV(prim.geometry);
   geometries.push(prim.geometry);const mesh=new T.Mesh(prim.geometry,M[prim.material]||M.uc_carbon);
   mesh.name='Module bras / '+prim.material;mesh.castShadow=!mesh.material.isMeshBasicMaterial;mesh.receiveShadow=true;mesh.layers.mask=model.root.layers.mask;
   root.add(mesh);triangles+=prim.triangles;
  }
  loaded=true;root.visible=visible;return true;
 }).catch(error=>{if(typeof window!=='undefined')console.warn('Module de bras indisponible',error);return false;});
 const world=(o,v=new T.Vector3())=>{o.updateWorldMatrix(true,false);return o.getWorldPosition(v);};
 return {
  root,ready,materials:M,accent,cannon,grapple,shield,
  get loaded(){return loaded;},get triangles(){return triangles;},
  setVisible(on){visible=!!on;root.visible=visible;},
  // L'ancre repliée dans le tube disparaît quand elle est lancée (l'effet du grappin dessine l'ancre en vol).
  setAnchor(stowed){for(const m of root.children)if(m.name==='Module bras / am_anchor')m.visible=!!stowed;},
  // 0 = repos, 1 = pleine charge : les fioles et la lentille passent du ton de l'armure au blanc chaud.
  setCharge(k){k=Math.max(0,Math.min(1,k));M.am_charge.color.copy(base.charge).lerp(new T.Color(0xffffff),k*.6).multiplyScalar(1+k*1.4);M.am_lens.color.copy(base.lens).multiplyScalar(1+k*2.2);},
  // Bouche et direction de tir du canon (ou du grappin) dans le repère monde.
  aim(which='cannon',origin=new T.Vector3(),direction=new T.Vector3()){const s=which==='grapple'?grapple:cannon;world(s.muzzle,origin);world(s.aim,direction).sub(origin).normalize();return {origin,direction};},
  stats:()=>({loaded,triangles,draws:root.children.filter(c=>c.isMesh).length}),
  dispose(){disposed=true;root.removeFromParent();for(const g of geometries)g.dispose();for(const m of owned)m.dispose();}
 };
}
