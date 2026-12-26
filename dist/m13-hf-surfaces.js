// Existing textures only: physical paving and painted steel. No authored geometry.
export function skipObsoleteRockSamples(rnd,compact){
 const n=compact?512:1024,count=n*n;for(let i=0;i<count;i++)rnd();return count;
}
export function createM13PhotoKit(T,{compact=false}={}){
 const owned=new Set(),mapped=new WeakSet(),maps={},loader=new T.TextureLoader();
 let disposed=false;const stats={loaded:0,failed:0,materials:0};
 const load=(name,path,srgb)=>loader.loadAsync(new URL('./assets/'+path,import.meta.url).href).then(t=>{
  if(disposed){t.dispose();return;}
  t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=compact?2:4;t.needsUpdate=true;
  owned.add(t);maps[name]=t;stats.loaded++;
 }).catch(()=>{stats.failed++;});
 const ready=Promise.all([
  load('paving','m13/hf/paving_diff_256.jpg',true),
  load('pavingRough','m13/hf/paving_rough_128.jpg',false),
  ...(compact?[]:[load('pavingNormal','m13/hf/paving_nor_gl_128.jpg',false)]),
  load('enamel','m08/hf/steel_diff_256.jpg',true),
  ...(compact?[]:[load('enamelNormal','m08/hf/steel_nor_128.jpg',false)])
 ]);
 function bindPaving(mat,w,d){
  if(disposed||mapped.has(mat)||!maps.paving||!maps.pavingRough)return false;
  for(const t of [maps.paving,maps.pavingRough,maps.pavingNormal].filter(Boolean))t.repeat.set(w/2,d/2);
  mat.map=maps.paving;mat.roughnessMap=maps.pavingRough;
  if(maps.pavingNormal){mat.normalMap=maps.pavingNormal;mat.normalScale.set(.36,.36);}
  mat.needsUpdate=true;mapped.add(mat);stats.materials++;return true;
 }
 function bindEnamel(mat){
  if(disposed||mapped.has(mat)||!maps.enamel)return false;
  mat.map=maps.enamel;mat.map.repeat.setScalar(.5);mat.color.multiplyScalar(1/.82850992);
  if(maps.enamelNormal){mat.normalMap=maps.enamelNormal;mat.normalMap.repeat.setScalar(.5);mat.normalScale.set(.18,.18);}
  mat.needsUpdate=true;mapped.add(mat);stats.materials++;return true;
 }
 return {ready,bindPaving,bindEnamel,stats:()=>({...stats,textures:owned.size}),dispose(){disposed=true;for(const t of owned)t.dispose();owned.clear();}};
}
