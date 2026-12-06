const modelUrl=new URL('./assets/m01-workshop/lathe.glb.gz?v=vesper-tour-07-1',import.meta.url);
export const M01_LATHE=Object.freeze({x:-62,z:26,radius:36});

export function streamM01Lathe(root,fallback,{low=false}={}){
 let state='idle',disposed=false,model;
 function disposeModel(obj){
  obj?.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});
 }
 return {
  update(player){
   if(disposed||state!=='idle'||!player||
     Math.hypot(player.x-M01_LATHE.x,player.z-M01_LATHE.z)>M01_LATHE.radius)return;
   state='loading';
   Promise.all([fetch(modelUrl),import('./vendor/s19-gltf-loader.js')]).then(async ([res,{GLTFLoader}])=>{
    if(!res.ok)throw Error('Tour de Vesper : '+res.status);
    const bytes=await res.arrayBuffer(), magic=new Uint8Array(bytes,0,2);
    const data=magic[0]===31&&magic[1]===139
      ?await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
      :bytes;
    const asset=await new GLTFLoader().parseAsync(data,new URL('.',modelUrl).href);
    if(disposed){disposeModel(asset.scene);return;}
    model=asset.scene;
    model.name='M01 / Blender / Tour de Vesper 07';
    model.position.set(M01_LATHE.x,0,M01_LATHE.z);
    model.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=!low;}});
    root.add(model);
    fallback.removeFromParent();
    fallback.traverse(o=>o.geometry?.dispose());
    state='ready';
   }).catch(()=>{if(!disposed)state='fallback';});
  },
  stats:()=>state,
  dispose(){disposed=true;model?.removeFromParent();disposeModel(model);},
 };
}
