// Local 512px Poly Haven CC0 scan triplets; dist/assets/cc0/LICENSE.md and sources.json.
export const M15_SCAN_SETS=Object.freeze({concrete:'concrete_floor',road:'asphalt_03',rust:'rusty_painted_metal'});
export function loadM15Scans(T,bindings,{compact=false}={}){
 const loader=new T.TextureLoader(),owned=new Set(),stats={sets:0,failed:0,files:0};let disposed=false;
 const load=(asset,channel)=>loader.loadAsync('./assets/cc0/'+asset+'_'+channel+'_512.jpg').then(t=>{
  if(disposed){t.dispose();return null;}t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=channel==='diff'?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=compact?2:4;owned.add(t);return t;
 }).catch(()=>null);
 const ready=Promise.all(Object.entries(M15_SCAN_SETS).map(async([key,asset])=>{
  const [map,normalMap,roughnessMap]=await Promise.all(['diff','normal','rough'].map(c=>load(asset,c)));
  // Atomic material replacement: never mix unrelated albedo and normal maps.
  if(!map||!normalMap||!roughnessMap||disposed){for(const t of [map,normalMap,roughnessMap])if(t){t.dispose();owned.delete(t);}if(!disposed)stats.failed++;return;}
  for(const mat of bindings[key]||[]){Object.assign(mat,{map,normalMap,roughnessMap,roughness:1});mat.normalScale.set(compact?.28:.44,compact?.28:.44);mat.needsUpdate=true;}
  stats.sets++;stats.files+=3;
 }));
 return {ready,stats:()=>({...stats}),dispose(){disposed=true;for(const t of owned)t.dispose();owned.clear();}};
}
