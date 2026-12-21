export const CHAMBER_URL=new URL('./assets/m20/chambre-separation.glb?v=blender-sep-1',import.meta.url).href;
export const chamberSites=props=>props.filter(p=>p.kind==='separator'&&p.sector===7);
export function loadSeparationChambers(root,legacy,sites,loader){
 let cancelled=false,release=null,installed=[];
 const ready=Promise.resolve().then(()=>loader.loadAsync(CHAMBER_URL)).then(({scene})=>{
  const geometry=new Set(),mats=new Set(),textures=new Set(),relative=[];
  scene.traverse(o=>{if(o.isMesh){geometry.add(o.geometry);for(const m of [].concat(o.material)){
   mats.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);
  }}});
  const cleanup=()=>{for(const t of textures)t.dispose();for(const m of mats)m.dispose();for(const g of geometry)g.dispose();};
  if(cancelled||!geometry.size||!Array.from(mats).some(m=>m.name==='Canal')){cleanup();return false;}
  release=cleanup;
  for(const p of sites){
   const copy=scene.clone(true),pink=p.id.endsWith('-0');
   copy.name='N20 • Chambre de séparation / '+(pink?'Rose':'Bleu');
   copy.position.set(p.x,p.y,p.z);
   copy.traverse(o=>{if(!o.isMesh)return;o.castShadow=false;o.receiveShadow=true;
    if(o.material?.name==='Canal'){
     const m=o.material.clone(),color=pink?0xff3a8b:0x39b8ff;
     m.color.setHex(color);m.emissive.setHex(color);o.material=m;mats.add(m);
    }
   });
   relative.push(copy);
  }
  for(const c of relative)root.add(c);
  installed=relative;if(installed.length)legacy.visible=false;return !!installed.length;
 }).catch(()=>false);
 return {ready,count:()=>installed.length,dispose(){
  cancelled=true;
  for(const c of installed)c.removeFromParent();installed=[];
  release?.();release=null;legacy.visible=true;
 }};
}
