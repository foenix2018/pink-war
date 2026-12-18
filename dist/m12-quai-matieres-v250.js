// Three small shared maps, reused by all native painted lines and the final quay fixtures.
export function loadQuayMaterials250(T,loader,keep,disposed){
 const read=(name,srgb)=>{
  let end;const ready=new Promise(r=>end=r);
  const texture=loader.load(new URL('./assets/m12/refit250/'+name+'.jpg',import.meta.url),()=>end(true),undefined,()=>end(false));
  texture.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;texture.anisotropy=4;keep(texture);
  return [texture,ready];
 };
 const [paint,a]=read('peinture-usure',true),[rough,b]=read('peinture-rugosite',false),[lens,c]=read('opaline-prismes',true);
 const ready=Promise.all([a,b,c]).then(([p,r,l])=>disposed()?{}:{paint:p?paint:null,rough:r?rough:null,lens:l?lens:null});
 return {ready};
}
export function paintQuay250(material,{paint,rough},marked){
 if(paint){material.map=paint;material.bumpMap=paint;material.bumpScale=.009;}
 if(rough)material.roughnessMap=rough;
 material.color.setHex(marked?0xc38b39:0xc2cbca);material.metalness=.025;material.roughness=.96;
 material.needsUpdate=true;
}
export function lensQuay250(material,{lens},amber=false){
 if(lens){material.map=lens;material.emissiveMap=lens;material.bumpMap=lens;material.bumpScale=.012;}
 material.color.setHex(amber?0xf8b965:0xeee1cb);material.emissive.setHex(amber?0xffbc6d:0xffe6c6);
 material.emissiveIntensity=amber?1.13:1.04;material.metalness=.03;material.roughness=.46;
 material.needsUpdate=true;
}
