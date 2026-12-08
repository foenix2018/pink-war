const url=new URL('./assets/m01-workshop/archives-hall.glb.gz?v=n01-archives-hall-1',import.meta.url);
export const M01_HALL_MODELS=Object.freeze({reception:'Counter',display:'Cabinet'});
export const M01_ARCHIVES_DESK_LAMP=Object.freeze({x:7.13,y:1.55,z:-74.62,room:'hall',zone:'local',color:0xffe6c6,intensity:6.5,range:4.15});
export function m01HallContact(o){
 if(!Object.hasOwn(M01_HALL_MODELS,o.kind))return [o];
 const isCounter=o.kind==='reception';
 return [{...o,hx:o.hx-(isCounter?.13:.070),hz:o.hz-.07,shadowStrength:isCounter?.16:.17}];
}
async function loadKit(){
 const [response,{GLTFLoader}]=await Promise.all([fetch(url),import('./vendor/s19-gltf-loader.js')]);
 if(!response.ok)throw Error('Mobilier du hall : '+response.status);
 const raw=await response.arrayBuffer(),magic=new Uint8Array(raw,0,2);
 const bytes=magic[0]===31&&magic[1]===139
  ?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  :raw;
 return (await new GLTFLoader().parseAsync(bytes,'')).scene;
}

export function streamM01ArchivesHall(root,slots,{low=false,scan=null,load=loadKit}={}){
 let state='idle',triangles=0,meshes=0,fallbackTriangles=0,fallbackMeshes=0;
 const visit=(node,cb)=>node.traverse(m=>{if(m.isMesh)cb(m,(m.geometry.index?.count??m.geometry.attributes.position.count)/3*(m.isInstancedMesh?m.count:1));});
 for(const {fallback} of slots)visit(fallback,(_m,t)=>{fallbackTriangles+=t;fallbackMeshes++;});
 return {
  update(player){
   if(state!=='idle'||!player||slots.length!==2||!slots.some(({o})=>Math.hypot(player.x-o.x,player.z-o.z)<19))return;
   state='loading';
   Promise.resolve().then(load).then(scene=>{
    const candidates=slots.map(({o,fallback})=>({o,fallback,node:scene.getObjectByName(M01_HALL_MODELS[o.kind])}));
    if(!root.parent||candidates.some(({fallback,node})=>!node||fallback.parent!==root))throw Error('Mobilier du hall incomplet');
    let t=0,d=0,glass=0;
    for(const {o,node} of candidates){
     node.position.set(o.x,o.y||0,o.z);
     visit(node,(m,tri)=>{
      if(!m.geometry.hasAttribute('color'))throw Error('Pigments manquants');
      m.name='Archives / '+M01_HALL_MODELS[o.kind]+' / '+m.material.name;
      m.receiveShadow=true;m.castShadow=false;t+=tri;d++;
      if(m.material.name==='Vitrage'){
       glass++;
       // A light transparent tint only. No transmission renderer or extra reflection pass.
       Object.assign(m.material,{transparent:true,opacity:.22,depthWrite:false,side:2,roughness:.27});
       m.material.forceSinglePass=true;m.receiveShadow=false;m.renderOrder=3;m.material.needsUpdate=true;
      }else if(!low&&m.geometry.hasAttribute('uv')&&/Métal nu|Émail/u.test(m.material.name)){
       if(scan?.normalMap){m.material.normalMap=scan.normalMap;m.material.normalScale.set(.19,.19);}
       if(scan?.roughnessMap)m.material.roughnessMap=scan.roughnessMap;
       m.material.needsUpdate=true;
      }
     });
    }
    if(!t||t>850||d>6||glass!==1)throw Error('Budget du hall dépassé');
    for(const {node,fallback} of candidates){root.add(node);fallback.visible=false;}
    triangles=t;meshes=d;state='ready';
   }).catch(()=>{state='fallback';});
  },
  stats:()=>({state,triangles,meshes,fallbackTriangles,fallbackMeshes}),
 };
}
