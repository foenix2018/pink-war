// Local 512px Poly Haven CC0 scan triplets; dist/assets/cc0/LICENSE.md and sources.json.
export const M15_SCAN_SETS=Object.freeze({concrete:'concrete_floor',road:'asphalt_03',rust:'rusty_painted_metal',steel:'ligne9/metal_plate',grate:'ligne9/rusty_metal_grid',ceramic:'ligne9/long_white_tiles',paint:'rusty_painted_metal',mountain:'cc0-m13/rocky_terrain',gravel:'cc0-m15/forest_ground_04'});
export function m15ScanPath(asset,channel,{compact=false}={}){
 const l9=asset.startsWith('ligne9/'),res=asset==='asphalt_03'&&!compact?'1k':'512';
 if(l9)return './assets/ligne9/l9-'+asset.slice(7)+'_'+(channel==='normal'?'nor':channel)+'_512.jpg';
 if(asset.includes('/'))return './assets/'+asset+'_'+(channel==='normal'?'nor':channel)+'_512.jpg';
 return './assets/cc0/'+asset+'_'+channel+'_'+res+'.jpg';
}
export function loadM15Scans(T,bindings,{compact=false,assets=M15_SCAN_SETS,albedo={}}={}){
 const loader=new T.TextureLoader(),owned=new Set(),stats={sets:0,failed:0,files:0};let disposed=false;
 const load=(asset,channel,key)=>{const path=channel==='diff'&&albedo[key]?'./assets/'+albedo[key]:m15ScanPath(asset,channel,{compact});return loader.loadAsync(path).then(t=>{
  if(disposed){t.dispose();return null;}t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=channel==='diff'?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=compact?2:4;owned.add(t);return t;
 }).catch(()=>null);};
 const ready=Promise.all(Object.entries(assets).filter(([key])=>bindings[key]?.length).map(async([key,asset])=>{
  const [map,normalMap,roughnessMap]=await Promise.all(['diff','normal','rough'].map(c=>load(asset,c,key)));
  // Atomic material replacement: never mix unrelated albedo and normal maps.
  if(!map||!normalMap||!roughnessMap||disposed){for(const t of [map,normalMap,roughnessMap])if(t){t.dispose();owned.delete(t);}if(!disposed)stats.failed++;return;}
  for(const mat of bindings[key]||[]){Object.assign(mat,{map,normalMap,roughnessMap,roughness:1});mat.normalScale.set(compact?.28:.44,compact?.28:.44);mat.needsUpdate=true;}
  stats.sets++;stats.files+=3;
 }));
 return {ready,stats:()=>({...stats}),dispose(){disposed=true;for(const t of owned)t.dispose();owned.clear();}};
}
