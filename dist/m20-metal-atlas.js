const root=new URL('./assets/m20-workshop/',import.meta.url);
export const M20_METAL_ATLAS=Object.freeze(['metal-albedo.webp','metal-normal.webp','metal-orm.webp']);

// Shared by the complete workshop kit and the turbine. One map set per scene.
export function createM20MetalAtlas(T,{compact=false}={}){
 const loader=new T.TextureLoader();let all=null,disposed=false,loaded=0;const owned=new Set();
 const ready=()=>all??=Promise.all(M20_METAL_ATLAS.map(async (name,i)=>{
  const t=await loader.loadAsync(new URL(name+'?v=pbr-metal-1',root).href);
  if(disposed){t.dispose();return null;}
  owned.add(t);t.flipY=false;t.colorSpace=i===0?T.SRGBColorSpace:T.NoColorSpace;
  t.anisotropy=compact?2:4;t.needsUpdate=true;return t;
 })).then(maps=>{if(maps.every(Boolean))loaded=maps.length;return maps;}).catch(()=>null);
 return {
  ready,
  async apply(scene){
   const maps=await ready();if(!maps?.every(Boolean)||disposed)return false;
   const [map,normalMap,packed]=maps;
   scene.traverse(o=>{
    if(!o.isMesh||!o.geometry?.attributes.uv)return;
    for(const material of [].concat(o.material)){
     Object.assign(material,{map,normalMap,roughnessMap:packed,metalnessMap:packed,roughness:1,metalness:1});
     material.normalScale.setScalar(compact?.49:.65);material.needsUpdate=true;
    }
   });
   return true;
  },
  stats:()=>loaded,
  dispose(){disposed=true;for(const t of owned)t.dispose();owned.clear();},
 };
}
