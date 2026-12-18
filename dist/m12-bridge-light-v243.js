// The emissive lens geometry is not the illuminator. Register real omnidirectional
// emitters in the existing budgeted pool, just beyond each cabin-facing lens.
export function planBridgeEmitters243(fixtures){
 return fixtures.map(f=>({
  fixture:f,position:[f.x+f.into[0]*.165,f.y+.589,f.z+f.into[2]*.165],
  color:0xffc694,intensity:f.index===31?31:36,distance:8.5
 }));
}
export function bridgeMapProfile243(compact){
 return compact?256:512;
}
export function loadBridgeSteel243(T,{loader,compact,keep,disposed}){
 const size=bridgeMapProfile243(compact);
 function load(stem,srgb){
  return new Promise(resolve=>{
   loader.load(new URL('./assets/m12/refit243/acier-'+stem+'-'+size+'.jpg',import.meta.url).href,t=>{
    if(disposed()){t.dispose();resolve(null);return;}
    t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;
    t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=compact?2:4;keep(t);resolve(t);
   },undefined,()=>resolve(null));
  });
 }
 return Promise.all([load('usure',true),load('relief',false)]).then(([map,normalMap])=>({map,normalMap,size}));
}
export function bindBridgeSteel243(material,metal,{deck=false}={}){
 if(metal.map)material.map=metal.map;
 if(metal.normalMap)material.normalMap=metal.normalMap;
 // Keep the material variation legible even in the falloff between fixtures.
 material.emissiveMap=material.map;
 if(deck){
  material.color.setHex(0xa6abae);
  material.emissive.setHex(0x75818d);material.emissiveIntensity=.20;
  material.roughness=.69;
 }
 material.normalScale?.set(deck ? .62 : .49,deck ? .49 : .40);
 material.needsUpdate=true;
}
