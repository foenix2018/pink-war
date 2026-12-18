import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {createContactShadows} from './contact-shadows.js';
import {watchShadows} from './shadow-options.js';

const IDS=/^v4-stase-[0-4]$/;
export function isStaseService278(id){return typeof id==='string'&&IDS.test(id);}
export const STASE_SERVICE_ORIGIN=Object.freeze([-79,8,-33]);
export function attachStaseService278(T,root,mats,props,{compact,light,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='M13 / matériel du hall de stase';group.position.set(...STASE_SERVICE_ORIGIN);root.add(group);
 const sites=props.filter(s=>isStaseService278(s.id));
 const palette=Object.fromEntries([
  ['acier','steel',0x91a3af,.62,.56,.27],['graphite','dark',0x586776,.82,.22,.21],
  ['matelas','ceramic',0xaec1bf,.82,.06,.36]
 ].map(([label,key,c,roughness,metalness,fill])=>{
  const m=mats[key].clone();m.color.setHex(c);m.roughness=roughness;m.metalness=metalness;m.normalScale?.set(.21,.21);
  m.emissive.setHex(c);m.emissiveMap=m.map;m.emissiveIntensity=fill;return [label,m];
 }));
 palette.opal=new T.MeshStandardMaterial({color:0xb6d5e0,emissive:0x69cbe5,emissiveIntensity:.71,roughness:.5});
 palette.verre=new T.MeshPhysicalMaterial({color:0x81b3c2,opacity:.23,transparent:true,depthWrite:false,roughness:.28,metalness:.18,clearcoat:.32,side:T.DoubleSide,forceSinglePass:true});
 const shade=createContactShadows(T,root,sites.length,{rectangular:true,opacity:.70,name:'M13 / ancrage du mobilier de stase'});
 const positionShadows=()=>shade.update(sites.map(s=>({x:s.x,y:s.y+.027,z:s.z,w:s.w*1.12,d:s.d*1.12})));
 const wash=light?.(-84.05,9.95,-26.35,0xbbebff,24,7);
 if(wash)wash.stase278=true;
 let disposed=false,mode='loading',triangles=0,bytes=0;
 const unwatch=watchShadows(on=>{if(on&&mode!=='loading')positionShadows();});
 function add(g,k,x=0,y=0,z=0){
  const o=new T.Mesh(g,palette[k]);o.position.set(x,y,z);o.userData.noWorldShadow=true;o.receiveShadow=k!=='verre';
  o.name='Stase / '+k;o.updateMatrix();o.matrixAutoUpdate=false;group.add(o);
 }
 function native(){
  for(const s of sites){
   const [x,y,z]=[s.x-STASE_SERVICE_ORIGIN[0],s.y-STASE_SERVICE_ORIGIN[1],s.z-STASE_SERVICE_ORIGIN[2]];
   const box=(dx,dy,dz,w,h,d,m)=>add(new T.BoxGeometry(w,h,d),m,x+dx,y+dy,z+dz);
   if(s.material==='sample'){box(0,.19,0,s.w*.86,.38,s.d*.86,'graphite');box(0,s.h*.48,0,s.w*.72,s.h*.65,s.d*.72,'verre');box(0,s.h*.91,0,s.w*.8,s.h*.15,s.d*.8,'acier');continue;}
   for(const a of [-1,1])for(const b of [-1,1])box(s.w*.36*a,s.h*.35,s.d*.32*b,.061,s.h*.70,.062,'acier');
   box(0,s.h*.75,0,s.w*.9,.09,s.d*.88,'acier');
   box(0,s.h*.80,0,s.w*.86,.09,s.d*.81,s.material==='med'?'matelas':'graphite');
  }
  positionShadows();mode='native';return false;
 }
 const ready=(async()=>{
  try{
   if(sites.length!==5)throw Error('emprises stase incomplètes');
   const url=new URL('./assets/m13/refit278/'+(compact?'compact':'standard')+'.pwm.gz',import.meta.url);
   const res=await fetchImpl(url,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!res.ok)throw Error('mobilier indisponible');
   const packed=new Uint8Array(await res.arrayBuffer());
   if(packed.length>35000)throw Error('mobilier hors budget');
   const buf=gunzipSync(packed),model=parsePWM(T,buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength));
   if(disposed||model.triangles<=0||model.triangles>2760||model.primitives.length!==5||new Set(model.primitives.map(a=>a.material)).size!==5||model.primitives.some(a=>!Object.hasOwn(palette,a.material))){
    model.primitives.forEach(a=>a.geometry.dispose());return disposed?false:native();
   }
   for(const a of model.primitives)add(a.geometry,a.material);
   triangles=model.triangles;bytes=packed.length;mode='blender';positionShadows();return true;
  }catch{return disposed?false:native();}
 })();
 return {ready,sync:positionShadows,stats:()=>({mode,triangles,bytes,batches:group.children.length,props:sites.length,emitters:Number(!!wash)}),dispose(){
  if(disposed)return;disposed=true;if(wash)wash.intensity=0;unwatch();shade.dispose();for(const o of group.children)o.geometry.dispose();for(const m of Object.values(palette))m.dispose();group.clear();group.removeFromParent();
 }};
}
