import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';

export const STASE_TRANSOM_277=Object.freeze({kind:'stase-transom',x:-79,z:-17.63,hx:4,hz:.10,base:4.20,height:5.10,surface:'verre'});
export function createStasePortal277(T,parent,mats,r,y,{compact,light,env=()=>null,envReady,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='M13 / portail technique Stase';group.position.set(r.x,y,r.z+r.d/2);parent.add(group);
 const palette=Object.fromEntries([['acier','steel',0x9caab4,.54,.52],['joint','dark',0x697882,.82,.22]].map(([label,key,c,roughness,metalness])=>{
  const m=mats[key].clone();m.color.setHex(c);m.roughness=roughness;m.metalness=metalness;m.normalScale?.set(.28,.28);
  m.emissive.setHex(c);m.emissiveMap=m.map;m.emissiveIntensity=label==="acier"?.34:.24;return [label,m];
 }));
 palette.opal=new T.MeshStandardMaterial({color:0xbfdce6,emissive:0xc2ecff,emissiveIntensity:1.04,roughness:.43});
 palette.verre=new T.MeshPhysicalMaterial({color:0x9cc3cf,opacity:.22,transparent:true,depthWrite:false,roughness:.20,metalness:.20,clearcoat:.74,clearcoatRoughness:.17,envMapIntensity:.85,side:T.DoubleSide,forceSinglePass:true});
 let mode='native',triangles=0,bytes=0,disposed=false,fallback=[],ownedSky=null;
 function add(geometry,material,x=0,yy=0,z=0,pool=group){
  const o=new T.Mesh(geometry,palette[material]);o.position.set(x,yy,z);o.userData.noWorldShadow=true;o.receiveShadow=material!=='verre'&&material!=='opal';
  o.name='Stase / '+material;pool.add(o);return o;
 }
 fallback.push(add(new T.PlaneGeometry(8,5.1),'verre',0,6.75,.37));
 for(const side of [-1,1])fallback.push(add(new T.BoxGeometry(.30,5.2,.27),'acier',side*4.15,2.6,.38));
 fallback.push(add(new T.BoxGeometry(8.1,1,.25),'joint',0,9.5,.40));
 const emitters=[-1,1].map(s=>light?.(r.x+s*4.22,y+3.00,r.z+r.d/2+1.05,0xc0e6f4,38,11)).filter(Boolean);for(const l of emitters)l.stase277=true;
 const ready=(async()=>{
  try{
   const url=new URL('./assets/m13/refit277/'+(compact?'compact':'standard')+'.pwm.gz',import.meta.url);
   const res=await fetchImpl(url,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!res.ok)throw Error('portail indisponible');
   const packed=new Uint8Array(await res.arrayBuffer());
   if(packed.length>12000)throw Error('portail hors budget');
   const buf=gunzipSync(packed),model=parsePWM(T,buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength));
   if(disposed||model.triangles<=0||model.triangles>420||model.primitives.length!==4||new Set(model.primitives.map(a=>a.material)).size!==4||model.primitives.some(a=>!Object.hasOwn(palette,a.material))){
    model.primitives.forEach(a=>a.geometry.dispose());return false;
   }
   for(const a of model.primitives)add(a.geometry,a.material);
   for(const a of fallback){a.removeFromParent();a.geometry.dispose();}fallback=[];
   triangles=model.triangles;bytes=packed.length;mode='blender';return true;
  }catch{return false;}
 })().finally(async()=>{await envReady;if(!disposed){const map=env();if(map){
  if(map.mapping!==T.EquirectangularReflectionMapping){ownedSky=map.clone();ownedSky.mapping=T.EquirectangularReflectionMapping;ownedSky.needsUpdate=true;}
  palette.verre.envMap=ownedSky||map;palette.verre.envMapRotation.y=-.83;palette.verre.needsUpdate=true;
 }}});
 return {ready,stats:()=>({mode,triangles,bytes,batches:group.children.length,emitters:emitters.length}),dispose(){
  if(disposed)return;disposed=true;for(const e of emitters)e.intensity=0;for(const o of group.children)o.geometry.dispose();for(const m of Object.values(palette))m.dispose();ownedSky?.dispose();group.clear();group.removeFromParent();
 }};
}
