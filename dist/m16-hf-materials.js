// PBR replacement on existing medical and shutter surfaces only.
const specs={
 plaster:{diff:'m16/hf/plaster_diff_256.jpg',normal:'m16/hf/plaster_nor_gl_128.jpg',rough:'m16/hf/plaster_rough_128.jpg',repeat:[1,1],gain:1,strength:.22},
 rubber:{diff:'m12/hf/rubber_diff_256.jpg',normal:'m12/hf/rubber_nor_gl_128.jpg',repeat:[4.065,1.69],gain:.087/.4960870429652593,strength:.28,roughness:.88,metalness:.014},
 linen:{diff:'m11/hf/linen_diff_128.jpg',normal:'m11/hf/linen_nor_gl_128.jpg',repeat:[2,2],gain:1/.727753710279381,strength:.38},
 shutter:{diff:'m15/hf/workshop_diff_256.jpg',normal:'m15/hf/workshop_nor_gl_128.jpg',repeat:[1.5,1.5],gain:.19/.6495322532744484,strength:.30}
};
export function createM16PhotoKit(T,{compact=false}={}){
 const maps={},owned=new Set(),mapped=new WeakSet(),jobs=[],loader=new T.TextureLoader();
 let disposed=false,settled=false;const stats={loaded:0,failed:0,materials:0};
 const load=(path,color,repeat)=>loader.loadAsync(new URL('./assets/'+path,import.meta.url).href).then(t=>{
  if(disposed){t.dispose();return null;}
  t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.repeat.set(...repeat);
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=compact?2:4;t.needsUpdate=true;
  owned.add(t);stats.loaded++;return t;
 }).catch(()=>{stats.failed++;return null;});
 function bind(mat,role,fallback){
  if(disposed||mapped.has(mat))return;
  if(!settled){jobs.push([mat,role,fallback]);return;}
  const s=specs[role],v=maps[role];if(!v?.map){fallback?.();mat.needsUpdate=true;return;}
  mat.map=v.map;mat.color.multiplyScalar(s.gain);
  mat.normalMap=v.normalMap;mat.roughnessMap=v.roughnessMap;mat.bumpMap=null;mat.normalScale.setScalar(s.strength);
  if(s.roughness!==undefined)mat.roughness=s.roughness;
  if(s.metalness!==undefined)mat.metalness=s.metalness;
  mat.needsUpdate=true;mapped.add(mat);stats.materials++;
 }
 const ready=Promise.all(Object.entries(specs).map(async([role,s])=>{
  const [map,normalMap,roughnessMap]=await Promise.all([load(s.diff,true,s.repeat),compact?null:load(s.normal,false,s.repeat),s.rough?load(s.rough,false,s.repeat):null]);
  maps[role]={map,normalMap,roughnessMap};
 })).then(()=>{settled=true;for(const j of jobs.splice(0))bind(...j);});
 return {ready,bind,stats:()=>({...stats,textures:owned.size}),dispose(){disposed=true;jobs.length=0;for(const t of owned)t.dispose();owned.clear();}};
}
