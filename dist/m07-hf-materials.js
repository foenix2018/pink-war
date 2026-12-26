// N7-local photogrammetric material maps. No geometry modification.
export const M07_HF_TRAIL=Object.freeze({
 diff:'./assets/m07/hf/trail_diff_256.jpg',
 normal:'./assets/m07/hf/trail_nor_256.jpg',
 rough:'./assets/m07/hf/trail_rough_128.jpg',
 repeat:200/2.2
});
export const M07_HF_WOOD=Object.freeze({
 diff:'./assets/m07/hf/oak_diff_256.jpg',
 normal:'./assets/ligne9/hf/boards_nor_128.jpg',
 rough:'./assets/ligne9/hf/boards_rough_128.jpg'
});
const setup=(T,t,srgb,low,repeat=1)=>{
 t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
 t.repeat.set(repeat,repeat);t.anisotropy=low?2:4;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
};
const slots={diff:'map',normal:'normalMap',rough:'roughnessMap'};
export function bindM07TrailPhoto(T,mat,{loader,low=false,info}){
 const owned=new Set();let disposed=false;
 for(const channel of low?['diff']:['diff','normal','rough']){
  info.expected++;
  loader.load(M07_HF_TRAIL[channel],t=>{
   if(disposed){t.dispose();return;}owned.add(t);
   mat[slots[channel]]=setup(T,t,channel==='diff',low,M07_HF_TRAIL.repeat);
   if(channel==='normal')mat.normalScale.set(.34,.34);
   mat.needsUpdate=true;info.loaded++;
  },undefined,()=>{if(!disposed)info.failed++;});
 }
 return ()=>{disposed=true;for(const t of owned)t.dispose();owned.clear();};
}
export function createM07WoodPhoto(T,loader,{low=false}={}){
 const materials=new Set(),maps={};let disposed=false;
 const apply=mat=>{for(const [channel,tex] of Object.entries(maps)){mat[slots[channel]]=tex;if(channel==='normal')mat.normalScale.set(.38,.38);}mat.needsUpdate=true;};
 for(const channel of Object.keys(M07_HF_WOOD)){
  loader.load(M07_HF_WOOD[channel],t=>{if(disposed){t.dispose();return;}maps[channel]=setup(T,t,channel==='diff',low);for(const mat of materials)apply(mat);},undefined,()=>{});
 }
 return {bind(mat){if(!disposed){materials.add(mat);apply(mat);}return mat;},unbind(mat){materials.delete(mat);},dispose(){disposed=true;for(const t of Object.values(maps))t.dispose();materials.clear();}};
}
