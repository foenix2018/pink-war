const url=new URL('./assets/m01-workshop/service-doors.glb.gz?v=vesper-service-2',import.meta.url);
export const M01_SERVICE_DOORS=Object.freeze(['service','technique','remise']);
const M01_RADIUS=30;
const SOURCE_H=2.4;

async function loadKit(){
 const [response,{GLTFLoader}]=await Promise.all([fetch(url),import('./vendor/s19-gltf-loader.js')]);
 if(!response.ok)throw Error('Portes de la Caserne 07 : '+response.status);
 const raw=await response.arrayBuffer(),magic=new Uint8Array(raw,0,2);
 const bytes=magic[0]===31&&magic[1]===139
  ?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  :raw;
 return (await new GLTFLoader().parseAsync(bytes,new URL('.',url).href)).scene;
}

// Target the authored moving groups rather than reimplementing the door.
// Animation, locks, audio, handle, bolts and closer stay under the base model.
export function streamM01ServiceDoors(entries,{low=false,finishes={},load=loadKit}={}){
 let state='idle',refreshFinishes=null,nextFinishCheck=0,remainingChecks=10;
 const active=()=>entries.every(({model})=>model.root.parent!==null);
 return {
  update(player){
   if(state==='ready'){
    const now=performance.now();
    if(remainingChecks>0&&now>=nextFinishCheck){refreshFinishes?.();nextFinishCheck=now+500;remainingChecks--;}
    return;
   }
   if(state!=='idle'||!active()||!player||!entries.some(({d})=>
     Math.hypot(player.x-(d.axis==='x'?d.centre:d.fixed),player.z-(d.axis==='x'?d.fixed:d.centre))<M01_RADIUS))return;
   state='loading';
   Promise.resolve().then(load).then(scene=>{
    const names=['Frame','Leaf','Canopy'];
    const parts=Object.fromEntries(names.map(name=>[name,scene.getObjectByName(name)]));
    if(names.some(name=>!parts[name])||!active()||
       entries.some(({d,model})=>!['x','z'].includes(d.axis)||d.width!==3||model.leaves.length!==1))
       throw Error('Kit de portes incomplet ou incompatible');
    const materials=new Set();
    scene.traverse(node=>{if(node.isMesh&&node.geometry.hasAttribute('uv'))
     for(const m of (Array.isArray(node.material)?node.material:[node.material]))materials.add(m);
    });
    function updateFinishes(){
     for(const m of materials){
      const paint=/ardoise|Zinc peint/.test(m.name),source=paint?finishes.paint:/Béton/.test(m.name)?finishes.concrete:finishes.steel;
      if(!source)continue;
      let changed=false;
      for(const field of (low?['map']:['map','normalMap','roughnessMap'])){
       if(source[field]&&m[field]!==source[field]){
        m[field]=source[field];changed=true;
        if(field==='normalMap')m.normalScale.set(.27,.27);
       }
      }
      if(changed)m.needsUpdate=true;
     }
    }
    updateFinishes();
    // Refresh when an existing texture finishes loading independently.
    refreshFinishes=updateFinishes;
    const prep=(obj,scale)=>{
     const copy=obj.clone(true);copy.scale.y*=scale;
     copy.traverse(node=>{if(node.isMesh){node.castShadow=!low;node.receiveShadow=true;}});
     return copy;
    };
    const plan=entries.map(({d,model,surround=[]})=>{
     const h=d.height/SOURCE_H,moving=model.leaves[0].root;
     const fixed=[prep(parts.Frame,h)];
     if(d.id==='service')fixed.push(prep(parts.Canopy,h));
     const remove=[...model.root.children.filter(o=>o!==model.leaves[0].pivot&&!o.isInstancedMesh),
       ...moving.children.filter(o=>o.isMesh),...surround];
     return {root:model.root,moving,fixed,leaf:prep(parts.Leaf,h),remove};
    });
    for(const {root,moving,fixed,leaf,remove} of plan){
     for(const o of remove){o.removeFromParent();o.traverse(node=>node.geometry?.dispose());}
     root.add(...fixed);moving.add(leaf);
    }
    state='ready';
   }).catch(()=>{state='fallback';});
  },
  stats:()=>state,
 };
}
