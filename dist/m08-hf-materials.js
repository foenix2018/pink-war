// JANUS-only scanned material maps; texture objects exist before PWM model cloning.
const slots={diff:'map',normal:'normalMap',rough:'roughnessMap'};
export const JANUS_HF_MAPS=Object.freeze({
 steel:{diff:'./assets/m08/hf/steel_diff_256.jpg',normal:'./assets/m08/hf/steel_nor_128.jpg',rough:'./assets/m08/hf/steel_rough_128.jpg'},
 viaduct:{diff:'./assets/m08/hf/viaduct_diff_256.jpg',normal:'./assets/m08/hf/viaduct_nor_128.jpg',rough:'./assets/m08/hf/viaduct_rough_128.jpg'}
});
function neutralPixel(channel){
 const c=document.createElement('canvas');c.width=c.height=1;
 const g=c.getContext('2d');g.fillStyle=channel==='normal'?'#8080ff':'#ffffff';g.fillRect(0,0,1,1);return c;
}
export function createJanusHFPhotos(T,{loader=new T.TextureLoader(),low=false,fallbackImage=neutralPixel}={}){
 const maps=new Map();const facts={loaded:0,failed:0};let disposed=false;
 const configure=(tex,channel)=>{
  tex.colorSpace=channel==='diff'?T.SRGBColorSpace:T.NoColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true;
  tex.anisotropy=low?2:4;tex.needsUpdate=true;return tex;
 };
 const get=(role,channel)=>{
  const path=JANUS_HF_MAPS[role][channel];if(maps.has(path))return maps.get(path);
  const t=loader.load(path,tex=>{if(disposed){tex.dispose();return;}configure(tex,channel);facts.loaded++;},undefined,()=>{if(!disposed)facts.failed++;});
  // Neutral valid pixels are shared with instances even before image arrives or when loading fails.
  if(!t.image)t.image=fallbackImage(channel);configure(t,channel);maps.set(path,t);return t;
 };
 return {
  bind(role,materials,{albedoOnly=false,normal=.24}={}){
   const channels=low||albedoOnly?['diff']:['diff','normal','rough'];
   for(const channel of channels){
    const t=get(role,channel);
    for(const m of materials){m[slots[channel]]=t;if(channel==='normal')m.normalScale.set(normal,normal);m.needsUpdate=true;}
   }
  },
  stats:()=>({...facts,textures:maps.size}),
  dispose(){disposed=true;for(const t of maps.values())t.dispose();maps.clear();}
 };
}
