const url=new URL('./assets/m01-workshop/drill-yard.glb.gz?v=aegis07-cour-1',import.meta.url);
export const M01_DRILL_YARD_MESH=Object.freeze({'drill-tower':'Tower','fuel-tank':'Tank'});
export const M01_DRILL_YARD_LIGHT=Object.freeze({x:-92.41,y:2.40,z:30.09,color:0xffe6c6,intensity:9,range:4.7,zone:'battery',axis:'z',room:'cour'});

const outsideCourt=Object.freeze({id:'cour'});
export function m01DrillYardLightRoom(eye,room){
 return room??(eye.y>=0&&eye.y<=3.5&&eye.x>=-97&&eye.x<=-80&&eye.z>=28&&eye.z<44?outsideCourt:null);
}

export function m01DrillYardFootprints(o){
 if(o.kind==='drill-tower')return [{...o,shadowStrength:.22}];
 if(o.kind!=='fuel-tank')return [o];
 const base={height:.35,y:0};
 return [
  {...base,x:o.x,z:o.z,hx:.64,hz:1.55,shadowStrength:.12},
  ...[-.85,.85].map(z=>({...base,x:o.x,z:o.z+z,hx:.847,hz:.221,shadowStrength:.18}))
 ];
}
async function loadKit(){
 const [response,{GLTFLoader}]=await Promise.all([fetch(url),import('./vendor/s19-gltf-loader.js')]);
 if(!response.ok)throw Error('Cour Caserne 07 : '+response.status);
 const raw=await response.arrayBuffer(),magic=new Uint8Array(raw,0,2);
 const bytes=magic[0]===31&&magic[1]===139
  ?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  :raw;
 return (await new GLTFLoader().parseAsync(bytes,'')).scene;
}
export function streamM01DrillYard(root,slots,{low=false,concrete=null,paint=null,load=loadKit}={}){
 let state='idle',triangles=0,meshes=0,fallbackTriangles=0,fallbackMeshes=0;
 for(const {fallback} of slots)fallback.traverse(m=>{
  if(!m.isMesh)return;
  fallbackMeshes++;
  fallbackTriangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3*(m.isInstancedMesh?m.count:1);
 });
 return {
  update(player){
   if(state!=='idle'||!player||slots.length!==2||!slots.some(({o})=>Math.hypot(player.x-o.x,player.z-o.z)<27))return;
   state='loading';
   Promise.resolve().then(load).then(scene=>{
    const candidates=slots.map(({o,fallback})=>({o,fallback,node:scene.getObjectByName(M01_DRILL_YARD_MESH[o.kind])}));
    if(!root.parent||candidates.some(({fallback,node})=>!node||fallback.parent!==root))throw Error('Cour incomplète');
    let t=0,d=0;
    for(const {o,node} of candidates){
     node.position.set(o.x,o.y||0,o.z);
     node.traverse(m=>{
      if(!m.isMesh)return;
      if(!m.geometry.hasAttribute('color'))throw Error('Matériau Cour 07 incomplet');
      m.name='Caserne 07 / '+M01_DRILL_YARD_MESH[o.kind]+' / '+m.material.name;
      m.receiveShadow=true;m.castShadow=!low&&o.kind==='drill-tower';
      t+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;d++;
      const isConcrete=m.material.name.includes('Béton'),finish=isConcrete&&o.kind==='drill-tower'?concrete:!isConcrete?paint:null;
      if(finish&&m.geometry.hasAttribute('uv')){
       if(isConcrete&&finish.map)m.material.map=finish.map;
       if(!low&&finish.normalMap){m.material.normalMap=finish.normalMap;m.material.normalScale.set(.27,.27);}
       if(!low&&finish.roughnessMap)m.material.roughnessMap=finish.roughnessMap;
       m.material.needsUpdate=true;
      }
     });
    }
    if(!t||t>=2800||d>6)throw Error('Budget de la cour dépassé');
    for(const {node,fallback} of candidates){root.add(node);fallback.visible=false;}
    triangles=t;meshes=d;state='ready';
   }).catch(()=>{state='fallback';});
  },
  stats:()=>({state,triangles,meshes,fallbackTriangles,fallbackMeshes}),
 };
}
