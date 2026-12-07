// One shared pool per hideout. Authored roughness, not new meshes or lights.
export const AEGIS_FINISHES=Object.freeze({
 walnut:Object.freeze({file:'noyer-huile.webp',roughness:.72,metalness:0,bump:.0014}),
 plaster:Object.freeze({file:'enduit-mineral.webp',roughness:.91,metalness:0,bump:.0032}),
 brushed:Object.freeze({file:'inox-satine.webp',roughness:.41,metalness:.63,compactMetalness:.43}),
 tile:Object.freeze({file:'dalles-minerales.webp',roughness:.80,metalness:0}),
 enamel:Object.freeze({file:'email-vitrifie.webp',roughness:.31,metalness:0}),
});

export async function loadAegisFinishMaps(load,{low=false}={}){
 const maps=new Map();
 await Promise.all(Object.entries(AEGIS_FINISHES).map(async([key,spec])=>{
  try{
   const t=await load(spec.file,{space:'aegis-finishes',color:true});
   maps.set(key,t);
  }catch{
   // Base colors and the existing shared PBR maps remain usable offline.
  }
 }));
 return {get:key=>maps.get(key)??null,low,stats:()=>({revision:1,maps:maps.size})};
}

export function finishMaterial(m,finishes,key,{fallback=null}={}){
 if(!finishes)return m;
 const spec=AEGIS_FINISHES[key];
 const map=finishes.get(key)||fallback;
 if(map)m.map=map;
 m.roughness=spec.roughness;
 m.metalness=finishes.low?(spec.compactMetalness??spec.metalness):spec.metalness;
 if(!finishes.low&&map&&spec.bump&&!m.normalMap){m.bumpMap=map;m.bumpScale=spec.bump;}
 m.needsUpdate=true;
 return m;
}

// Planar metric UVs on each whole box face: wall pores and grain hold scale
// between furniture parts. Do this before merge and before rotating a room.
export function finishBoxUV(g,metresU,metresV=metresU){
 const p=g.attributes.position,uv=g.attributes.uv;
 // BoxGeometry groups are +X, -X, +Y, -Y, +Z, -Z, including rounded boxes.
 // Project a whole face onto the same plane, even at its curved bevel.
 for(const {start,count,materialIndex} of g.groups){
  const axis=materialIndex>>1;
  for(let j=start;j<start+count;j++){
   const i=g.index?g.index.getX(j):j;
   const a=axis===0?p.getZ(i):p.getX(i),b=axis===1?p.getZ(i):p.getY(i);
   uv.setXY(i,a/metresU,b/metresV);
  }
 }
 return g;
}
