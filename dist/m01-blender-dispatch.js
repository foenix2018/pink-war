const url=new URL('./assets/m01-workshop/dispatch-room.glb.gz?v=cta-07-1',import.meta.url);
export const M01_DISPATCH_ASSEMBLIES=Object.freeze({console:'Console','radio-table':'RadioTable','doc-radio':'Radio'});
async function loadKit(){
 const [response,{GLTFLoader}]=await Promise.all([fetch(url),import('./vendor/s19-gltf-loader.js')]);
 if(!response.ok)throw Error('Salle de veille Caserne 07 : '+response.status);
 const raw=await response.arrayBuffer(),magic=new Uint8Array(raw,0,2);
 const bytes=magic[0]===31&&magic[1]===139
  ?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  :raw;
 return (await new GLTFLoader().parseAsync(bytes,new URL('.',url).href)).scene;
}

export function streamM01Dispatch(root,slots,{low=false,scan=null,load=loadKit}={}){
 let state='idle',livePower=false,lastPower=null;
 const readouts=new Set();
 function applyPower(){
  if(livePower===lastPower||state!=='ready')return;
  lastPower=livePower;
  for(const mat of readouts){
   mat.emissive.setHex(livePower?0x7affd3:0x33816f);
   mat.emissiveIntensity=livePower?.68:.27;
  }
 }
 return {
  update(player,power=false){
   livePower=!!power;applyPower();
   if(state!=='idle'||!player||Object.keys(slots).length!==3||
      Math.hypot(player.x+90.4,player.z-58)>24)return;
   state='loading';
   Promise.resolve().then(load).then(scene=>{
    const placed=Object.entries(slots).map(([id,anchor])=>{
     const node=scene.getObjectByName(M01_DISPATCH_ASSEMBLIES[id]);
     if(!node||!anchor.parent?.parent||anchor.fallback.parent!==anchor.parent)throw Error('Inventaire de la salle de veille incomplet');
     return {node,...anchor};
    });
    if(!root.parent)throw Error('Salle de veille déchargée');
    for(const {node,x,y,z} of placed){
     node.position.set(x,y,z);
     node.traverse(obj=>{
      if(!obj.isMesh)return;
      obj.receiveShadow=true;obj.castShadow=!low;
      const mat=obj.material;
      if(/Affichage canal 07/u.test(mat.name))readouts.add(mat);
      if(!low&&obj.geometry.hasAttribute('uv')&&/Émail|Métal nu/u.test(mat.name)){
       if(scan?.normalMap){mat.normalMap=scan.normalMap;mat.normalScale.set(.27,.27);}
       if(scan?.roughnessMap)mat.roughnessMap=scan.roughnessMap;
       mat.needsUpdate=true;
      }
     });
    }
    for(const {parent,node,fallback,lamp} of placed){
     parent.add(node);fallback.visible=false;
     if(lamp)lamp.position.set(.209,1.055,-.015);
    }
    state='ready';applyPower();
   }).catch(()=>{state='fallback';});
  },
  stats:()=>({state,powered:livePower,readouts:readouts.size}),
 };
}
