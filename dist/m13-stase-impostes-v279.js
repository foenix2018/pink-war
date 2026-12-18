import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';

export const STASE_BAYS_279=Object.freeze([
 Object.freeze({side:'nord',dx:0,dz:-16,nx:0,nz:-1,yaw:Math.PI}),
 Object.freeze({side:'est',dx:17,dz:0,nx:1,nz:0,yaw:Math.PI/2}),
 Object.freeze({side:'ouest',dx:-17,dz:0,nx:-1,nz:0,yaw:-Math.PI/2})
]);
export function staseBayBodies279(room,y){
 return STASE_BAYS_279.map(b=>({kind:'stase-imposte-'+b.side,x:room.x+b.dx,z:room.z+b.dz,y:y+3.664,height:6.336,hx:b.nx?.14:4,hz:b.nz?.14:4,surface:'verre'}));
}
export function attachStaseBays279(T,parent,mats,r,y,{compact,light,env=()=>null,envReady,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='M13 / trois impostes de stase';group.position.set(r.x,y,r.z);parent.add(group);
 const palette=Object.fromEntries([['acier','steel',0x9caab4,.65,.49,.30],['joint','dark',0x687987,.83,.26,.25]].map(([label,key,c,roughness,metalness,fill])=>{
  const m=mats[key].clone();m.color.setHex(c);m.roughness=roughness;m.metalness=metalness;m.normalScale?.set(.24,.24);
  m.emissive.setHex(c);m.emissiveMap=m.map;m.emissiveIntensity=fill;return [label,m];
 }));
 palette.opal=new T.MeshStandardMaterial({color:0xc9dce6,emissive:0xc8eeff,emissiveIntensity:.90,roughness:.48,side:T.DoubleSide});
 palette.verre=new T.MeshPhysicalMaterial({color:0x90b6c4,opacity:.27,transparent:true,depthWrite:false,roughness:.21,metalness:.18,clearcoat:.68,clearcoatRoughness:.22,envMapIntensity:.74,side:T.DoubleSide,forceSinglePass:true});
 let mode='native',triangles=0,bytes=0,disposed=false,fallback=[],ownedSky=null;
 function add(geometry,material,x=0,yy=0,z=0,yaw=0){
  const o=new T.Mesh(geometry,palette[material]);o.position.set(x,yy,z);o.rotation.y=yaw;o.userData.noWorldShadow=true;o.receiveShadow=material!=='verre'&&material!=='opal';
  o.name='Stase imposte / '+material;o.updateMatrix();o.matrixAutoUpdate=false;group.add(o);return o;
 }
 for(const s of STASE_BAYS_279){
  fallback.push(add(new T.PlaneGeometry(8,5.08),'verre',s.dx,6.74,s.dz,s.yaw));
  fallback.push(add(new T.BoxGeometry(8.15,.77,.54),'acier',s.dx,9.615,s.dz,s.yaw));
  fallback.push(add(new T.BoxGeometry(8.1,.576,.41),'acier',s.dx,3.952,s.dz,s.yaw));
 }
 // Light descriptors replace the omitted north light strips; active GPU pool size is unchanged.
 const emitters=[[-16.36,9.05,-2.14],[0,9.04,-15.27],[16.36,9.05,2.14]].map(([x,h,z])=>light?.(r.x+x,y+h,r.z+z,0xbce9f7,27,12)).filter(Boolean);
 for(const l of emitters)l.stase279=true;
 const ready=(async()=>{
  try{
   const url=new URL('./assets/m13/refit279/'+(compact?'compact':'standard')+'.pwm.gz',import.meta.url);
   const res=await fetchImpl(url,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!res.ok)throw Error('impostes indisponibles');
   const packed=new Uint8Array(await res.arrayBuffer());
   if(packed.length>18000)throw Error('impostes hors budget');
   const buf=gunzipSync(packed),model=parsePWM(T,buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength));
   if(disposed||model.triangles<=0||model.triangles>560||model.primitives.length!==4||new Set(model.primitives.map(a=>a.material)).size!==4||model.primitives.some(a=>!Object.hasOwn(palette,a.material))){
    model.primitives.forEach(a=>a.geometry.dispose());return false;
   }
   for(const a of model.primitives)add(a.geometry,a.material);
   for(const a of fallback){a.removeFromParent();a.geometry.dispose();}fallback=[];
   triangles=model.triangles;bytes=packed.length;mode='blender';return true;
  }catch{return false;}
 })().finally(async()=>{await envReady;if(!disposed){const sky=env();if(sky){
  if(sky.mapping!==T.EquirectangularReflectionMapping){ownedSky=sky.clone();ownedSky.mapping=T.EquirectangularReflectionMapping;ownedSky.needsUpdate=true;}
  palette.verre.envMap=ownedSky||sky;palette.verre.envMapRotation.y=-.83;palette.verre.needsUpdate=true;
 }}});
 return {ready,stats:()=>({mode,triangles,bytes,bays:STASE_BAYS_279.length,batches:group.children.length,emitters:emitters.length}),dispose(){
  if(disposed)return;disposed=true;for(const e of emitters)e.intensity=0;for(const o of group.children)o.geometry.dispose();for(const m of Object.values(palette))m.dispose();ownedSky?.dispose();group.clear();group.removeFromParent();
 }};
}
