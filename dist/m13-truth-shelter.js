import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';

export const TRUTH_SHELTER_ASSET=new URL('./assets/m13/truth-shelter.pwm.gz',import.meta.url);
export function truthShelterCollisions(site){
 if(!site)return [];
 const post=(offset,i)=>({id:'m13-auvent-verite-pied-'+i,kind:'abri du poste Vérité',x:site.x+offset,z:site.z-.448,y:site.y+1.25,hx:.085,hz:.085,height:1.28,navPad:0});
 return [
  ...[-1.03,1.03].map(post),
  {id:'m13-auvent-verite-dos',kind:'abri du poste Vérité',x:site.x,z:site.z-.45,y:site.y+1.32,hx:1.02,hz:.065,height:.83,navPad:0},
  ...[-.805,-.275,.255,.785].map((z,i)=>({id:'m13-auvent-verite-toit-'+i,kind:'abri du poste Vérité',x:site.x,z:site.z+z,y:site.y+2.424+(z+.94)*.14,hx:1.52,hz:.265,height:.246,navPad:0}))
 ];
}

export function createM13TruthShelter(T,parent,mats,site,{fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='M13 / auvent du poste Vérité';group.position.set(site.x,site.y,site.z);parent.add(group);
 const palette={
  dark:new T.MeshStandardMaterial({color:0x394550,roughness:.72,metalness:.27,emissive:0x314251,emissiveIntensity:.23}),
  metal:new T.MeshStandardMaterial({color:0x82919c,roughness:.56,metalness:.42,emissive:0x374a53,emissiveIntensity:.29}),
  canopy:new T.MeshStandardMaterial({color:0x587681,roughness:.68,metalness:.25,emissive:0x29414a,emissiveIntensity:.32}),
  frosted:new T.MeshStandardMaterial({color:0xb8c3be,roughness:.7,emissive:0xb9c7bc,emissiveIntensity:.60})
 };
 if(mats.steel.roughnessMap)palette.metal.roughnessMap=mats.steel.roughnessMap;
 const add=(geometry,material,x=0,y=0,z=0)=>{
  const o=new T.Mesh(geometry,palette[material]);o.position.set(x,y,z);o.name='Auvent / '+material;o.receiveShadow=true;o.userData.noWorldShadow=true;group.add(o);return o;
 };
 const fallback=[
  ...[-1.03,1.03].map(x=>add(new T.BoxGeometry(.154,2.55,.158),'dark',x,1.32,-.448)),
  add(new T.BoxGeometry(2.02,.81,.127),'canopy',0,1.725,-.445),
  add(new T.BoxGeometry(3.04,.132,2.03),'canopy',0,2.624,0)
 ];
 fallback.at(-1).rotation.x=-Math.atan2(.27,1.89);
 let mode='loading',triangles=0,bytes=0,disposed=false;
 const ready=(async()=>{
  try{
   const r=await fetchImpl(TRUTH_SHELTER_ASSET,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Auvent Vérité indisponible');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>1700||packed.length>22000||
      model.primitives.length!==4||new Set(model.primitives.map(a=>a.material)).size!==4||
      model.primitives.some(p=>!Object.hasOwn(palette,p.material))){
    for(const a of model.primitives)a.geometry.dispose();throw Error('Auvent Vérité hors budget');
   }
   for(const p of model.primitives)add(p.geometry,p.material);
   for(const o of fallback){o.geometry.dispose();o.removeFromParent();}
   triangles=model.triangles;bytes=packed.length;mode='blender';return true;
  }catch{if(!disposed)mode='native';return false;}
 })();
 return {ready,stats:()=>({mode,triangles,bytes,batches:group.children.length}),
  dispose(){if(disposed)return;disposed=true;for(const o of [...group.children])o.geometry.dispose();
   for(const m of Object.values(palette))m.dispose();group.removeFromParent();}};
}
