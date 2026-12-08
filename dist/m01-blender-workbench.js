const url=new URL('./assets/m01-workshop/hangar-workbench.glb.gz?v=aegis07-bench-1',import.meta.url);
export const isM01HangarWorkbench=o=>o.kind==='workbench'&&o.x===-86&&Math.abs(o.z-95.3)<.001;
export const M01_HANGAR_BENCH_LIGHT=Object.freeze({x:-86,y:2.01,z:95.42,color:0xffe6c6,intensity:14,range:5.6,backup:.55,axis:'x',room:'remise'});

export function m01WorkbenchFootprints(o){
 if(!isM01HangarWorkbench(o))return [o];
 const base={height:.35,y:0};
 return [
  {...base,x:o.x-1.17,z:o.z+.03,hx:.64,hz:.38,shadowStrength:.18},
  {...base,x:o.x,z:o.z,hx:1.88,hz:.40,shadowStrength:.10},
  ...[-1.84,.22,1.84].flatMap(x=>[-.38,.36].map(z=>({...base,x:o.x+x,z:o.z+z,hx:.072,hz:.067,shadowStrength:.12})))
 ];
}
async function loadKit(){
 const [response,{GLTFLoader}]=await Promise.all([fetch(url),import('./vendor/s19-gltf-loader.js')]);
 if(!response.ok)throw Error('Établi Caserne 07 : '+response.status);
 const raw=await response.arrayBuffer(),magic=new Uint8Array(raw,0,2);
 const bytes=magic[0]===31&&magic[1]===139
  ?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  :raw;
 return (await new GLTFLoader().parseAsync(bytes,'')).scene;
}
export function streamM01Workbench(root,slot,fallback,{low=false,scan=null,load=loadKit}={}){
 let state='idle',triangles=0,meshes=0;
 return {
  update(player){
   if(state!=='idle'||!slot||!player||Math.hypot(player.x-slot.x,player.z-slot.z)>=21)return;
   state='loading';
   Promise.resolve().then(load).then(scene=>{
    const node=scene.getObjectByName('Workbench');
    if(!node||!root.parent||fallback.parent!==root)throw Error('Établi indisponible');
    let t=0,d=0;
    node.traverse(m=>{
     if(!m.isMesh)return;
     if(!m.geometry.hasAttribute('color'))throw Error('Pigments manquants');
     m.name='Caserne 07 / établi / '+m.material.name;
     m.castShadow=false;m.receiveShadow=true;
     t+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;d++;
     if(!low&&m.geometry.hasAttribute('uv')&&/Émail|Métal nu/u.test(m.material.name)){
      if(scan?.normalMap){m.material.normalMap=scan.normalMap;m.material.normalScale.set(.24,.24);}
      if(scan?.roughnessMap)m.material.roughnessMap=scan.roughnessMap;
      m.material.needsUpdate=true;
     }
    });
    if(!t||t>=1332||d!==3)throw Error('Budget établi dépassé');
    node.position.set(slot.x,slot.y||0,slot.z);
    root.add(node);fallback.visible=false;
    triangles=t;meshes=d;state='ready';
   }).catch(()=>{state='fallback';});
  },
  stats:()=>({state,triangles,meshes}),
 };
}
