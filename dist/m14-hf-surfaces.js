// Texture-only enhancement, no geometry or collision edits.
export function skipObsoleteRockSamples(rnd,compact){const n=compact?512:1024,count=n*n;for(let i=0;i<count;i++)rnd();return count;}
export function createM14PhotoKit(T,{compact=false}={}){
 const maps={},owned=new Set(),mapped=new WeakSet(),loader=new T.TextureLoader();
 let disposed=false;const stats={loaded:0,failed:0,materials:0};
 const load=(key,path,color)=>loader.loadAsync(new URL('./assets/'+path,import.meta.url).href).then(t=>{
  if(disposed){t.dispose();return;}
  t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=compact?2:4;t.needsUpdate=true;
  owned.add(t);maps[key]=t;stats.loaded++;
 }).catch(()=>{stats.failed++;});
 const ready=Promise.all([
  load('seat','m14/hf/seat_diff_256.jpg',true),load('seatRough','m14/hf/seat_rough_128.jpg',false),
  ...(compact?[]:[load('seatNormal','m14/hf/seat_nor_gl_128.jpg',false)]),
  load('metal','m08/hf/steel_diff_256.jpg',true),...(compact?[]:[load('metalNormal','m08/hf/steel_nor_128.jpg',false)])
 ]);
 function bind(mat,role){
  const map=maps[role];if(disposed||mapped.has(mat)||!map)return false;
  const seat=role==='seat',mean=seat?0.6679873654188802:.82850992;
  mat.map=map;map.repeat.setScalar(seat?1:.5);mat.color.multiplyScalar((seat?.82:1)/mean);
  // Retain original emissive fill under low light while revealing the real grain.
  if(mat.emissiveIntensity>0){mat.emissiveMap=map;mat.emissive.multiplyScalar((seat?.82:1)/mean);}
  const normal=maps[role+'Normal'];
  if(normal){mat.normalMap=normal;normal.repeat.copy(map.repeat);mat.normalScale.setScalar(seat?.38:.23);}
  if(seat&&maps.seatRough){mat.roughnessMap=maps.seatRough;maps.seatRough.repeat.copy(map.repeat);}
  mat.needsUpdate=true;mapped.add(mat);stats.materials++;return true;
 }
 return {ready,bind,stats:()=>({...stats,textures:owned.size}),dispose(){disposed=true;for(const t of owned)t.dispose();owned.clear();}};
}
