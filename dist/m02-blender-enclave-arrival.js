import {loadM01ArchivesModel} from './m01-archives-model.js';
import {M02_ARRIVAL_FRAME,M02_CLINIC_RACK} from './m02-enclave-arrival-plan.js';
const url=new URL('./assets/m02-enclave-arrivee.glb.gz?v=n02-enclave-arrivee-1',import.meta.url);

export function createM02EnclaveArrival(T,root,M,{low=false,load=()=>loadM01ArchivesModel(url)}={}){
 const positions={Arrival:M02_ARRIVAL_FRAME,Medic:M02_CLINIC_RACK};
 const fallback=new T.Group();fallback.name='Sous les néons / repli du matériel de l’enclave';root.add(fallback);
 const box=new T.BoxGeometry();let fallbackMeshes=0;
 const build=(part,layout)=>{
  const g=new T.Group();g.position.set(layout.x,layout.y,layout.z);g.rotation.y=layout.yaw;fallback.add(g);
  const a=(material,size,position)=>{const m=new T.Mesh(box,material);m.position.set(...position);m.scale.set(...size);g.add(m);fallbackMeshes++;};
  if(part==='Arrival'){
   for(const x of [-1.63,1.63])a(M.plate,[.21,2.52,.245],[x,1.32,-.03]);
   a(M.dark,[3.45,.21,.23],[0,2.73,-.03]);a(M.steel,[1.54,.12,.038],[0,2.71,-.171]);
  }else{
   a(M.plate,[1.56,1.32,.052],[0,.855,.293]);
   for(const x of [-.741,.741])a(M.steel,[.061,1.48,.61],[x,.77,0]);
   for(const y of [.23,.69,1.05,1.50])a(M.plate,[1.55,.05,.62],[0,y,0]);
   for(const [x,y] of [[-.36,.36],[.36,.36],[-.37,.82],[.36,1.20]])a(M.paper,[.57,.18,.48],[x,y,-.035]);
  }
 };
 for(const [part,layout] of Object.entries(positions))build(part,layout);
 // The starting room and clinic both demand this small pack on approach.
 let state='idle',triangles=0,meshes=0;
 return {
  update(player){
   if(state!=='idle'||!player||!Object.values(positions).some(o=>Math.hypot(player.x-o.x,player.z-o.z)<12))return;
   state='loading';
   Promise.resolve().then(load).then(scene=>{
    const candidates=Object.entries(positions).map(([name,p])=>({name,p,node:scene.getObjectByName(name)}));
    if(!root.parent||candidates.some(({node})=>!node))throw Error('Matériel de l’enclave incomplet');
    let t=0,d=0;
    for(const {name,p,node} of candidates){
     node.position.set(p.x,p.y,p.z);node.rotation.y=p.yaw;
     node.traverse(m=>{
      if(!m.isMesh)return;
      if(!m.geometry.hasAttribute('color'))throw Error('Pigments manquants');
      m.name='Sous les néons / '+name+' / '+m.material.name;
      m.castShadow=false;m.receiveShadow=true;
      t+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;d++;
      if(!low&&m.geometry.hasAttribute('uv')&&/Métal nu|Émail/u.test(m.material.name)&&M.plate?.normalMap){
       m.material.normalMap=M.plate.normalMap;m.material.normalScale.set(.19,.19);m.material.needsUpdate=true;
      }
     });
    }
    if(!t||t>2500||d>6)throw Error('Budget mobilier de l’enclave dépassé');
    for(const {node} of candidates)root.add(node);fallback.visible=false;
    triangles=t;meshes=d;state='ready';
   }).catch(()=>{state='fallback';});
  },
  stats:()=>({state,triangles,meshes,fallbackMeshes}),
 };
}
