// Passive glass: effective in both renderer paths, without a second full-scene pass.
export const VESPER_GLASS=Object.freeze({
 clear:Object.freeze({color:0x879ca5,opacity:.26,roughness:.14,metalness:.18,envMapIntensity:1.04,clearcoat:1,clearcoatRoughness:.11,ior:1.48}),
 petrol:Object.freeze({color:0x657981,opacity:.33,roughness:.22,metalness:.20,envMapIntensity:.91,clearcoat:.87,clearcoatRoughness:.17,ior:1.48}),
});
export function createVesperGlass(T,initialEnv){
 const panels=Object.fromEntries(Object.entries(VESPER_GLASS).map(([k,p])=>[k,new T.MeshPhysicalMaterial({
  ...p,transparent:true,depthWrite:false,envMap:initialEnv,name:'Vesper / verre '+k
 })]));
 let source=initialEnv?'éclairage de secours':'aucune';
 return {panels,bindSky(texture){
   if(!texture?.isTexture)return false;
   for(const p of Object.values(panels)){p.envMap=texture;p.needsUpdate=true;}
   source='ciel de JANUS';return true;
  },facts:()=>({source,panes:Object.keys(panels).length,transparent:Object.values(panels).every(m=>m.transparent&&m.opacity<.45)}),
  dispose(){for(const p of Object.values(panels))p.dispose();}
 };
}

export function subtractFacadeWindows(z1,z2,y1,y2,openings){
 const good=x=>x.z2-x.z1>.002&&x.y2-x.y1>.002;
 let solid=[{z1,z2,y1,y2}];
 for(const c of openings)solid=solid.flatMap(t=>{
  const z1=Math.max(c.z1,t.z1),z2=Math.min(c.z2,t.z2),y1=Math.max(c.y1,t.y1),y2=Math.min(c.y2,t.y2);
  if(z2-z1<=.001||y2-y1<=.001)return [t];
  return [{z1:t.z1,z2:z1,y1:t.y1,y2:t.y2},{z1:z2,z2:t.z2,y1:t.y1,y2:t.y2},
   {z1,z2,y1:t.y1,y2:y1},{z1,z2,y1:y2,y2:t.y2}].filter(good);
 });
 return solid;
}
