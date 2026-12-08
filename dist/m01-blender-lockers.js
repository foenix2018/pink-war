import * as T from './vendor/three.webgpu.min.js';
const url=new URL('./assets/m01-workshop/locker-room.glb.gz?v=vestiaires-07-1',import.meta.url);
const placements=Object.freeze([
 {name:'West',kind:'lockers',x:-96.4,z:69,yaw:-Math.PI/2},
 {name:'South',kind:'lockers',x:-91,z:73.4,yaw:0},
 {name:'Bench',kind:'bench',x:-91,z:68.6,yaw:0},
]);
export const m01LockerAssembly=o=>placements.find(p=>p.kind===o.kind&&Math.abs(p.x-o.x)<.001&&Math.abs(p.z-o.z)<.001);

async function loadKit(){
 const [response,{GLTFLoader}]=await Promise.all([fetch(url),import('./vendor/s19-gltf-loader.js')]);
 if(!response.ok)throw Error('Vestiaires Caserne 07 : '+response.status);
 const raw=await response.arrayBuffer(),magic=new Uint8Array(raw,0,2);
 const bytes=magic[0]===31&&magic[1]===139
  ?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  :raw;
 return (await new GLTFLoader().parseAsync(bytes,new URL('.',url).href)).scene;
}

export function streamM01Lockers(root,slots,{low=false,scan=null,load=loadKit}={}){
 let state='idle';
 return {
  update(player){
   if(state!=='idle'||!player||slots.length!==placements.length||Math.hypot(player.x+90.4,player.z-69)>24)return;
   state='loading';
   Promise.resolve().then(load).then(scene=>{
    const frame=scene.getObjectByName('Frame'),door=scene.getObjectByName('Door'),bench=scene.getObjectByName('Bench');
    if(!root.parent||!frame||!door||!bench||slots.some(({fallback})=>fallback.parent!==root))throw Error('Inventaire des vestiaires incomplet');
    scene.updateMatrixWorld(true);
    function setup(obj){
     if(!obj.isMesh)return;
     obj.receiveShadow=true;obj.castShadow=!low;
     const mat=obj.material;
     if(!low&&obj.geometry.hasAttribute('uv')&&/Émail|Métal nu/u.test(mat.name)){
      if(scan?.normalMap){mat.normalMap=scan.normalMap;mat.normalScale.set(.27,.27);}
      if(scan?.roughnessMap)mat.roughnessMap=scan.roughnessMap;
      mat.needsUpdate=true;
     }
    }
    const placed=slots.map(({anchor,fallback,y})=>{
     const node=new T.Group();node.name='Caserne 07 / '+anchor.name;
     node.position.set(anchor.x,y,anchor.z);node.rotation.y=anchor.yaw;
     node.add((anchor.name==='Bench'?bench:frame).clone(true));node.traverse(setup);
     if(anchor.name!=='Bench'){
      const doors=Array.from({length:14},(_,index)=>index).filter(i=>anchor.name!=='West'||i!==8);
      const shift=new T.Matrix4(),instanceMatrix=new T.Matrix4(),colour=new T.Color();
      door.traverse(mesh=>{
       if(!mesh.isMesh)return;
       const batch=new T.InstancedMesh(mesh.geometry,mesh.material,doors.length);
       batch.name='Portes répétées · '+mesh.material.name;
       const coloured=mesh.material.name.startsWith('Émail · bleu');
       doors.forEach((bay,j)=>{
        instanceMatrix.multiplyMatrices(shift.makeTranslation(-4.2+(bay+.5)*.6,0,0),mesh.matrixWorld);
        batch.setMatrixAt(j,instanceMatrix);
        if(coloured)batch.setColorAt(j,colour.setHex([0xffffff,0xeaf0f9,0xc0caca,0xbce7ff,0xd4e7e9,0xa9d2cd,0xffffff][bay%7]));
       });
       batch.instanceMatrix.needsUpdate=true;if(batch.instanceColor)batch.instanceColor.needsUpdate=true;
       batch.computeBoundingSphere();setup(batch);node.add(batch);
      });
     }
     return {node,fallback};
    });
    for(const {node,fallback} of placed){root.add(node);fallback.visible=false;}
    state='ready';
   }).catch(()=>{state='fallback';});
  },
  stats:()=>state,
 };
}
