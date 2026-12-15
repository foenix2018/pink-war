// Shared architectural glass contract. It does not change distant façades,
// screens, emissive diffusers or navigation. Supply an actual environment map.
export const ARCHITECTURAL_GLAZING=Object.freeze({
 clear:Object.freeze({color:0x9eb0ba,opacity:.22,roughness:.13,metalness:.04,envMapIntensity:1.26,clearcoat:1,clearcoatRoughness:.10,ior:1.48}),
 smoked:Object.freeze({color:0x778893,opacity:.31,roughness:.18,metalness:.06,envMapIntensity:1.08,clearcoat:.91,clearcoatRoughness:.14,ior:1.48}),
});
export function createArchitecturalGlazing(T,environment){
 const panels=Object.fromEntries(Object.entries(ARCHITECTURAL_GLAZING).map(([id,profile])=>
  [id,new T.MeshPhysicalMaterial({...profile,name:'Vitrage architectural / '+id,envMap:environment,transparent:true,depthWrite:false,forceSinglePass:true})]));
 return {panels,bindEnvironment(map){
  if(!map?.isTexture)return false;
  for(const m of Object.values(panels)){m.envMap=map;m.needsUpdate=true;}
  return true;
 },dispose(){Object.values(panels).forEach(m=>m.dispose());}};
}
