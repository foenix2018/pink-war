import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {STREET_FIXTURES,STREET_LEVEL} from './m13-civic-street-plan.js';

export const CIVIC_STREET_MODEL=new URL('./assets/m13/civic-street.pwm.gz',import.meta.url);
export function createM13CivicStreet(T,root,{fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='M13 / mobilier du quartier';root.add(group);
 const palette=Object.fromEntries([
  ['concrete',0x989286,.90,.05],['earth',0x433830,1,0],['iron',0x515e69,.72,.24],
  ['wood',0x87664a,.78,.08],['leaf',0x567052,.89,.02],['leafLight',0x819657,.82,.02]
 ].map(([k,color,roughness,metalness])=>[k,new T.MeshStandardMaterial({color,roughness,metalness,
  side:k.startsWith('leaf')?T.DoubleSide:T.FrontSide,emissive:k.startsWith('leaf')?0x405035:0x514b43,emissiveIntensity:.055})]));
 // Small shared surface maps keep weathering visible up close without downloading texture sets.
 const surfaceMaps=['concrete','wood','earth'].map((key)=>{
  const n=64,rgba=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const k=(y*n+x)*4,u=x/n*2*Math.PI,v=y/n*2*Math.PI;
   const fleck=Math.sin(u*19+v*21)*Math.sin(u*28-v*17);
   const forms=key==='wood'?Math.cos(v*9+.38*Math.sin(u)+.5*Math.cos(u*2+v*3)):.63*Math.sin(u*3+v*4)+.37*Math.cos(u*5-v*7);
   const dry=(fleck*.06+forms*(key==='wood'?.095:.08));
   const b=Math.max(0,Math.min(255,235+dry*175));
   rgba[k]=b;rgba[k+1]=b;rgba[k+2]=b;rgba[k+3]=255;
  }
  const map=new T.DataTexture(rgba,n,n);map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;
  palette[key].map=map;return map;
 });
 let loaded='loading',triangles=0,bytes=0,disposed=false;
 function add(geometry,material){
  const o=new T.Mesh(geometry,palette[material]);o.receiveShadow=true;o.userData.noWorldShadow=true;group.add(o);return o;
 }
 function fallback(){
  for(const [x,z,r] of STREET_FIXTURES.planters){
   const o=add(new T.CylinderGeometry(.72,.58,.54,8), 'concrete');o.position.set(x,STREET_LEVEL+.27,z);o.rotation.y=r;
   const g=new T.IcosahedronGeometry(.42,0);const leaf=add(g,'leaf');leaf.position.set(x,STREET_LEVEL+.67,z);leaf.scale.set(1.37,.76,1);
  }
  for(const [x,z,r] of STREET_FIXTURES.seats){
   const o=add(new T.BoxGeometry(1.6,.083,.46),'wood');o.position.set(x,STREET_LEVEL+.50,z);o.rotation.y=r;
   for(const s of [-1,1]){const k=add(new T.BoxGeometry(.11,.47,.38),'iron');k.position.set(x+s*.58,STREET_LEVEL+.235,z);k.rotation.y=r;}
  }
  loaded='native';
 }
 const ready=(async()=>{
  try{
   const r=await fetchImpl(CIVIC_STREET_MODEL,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Mobilier indisponible');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>4000||model.primitives.length!==6||model.primitives.some(o=>!palette[o.material])){
    for(const o of model.primitives)o.geometry.dispose();throw Error('Mobilier hors budget');
   }
   for(const {geometry,material} of model.primitives)add(geometry,material);
   loaded='blender';triangles=model.triangles;bytes=packed.byteLength;return true;
  }catch{if(!disposed)fallback();return false;}
 })();
 return {ready,stats:()=>({mode:loaded,triangles,bytes,batches:group.children.length}),
  dispose(){if(disposed)return;disposed=true;for(const o of group.children)o.geometry.dispose();
   for(const m of Object.values(palette))m.dispose();for(const t of surfaceMaps)t.dispose();group.clear();group.removeFromParent();}};
}
