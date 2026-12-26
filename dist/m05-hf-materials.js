// N5 only. Photo scans share texture objects across existing material groups.
// No mesh, collision, gameplay or HUD changes.
export const LIGNE9_HF_PHOTOS=Object.freeze({
 boards:{metres:2,sizes:[256,128,128],normal:.32},
 ballast:{metres:2,sizes:[256,256,128],normal:.70},
 linen:{metres:.3,sizes:[128,128,128],normal:.28},
});
export function bindLigne9Photo(T, loader, assets, role, materials, {low=false,onLoad=()=>{}}={}){
 const spec=LIGNE9_HF_PHOTOS[role];
 if(!spec)throw new Error('Unknown photo material: '+role);
 for(const m of materials)m.userData.tile=spec.metres;
 const channels=['diff','nor','rough'];
 return Promise.all(channels.map((channel,i)=>new Promise(resolve=>{
  loader.load(assets+'hf/'+role+'_'+channel+'_'+spec.sizes[i]+'.jpg',tex=>{
   tex.wrapS=tex.wrapT=T.RepeatWrapping;
   tex.colorSpace=i===0?T.SRGBColorSpace:T.NoColorSpace;
   tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
   tex.generateMipmaps=true;tex.anisotropy=low?2:4;tex.needsUpdate=true;
   onLoad(tex);resolve(tex);
  },undefined,()=>resolve(null));
 }))).then(([d,n,r])=>{
  for(const m of materials){
   if(d)m.map=d;
   if(n){m.normalMap=n;m.normalScale.set(spec.normal,spec.normal);}
   if(r)m.roughnessMap=r;
   m.needsUpdate=true;
  }
  return {map:d,normalMap:n,roughnessMap:r};
 });
}
