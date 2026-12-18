import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';

export const STASE_BRIDGE_275=Object.freeze({x1:-82.5,x2:-75.5,z1:-14,z2:8.5});
export function staseBridgeRail275(x,z,a,b){
 return x===a&&z===-14&&((x===-82.5&&b===15.5)||(x===-75.5&&b===8.5));
}
export function attachStaseBridge275(T,parent,y,mats,{compact,light,legacy,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='M13 / jonction Archives et Stase';parent.add(group);
 const palette=Object.fromEntries([['plaque','wornFloor',0x9ca6af,.72,.38],['acier','steel',0x7d8c99,.72,.44],['joint','dark',0x43505b,.93,.12]].map(([k,source,c,r,m])=>{
  const q=mats[source].clone();q.color.setHex(c);q.roughness=r;q.metalness=m;q.normalScale?.set(.30,.30);
  q.emissive.setHex(0x9ca8b1);q.emissiveIntensity=k==='plaque'?.14:k==='acier'?.19:.075;q.emissiveMap=q.map;return [k,q];
 }));
 palette.opal=new T.MeshStandardMaterial({color:0xe4c49a,emissive:0xffbf73,emissiveIntensity:.75,roughness:.43});
 let mode='loading',revision=0,triangles=0,bytes=0,disposed=false,fallback=null;
 const sources=[];
 const ready=(async()=>{
  try{
   async function load(version) {
    const url=new URL('./assets/m13/refit'+version+'/'+(compact?'compact':'standard')+'.pwm.gz',import.meta.url);
    const r=await fetchImpl(url,{signal:globalThis.AbortSignal?.timeout?.(6000)});
    if(!r.ok)throw Error('passerelle indisponible');
    const packed=new Uint8Array(await r.arrayBuffer());
    if(packed.length>18000)throw Error('passerelle hors budget');
    const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
    if(model.triangles<=0||model.triangles>(version===276?1500:420)||model.primitives.length!==4||new Set(model.primitives.map(a=>a.material)).size!==4||model.primitives.some(a=>!Object.hasOwn(palette,a.material))){
     for(const a of model.primitives)a.geometry.dispose();throw Error('géométrie inattendue');
    }
    return {model,packed};
   }
   let asset;
   try{asset=await load(276);revision=276;}catch{if(!disposed){asset=await load(275);revision=275;}}
   if(disposed){asset?.model.primitives.forEach(a=>a.geometry.dispose());return false;}
   const {model,packed}=asset;
   for(const a of model.primitives){
    const o=new T.Mesh(a.geometry,palette[a.material]);o.name='Passerelle Stase / '+a.material;o.position.set(-79,y,-2.75);
    o.receiveShadow=true;o.userData.noWorldShadow=true;o.updateMatrix();o.matrixAutoUpdate=false;group.add(o);
   }
   for(const [x,z] of [[-82.12,-10.80],[-75.88,5.30]]){const l=light?.(x,y+.20,z,0xffcf97,12,5.6);if(l)sources.push(l);}
   triangles=model.triangles;bytes=packed.length;mode='blender';return true;
  }catch{
   if(disposed)return false;
   fallback=new T.Group();group.add(fallback);legacy?.(fallback,STASE_BRIDGE_275);mode='native';return false;
  }
 })();
 return {ready,stats:()=>({mode,revision,triangles,bytes,batches:mode==='blender'?group.children.length:0,emitters:sources.length}),dispose(){
  if(disposed)return;disposed=true;for(const l of sources)l.intensity=0;group.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
  for(const m of Object.values(palette))m.dispose();group.clear();group.removeFromParent();
 }};
}
