// Material kit reuses previously verified CC0 HF assets. No duplicated binary,
// no geometry or actor modifications. The obsolete rock noise maps were never used
// after geological binding: preserve their random draws without the canvas allocation.
export function skipObsoleteRockSamples(rnd,compact){
 const n=compact?256:512, samples=n*n;
 for(let i=0;i<samples;i++)rnd();
 return samples;
}
const specs=Object.freeze({
 linen:{diff:'m11/hf/linen_diff_128.jpg',normal:'m11/hf/linen_nor_gl_128.jpg',mean:.727753710279381,normalStrength:.60,repeat:.86},
 enamel:{diff:'m08/hf/steel_diff_256.jpg',normal:'m08/hf/steel_nor_128.jpg',mean:.82850992,normalStrength:.18,repeat:.5},
 floor:{diff:'m12/hf/rubber_diff_256.jpg',normal:'m12/hf/rubber_nor_gl_128.jpg',mean:.4960870429652593,normalStrength:.32,repeat:2.6}
});
export function createM12HFPhotoKit(T,{compact=false}={}){
 const loader=new T.TextureLoader(),owned=new Set(),mapped=new WeakSet(),maps={};
 const stats={loaded:0,failed:0,materials:0};let disposed=false;
 const load=(path,srgb,repeat)=>loader.loadAsync(new URL('./assets/'+path,import.meta.url).href).then(t=>{
  if(disposed){t.dispose();return null;}
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(repeat);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=compact?2:4;t.needsUpdate=true;
  owned.add(t);stats.loaded++;return t;
 }).catch(()=>{stats.failed++;return null;});
 const ready=Promise.all(Object.entries(specs).map(async([name,s])=>{
  const [map,normalMap]=await Promise.all([load(s.diff,true,s.repeat),compact&&name==='enamel'?null:load(s.normal,false,s.repeat)]);
  maps[name]={map,normalMap};
 }));
 function bind(material,role){
  const s=specs[role],response=maps[role];if(disposed||!s||!response||!material||mapped.has(material))return;
  const {map,normalMap}=response;if(!map&&!normalMap)return;
  if(map){
   if(role==='floor'){material.vertexColors=false;material.bumpMap=null;material.color.setHex(0x26292d);material.roughness=.88;material.metalness=.014;}
   material.map=map;material.color.multiplyScalar(1/s.mean);
  }
  if(normalMap){material.normalMap=normalMap;material.normalScale.set(s.normalStrength,s.normalStrength);}
  // Preserve the authored roughness and metalness; don't apply a steel roughness map to cloth.
  material.needsUpdate=true;mapped.add(material);stats.materials++;
 }
 return{ready,bind,stats:()=>({...stats,textures:owned.size}),dispose(){disposed=true;for(const t of owned)t.dispose();owned.clear();}};
}
