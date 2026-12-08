import {loadM01ArchivesModel} from './m01-archives-model.js';
import {M03_AID_ARRIVAL} from './m03-aid-arrival-plan.js';

const url=new URL('./assets/m03-avenue-secours.glb.gz?v=n03-avenue-secours-1',import.meta.url);
export function createM03AidArrival(T,parent,M,{low=false,load=()=>loadM01ArchivesModel(url)}={}){
 const root=new T.Group();root.name='Avenue des Secours / zone de préparation';parent.add(root);
 const fallback=new T.Group();root.add(fallback);
 const cube=new T.BoxGeometry();
 for(const spec of M03_AID_ARRIVAL){
  const g=new T.Group();g.rotation.y=spec.yaw;g.position.set(spec.x,0,spec.z);fallback.add(g);
  const piece=(mat,size,pos)=>{const mesh=new T.Mesh(cube,mat);mesh.scale.set(...size);mesh.position.set(...pos);g.add(mesh);};
  if(spec.name==='Shelter'){
   for(const x of [-1.54,1.54])piece(M.galva,[.148,2.66,.14],[x,1.34,.63]);
   piece(M.dark,[3.61,.14,1.48],[0,2.69,-.02]);piece(M.galva,[2.65,.084,.349],[0,.49,.37]);
   for(const x of [-1.03,1.03])piece(M.dark,[.12,.47,.30],[x,.24,.43]);
  }else if(spec.name==='Trolley'){
   for(const x of [-.551,.551])for(const z of [-.341,.341])piece(M.galva,[.05,.72,.05],[x,.42,z]);
   for(const y of [.27,.70])piece(M.galva,[1.22,.051,.77],[0,y,0]);
   for(const x of [-.36,.28])piece(M.dark,[.49,.22,.52],[x,.84,-.023]);
  }else{
   piece(M.dark,[1.78,.17,1.12],[0,.09,0]);
   for(const x of [-.843,.843])piece(M.galva,[.105,1.10,1.1],[x,.62,0]);
   for(const y of [.27,.71,1.14])piece(M.galva,[1.78,.07,1.1],[0,y,0]);
   for(const y of [.44,.875])for(const x of [-.52,.04,.57])piece(M.dark,[.42,.24,.8],[x,y,-.066]);
  }
 }
 let state='idle',triangles=0,meshes=0;
 return {
  update(player){
   if(state!=='idle'||!player||Math.abs(player.x)>32||player.z<34||player.z>74)return;
   state='loading';
   Promise.resolve().then(load).then(scene=>{
    const batch=new T.Group();batch.name='Avenue / mobilier de secours Blender';
    scene.updateMatrixWorld(true);
    let tris=0,draws=0;
    for(const spec of M03_AID_ARRIVAL){
     const node=scene.getObjectByName(spec.name);if(!node)throw Error('Équipement de secours incomplet');
     const model=new T.Group();model.position.set(spec.x,0,spec.z);model.rotation.y=spec.yaw;batch.add(model);
     node.traverse(m=>{
      if(!m.isMesh)return;
      if(!m.geometry.hasAttribute('color')||Array.isArray(m.material))throw Error('Matériau de secours invalide');
      const mesh=new T.Mesh(m.geometry,m.material);
      mesh.matrix.copy(m.matrixWorld);mesh.matrixAutoUpdate=false;
      mesh.castShadow=!low;mesh.receiveShadow=true;model.add(mesh);
      tris+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;draws++;
     });
    }
    if(!root.parent||tris<1||tris>4200||draws>9)throw Error('Budget du mobilier dépassé');
    root.add(batch);fallback.visible=false;
    triangles=tris;meshes=draws;state='ready';
   }).catch(()=>{state='fallback';});
  },
  stats:()=>({state,triangles,meshes,sites:M03_AID_ARRIVAL.length}),
 };
}
