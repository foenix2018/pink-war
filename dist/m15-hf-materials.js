// Texture-only enhancement on existing documented annex furniture.
const specs={
 paint:{diff:'m08/hf/steel_diff_256.jpg',normal:'m08/hf/steel_nor_128.jpg',mean:.82850992,repeat:.5,normalStrength:.18},
 linen:{diff:'m11/hf/linen_diff_128.jpg',normal:'m11/hf/linen_nor_gl_128.jpg',mean:.727753710279381,repeat:1.2,normalStrength:.46},
 workshop:{diff:'m15/hf/workshop_diff_256.jpg',normal:'m15/hf/workshop_nor_gl_128.jpg',rough:'m15/hf/workshop_rough_128.jpg',mean:0.6495322532744484,repeat:1.15,normalStrength:.42}
};
export function createM15PhotoKit(T,{compact=false}={}){
 const maps={},owned=new Set(),mapped=new WeakSet(),loader=new T.TextureLoader();
 let disposed=false;const stats={loaded:0,failed:0,materials:0};
 const load=(path,color,repeat)=>loader.loadAsync(new URL('./assets/'+path,import.meta.url).href).then(t=>{
  if(disposed){t.dispose();return null;}
  t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.repeat.setScalar(repeat);
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=compact?2:4;t.needsUpdate=true;
  owned.add(t);stats.loaded++;return t;
 }).catch(()=>{stats.failed++;return null;});
 const ready=Promise.all(Object.entries(specs).map(async([role,s])=>{
  const [map,normalMap,roughnessMap]=await Promise.all([load(s.diff,true,s.repeat),compact?null:load(s.normal,false,s.repeat),s.rough?load(s.rough,false,s.repeat):null]);
  maps[role]={map,normalMap,roughnessMap};
 }));
 function bind(mat,role){
  const s=specs[role],v=maps[role];if(disposed||mapped.has(mat)||!v?.map)return false;
  const {map,normalMap,roughnessMap}=v;mat.map=map;mat.color.multiplyScalar(1/s.mean);
  if(mat.emissiveIntensity>0){mat.emissiveMap=map;mat.emissive.multiplyScalar(1/s.mean);}
  // Old procedural steel details do not describe the new material.
  mat.normalMap=normalMap;mat.roughnessMap=roughnessMap;mat.normalScale.setScalar(s.normalStrength);
  mat.needsUpdate=true;mapped.add(mat);stats.materials++;return true;
 }
 return {ready,bind,stats:()=>({...stats,textures:owned.size}),dispose(){disposed=true;for(const t of owned)t.dispose();owned.clear();}};
}
// Keep narrative/family models, screens, documents and glazing out of this material pass.
export function m15FurnitureFinish(id,role){
 if(/^destruct-suite-/.test(id)&&['steel','slate'].includes(role))return 'workshop';
 if(/^pods-suite-[01]-furn-/.test(id)&&['pods-suite-0-furn-1','pods-suite-1-furn-0'].includes(id)&&role==='paper')return 'linen';
 if(role==='steel'||(role==='slate'&&!id.startsWith('pods-suite-')))return 'paint';
 return null;
}
