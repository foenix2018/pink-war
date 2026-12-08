import {loadM01ArchivesModel} from './m01-archives-model.js';
import {M02_QUAI_STOCK,M02_QUAI_CRANE} from './m02-quai-stock-plan.js';
const url=new URL('./assets/m02-quai-stock.glb.gz?v=n02-quai-stock-1',import.meta.url);

export function createM02QuaiStock(T,parent,M,{low=false,load=()=>loadM01ArchivesModel(url)}={}){
 const root=new T.Group();root.name='Quai / stock et pont roulant';parent.add(root);
 const fallback=new T.Group();root.add(fallback);
 const cube=new T.BoxGeometry(),pose=new T.Matrix4(),turn=new T.Matrix4(),local=new T.Matrix4(),scale=new T.Matrix4();
 function batch(items,size,material){
  const mesh=new T.InstancedMesh(cube,material,items.length);mesh.receiveShadow=true;
  items.forEach((v,i)=>mesh.setMatrixAt(i,pose.makeTranslation(v.x,v.y||0,v.z).multiply(turn.makeRotationY(v.yaw||0)).multiply(local.makeTranslation(v.dx||0,0,v.dz||0)).multiply(scale.makeScale(...size))));
  mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();fallback.add(mesh);
 }
 const rows=M02_QUAI_STOCK;
 batch(rows.flatMap(r=>[.22,1.10,1.95].map(y=>({...r,y}))),[2.95,.09,.75],M.steel);
 batch(rows.flatMap(r=>[-1.475,1.475].flatMap(dx=>[-.33,.33].map(dz=>({...r,y:1.38,dx,dz})))),[.10,2.72,.09],M.helixBlack);
 batch(rows.flatMap(r=>[.49,1.39,2.24].flatMap(y=>[-.76,.70].map(dx=>({...r,y,dx})))),[1.20,.365,.60],M.plate);
 let state='idle',triangles=0,meshes=0;
 return {
  update(player){
   if(state!=='idle'||!player||player.x<10||player.z>-78||player.z<-99)return;
   state='loading';
   Promise.resolve().then(load).then(scene=>{
    const batch=new T.Group();batch.name='Quai / rayonnages et levage Blender';
    scene.updateMatrixWorld(true);
    let tris=0,draws=0;
    for(const [name,slots] of [['Supplies',rows.filter(r=>r.name==='Supplies')],['FlightCases',rows.filter(r=>r.name==='FlightCases')],['Crane',[M02_QUAI_CRANE]]]){
     const node=scene.getObjectByName(name);if(!node)throw Error('Équipement de quai incomplet');
     node.traverse(m=>{
      if(!m.isMesh)return;
      if(!m.geometry.hasAttribute('color')||Array.isArray(m.material))throw Error('Matériau de rayonnage invalide');
      const mesh=new T.InstancedMesh(m.geometry,m.material,slots.length);
      mesh.name='Quai / '+name+' / '+m.material.name;mesh.receiveShadow=true;mesh.castShadow=!low;
      slots.forEach((v,i)=>mesh.setMatrixAt(i,pose.makeTranslation(v.x,0,v.z).multiply(turn.makeRotationY(v.yaw)).multiply(m.matrixWorld)));
      mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();batch.add(mesh);
      tris+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3*slots.length;draws++;
     });
    }
    if(!root.parent||tris<1||tris>15000||draws>9)throw Error('Budget du stockage dépassé');
    root.add(batch);fallback.visible=false;
    triangles=tris;meshes=draws;state='ready';
   }).catch(()=>{state='fallback';});
  },
  stats:()=>({state,triangles,meshes,racks:rows.length,cranes:1}),
 };
}
