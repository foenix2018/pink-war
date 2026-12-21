// Four mission gates share one Blender asset. Mission state/colliders remain authoritative.
export const VEILLE_GATE_URL=new URL('./assets/m20/veille-sas.glb?v=blender-1',import.meta.url).href;
const names=['AEGIS_FRAME','AEGIS_LEAF'];
function resourceSet(root){
 const geometries=new Set(),materials=new Set(),textures=new Set();
 root?.traverse(o=>{if(!o.isMesh)return;geometries.add(o.geometry);
  for(const m of [].concat(o.material)){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}
 });
 return ()=>{for(const t of textures)t.dispose();for(const m of materials)m.dispose();for(const g of geometries)g.dispose();};
}
export function attachVeilleGates(gates,loader,{compact=false}={}){
 let disposed=false, release=null,mounted=[];
 const ready=Promise.resolve().then(()=>loader.loadAsync(VEILLE_GATE_URL)).then(({scene})=>{
  const disposeAsset=resourceSet(scene);
  if(disposed){disposeAsset();return false;}
  const source=names.map(n=>scene.getObjectByName(n));
  if(source.some(o=>!o?.children.length)){disposeAsset();return false;}
  // Build all replacements before switching from the fallback. The leaf inherits its current pose.
  const next=Array.from(gates.values(),gate=>({
   gate,objects:source.map(src=>{
    const o=src.clone(true);o.scale.x=gate.widthScale;
    o.traverse(m=>{if(m.isMesh){m.receiveShadow=true;m.castShadow=!compact;}});return o;
   })
  }));
  release=disposeAsset;
  for(const {gate,objects:[frame,leaf]} of next){
   gate.frame.add(frame);gate.leaf.add(leaf);
   for(const g of gate.fallback)g.visible=false;
   mounted.push(frame,leaf);
  }
  return true;
 }).catch(()=>false);
 return {ready,count:()=>mounted.length/2,dispose(){
  disposed=true;
  for(const o of mounted)o.removeFromParent();mounted=[];
  release?.();release=null;
 }};
}
