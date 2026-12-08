const url=new URL('./assets/m01-workshop/hangar-gear.glb.gz?v=aegis07-hangar-1',import.meta.url);
export const M01_HANGAR_RACKS=Object.freeze({'ari-rack':'ARI','hose-rack':'Hoses'});
export const M01_HANGAR_PRACTICALS=Object.freeze([
 {x:-95.83,y:2.053,z:77.5,color:0xffe6c6,intensity:15,range:5.9,backup:.18,axis:'z',room:'remise'},
 {x:-95.83,y:2.02,z:93,color:0xd9edff,intensity:17,range:5.6,backup:.14,axis:'z',room:'remise'},
].map(Object.freeze));

export function m01HangarContactFootprints(o) {
 if(!Object.hasOwn(M01_HANGAR_RACKS,o.kind))return [o];
 // Footplates, plus a much softer continuous shadow under the open shelf.
 // Same shared Caserne texture: no additional map or draw.
 const base={height:.35,y:0};
 return [
  {...base,x:o.x-.16,z:o.z,hx:.27,hz:o.hz-.11,shadowStrength:.14},
  ...[-.365,.29].flatMap(dx=>[-1,1].map(side=>({...base,x:o.x+dx,z:o.z+side*(o.hz-.075),
    hx:.066,hz:.070,shadowStrength:.14})))
 ];
}
export function m01CaserneShaftGroup(room,powered) {
 return room==='remise'&&powered?'hangar':room==='hall'?'archives':null;
}
export function m01HangarDaylight(open) {
 const u=Math.max(0,Math.min(1,Number(open)||0));
 return .26+.29*u*u*(3-2*u);
}
async function loadKit(){
 const [response,{GLTFLoader}]=await Promise.all([fetch(url),import('./vendor/s19-gltf-loader.js')]);
 if(!response.ok)throw Error('Équipement du hangar : '+response.status);
 const raw=await response.arrayBuffer(),magic=new Uint8Array(raw,0,2);
 const bytes=magic[0]===31&&magic[1]===139
  ?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  :raw;
 return (await new GLTFLoader().parseAsync(bytes,new URL('.',url).href)).scene;
}
export function streamM01Hangar(root,slots,fallback,{low=false,scan=null,load=loadKit}={}){
 let state='idle',triangles=0,meshes=0;
 return {
  update(player){
   if(state!=='idle'||!player||slots.length!==2||
      !slots.some(o=>Math.hypot(player.x-o.x,player.z-o.z)<22))return;
   state='loading';
   Promise.resolve().then(load).then(scene=>{
    const candidates=slots.map(o=>({o,node:scene.getObjectByName(M01_HANGAR_RACKS[o.kind])}));
    if(!root.parent||fallback.parent!==root||candidates.some(({node})=>!node))throw Error('Kit hangar incomplet');
    let quads=0,draws=0;
    for(const {o,node} of candidates){
     node.position.set(o.x,o.y||0,o.z);
     node.traverse(m=>{
      if(!m.isMesh)return;
      if(!m.geometry.hasAttribute('color'))throw Error('Pigments manquants');
      m.name='Caserne 07 / '+M01_HANGAR_RACKS[o.kind]+' / '+m.material.name;
      m.receiveShadow=true;m.castShadow=false; // Shared contact atlas instead of new shadow passes.
      quads+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;draws++;
      if(!low&&m.geometry.hasAttribute('uv')&&/Émail|Métal nu/u.test(m.material.name)){
       if(scan?.normalMap){m.material.normalMap=scan.normalMap;m.material.normalScale.set(.21,.21);}
       if(scan?.roughnessMap)m.material.roughnessMap=scan.roughnessMap;
       m.material.needsUpdate=true;
      }
     });
    }
    if(!quads||draws>6)throw Error('Budget du hangar dépassé');
    for(const {node} of candidates)root.add(node);
    fallback.visible=false;triangles=quads;meshes=draws;state='ready';
   }).catch(()=>{state='fallback';});
  },
  stats:()=>({state,triangles,meshes}),
 };
}
