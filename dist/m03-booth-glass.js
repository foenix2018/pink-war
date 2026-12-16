// The actual hut pane has a named node in the court asset. Keep the opaque
// background silhouettes and the camera lens on their original materials.
function fitNamedGlass(root,selector,{compact=false}={}) {
  const materials=new Set();
  root?.traverse(o=>{
    if(!selector.test(o.userData.name||o.name))return;
    o.traverse(lens=>{
      const list=Array.isArray(lens.material)?lens.material:[lens.material];
      for(const m of list)if(m&&m.isMeshPhysicalMaterial)materials.add(m);
    });
  });
  for(const m of materials){
    m.roughness=.16;
    m.ior=1.48;
    m.clearcoat=.24;
    m.clearcoatRoughness=.19;
    if(compact){
      // Alpha plus direct specular highlights avoids the transmission pass
      // and its extra framebuffer on portable quality profiles.
      m.transmission=0;
      m.transparent=true;
      m.opacity=.21;
      m.depthWrite=false;
    }
    m.needsUpdate=true;
  }
  return materials.size;
}

export const fitM03BoothGlass=(root,opts)=>fitNamedGlass(root,/^PW_BoothGlass(?:[._]\d+)?$/,opts);
export const fitM03RelayGlass=(root,opts)=>fitNamedGlass(root,/^PW_RelayGlass(?:[._]\d+)?$/,opts);

export function fitM03FreightGlass(root,opts){
  return fitNamedGlass(root,/^PW_(?:RailCabGlass(?:[._]\d+)?|Train_.*vitrage feuilleté bleuté)$/,opts);
}
