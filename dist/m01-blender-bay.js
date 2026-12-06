const url=new URL('./assets/m01-workshop/bay-door.glb.gz?v=vesper-bay-1',import.meta.url);
export const M01_BAY_CLEARANCE=2.40;

export function bayPassageClear(height,fraction){
 const a=Math.max(0,Math.min(1,fraction)),eased=a*a*(3-2*a);
 // Sill brush is 6 mm below the first section; keep room above the player.
 return eased*(height+Math.PI*.25/2+.35)-.006>=M01_BAY_CLEARANCE;
}

export function streamM01Bay(d,door,surround,{low=false}={}){
 let state='idle';
 const active=()=>door.root.parent!==null;
 return {
  update(player){
   if(state!=='idle'||!active()||!player||Math.hypot(player.x-d.fixed,player.z-d.centre)>53)return;
   state='loading';
   Promise.all([fetch(url),import('./vendor/s19-gltf-loader.js')]).then(async ([res,{GLTFLoader}])=>{
    if(!res.ok)throw Error('Portail Caserne 07 : '+res.status);
    const raw=await res.arrayBuffer(),magic=new Uint8Array(raw,0,2);
    const bytes=magic[0]===31&&magic[1]===139
      ?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
      :raw;
    const {scene}=await new GLTFLoader().parseAsync(bytes,new URL('.',url).href);
    const frame=scene.getObjectByName('Frame'),section=scene.getObjectByName('Section'),sill=scene.getObjectByName('Sill');
    if(!frame||!section||!sill||door.leaves.length!==9||!active())throw Error('Kit de portail incomplet');
    const prep=obj=>obj.traverse(o=>{if(o.isMesh){o.castShadow=!low;o.receiveShadow=true;}});
    for(const node of [frame,section,sill])prep(node);
    const retained=new Set(door.leaves.map(l=>l.root));
    function removeOriginal(o){
     o.removeFromParent();o.traverse(x=>x.geometry?.dispose());
    }
    for(const node of [...door.root.children])if(!retained.has(node))removeOriginal(node);
    for(const leaf of door.leaves){
     for(const node of [...leaf.root.children])removeOriginal(node);
     leaf.root.add(section.clone(true));
    }
    door.leaves[0].root.add(sill);
    door.root.add(frame);
    for(const o of surround)removeOriginal(o);
    state='ready';
   }).catch(()=>{state='fallback';});
  },
  stats:()=>state,
 };
}
