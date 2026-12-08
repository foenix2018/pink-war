const url=new URL('./assets/m01-workshop/technical-room.glb.gz?v=caserne-tech-1',import.meta.url);

async function loadKit(){
 const [response,{GLTFLoader}]=await Promise.all([fetch(url),import('./vendor/s19-gltf-loader.js')]);
 if(!response.ok)throw Error('Local technique Caserne 07 : '+response.status);
 const raw=await response.arrayBuffer(),magic=new Uint8Array(raw,0,2);
 const bytes=magic[0]===31&&magic[1]===139
  ?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  :raw;
 return (await new GLTFLoader().parseAsync(bytes,new URL('.',url).href)).scene;
}

export const M01_TECH_ASSEMBLIES=Object.freeze({
 'day-tank':'Tank',switchboard:'Switchboard',
});

// The original obstacle coordinates are anchors. No obstacle, device or light is moved.
export function streamM01Technical(root,props,{low=false,scan=null,load=loadKit}={}){
 let state='idle',pilot=null,power=null;
 return {
  update(player,powered=false){
   if(state==='ready'){
    if(pilot&&power!==powered){power=powered;pilot.emissive.setHex(powered?0xffab45:0);pilot.emissiveIntensity=powered?.65:0;}
    return;
   }
   if(state!=='idle'||!player||props.length!==2||
      !props.some(({o})=>Math.hypot(player.x-o.x,player.z-o.z)<27))return;
   state='loading';
   Promise.resolve().then(load).then(scene=>{
    const assemblies=props.map(({o,fallback})=>({o,fallback,node:scene.getObjectByName(M01_TECH_ASSEMBLIES[o.kind])}));
    if(!root.parent||assemblies.some(({node,fallback})=>!node||fallback.parent!==root))throw Error('Local technique incomplet');
    for(const {o,node} of assemblies){
     node.position.set(o.x,o.y||0,o.z);
     node.traverse(m=>{
      if(!m.isMesh)return;
      m.receiveShadow=true;m.castShadow=!low;
      const paint=m.material;
      if(/puissance/i.test(paint.name))pilot=paint;
      if(!low&&m.geometry.hasAttribute('uv')&&/émail|ivoire|Métal nu/i.test(paint.name)){
       if(scan?.normalMap){paint.normalMap=scan.normalMap;paint.normalScale.set(.27,.27);}
       if(scan?.roughnessMap)paint.roughnessMap=scan.roughnessMap;
       paint.needsUpdate=true;
      }
     });
    }
    for(const {node,fallback} of assemblies){root.add(node);fallback.visible=false;}
    state='ready';
   }).catch(()=>{state='fallback';});
  },
  stats:()=>state,
 };
}
