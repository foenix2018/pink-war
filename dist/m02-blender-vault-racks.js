import {loadM01ArchivesModel} from './m01-archives-model.js';
import {M02_VAULT_RACKS,M02_VAULT_ROW_X} from './m02-vault-rack-plan.js';

const url=new URL('./assets/m02-coffre-baies.glb.gz?v=n02-coffre-1',import.meta.url);
export function createM02VaultRacks(T,parent,M,{low=false,load=()=>loadM01ArchivesModel(url)}={}){
 const root=new T.Group();root.name='Coffre / rangées et alimentation';parent.add(root);
 const fallback=new T.Group();fallback.name='Coffre / racks de secours';root.add(fallback);
 const cube=new T.BoxGeometry(),pose=new T.Matrix4(),turn=new T.Matrix4(),local=new T.Matrix4(),scale=new T.Matrix4();
 const batch=(spec,material,{size,at,group=fallback})=>{
  const mesh=new T.InstancedMesh(cube,material,spec.length);mesh.receiveShadow=true;
  const [x,y,z]=at;
  spec.forEach((v,i)=>mesh.setMatrixAt(i,pose.makeTranslation(v.x,0,v.z).multiply(turn.makeRotationY(v.yaw||0)).multiply(local.makeTranslation(x,y,z)).multiply(scale.makeScale(...size))));
  mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();group.add(mesh);
 };
 batch(M02_VAULT_RACKS,M.helixBlack,{size:[1.15,2.52,.88],at:[0,1.26,0]});
 const panels=[.54,1.15,1.76,2.35].flatMap(y=>M02_VAULT_RACKS.map(b=>({...b,y})));
 const face=new T.InstancedMesh(cube,M.steel,panels.length);
 panels.forEach((r,i)=>face.setMatrixAt(i,pose.makeTranslation(r.x,r.y,r.z).multiply(turn.makeRotationY(r.yaw)).multiply(local.makeTranslation(0,0,-.441)).multiply(scale.makeScale(.83,.075,.026))));
 face.instanceMatrix.needsUpdate=true;face.computeBoundingSphere();fallback.add(face);
 // Top service channels rest on the cabinets; wiring crosses overhead only.
 const ducts=new T.Group();ducts.name='Coffre / chemins d’alimentation';root.add(ducts);
 const reserveBlue=new T.MeshStandardMaterial({color:0x2979bd,roughness:.65,metalness:.22});
 const rows=M02_VAULT_ROW_X.map(x=>({x,z:-90.04}));
 batch(rows,M.helixBlack,{size:[.27,.13,7.75],at:[0,2.638,0],group:ducts});
 batch(rows,M.steel,{size:[.30,.046,7.73],at:[0,2.73,0],group:ducts});
 for(const [xi,color] of [[M02_VAULT_ROW_X.slice(0,2),reserveBlue],[M02_VAULT_ROW_X.slice(2),M.helixRed]]){
  const harness=xi.flatMap(x=>[-.068,.068].map(dx=>({x:x+dx,z:-90.04})));
  batch(harness,color,{size:[.026,.018,7.53],at:[0,2.758,0],group:ducts});
 }
 let state='idle',triangles=0,meshes=0;
 return {
  update(player){
   if(state!=='idle'||!player||player.x>-8||player.z>-79||player.z<-99)return;
   state='loading';
   Promise.resolve().then(load).then(scene=>{
    const cabinetBatch=new T.Group();cabinetBatch.name='Coffre / baies Blender';
    scene.updateMatrixWorld(true);
    let tris=0,draws=0;
    for(const name of ['Data','Feed']){
     const node=scene.getObjectByName(name),slots=M02_VAULT_RACKS.filter(r=>r.model===name);
     if(!node)throw Error('Baies de données incomplètes');
     node.traverse(m=>{
      if(!m.isMesh)return;
      if(!m.geometry.hasAttribute('color')||Array.isArray(m.material))throw Error('Matériau de baie invalide');
      const mesh=new T.InstancedMesh(m.geometry,m.material,slots.length);
      mesh.name='Coffre / '+name+' / '+m.material.name;mesh.receiveShadow=true;mesh.castShadow=!low;
      slots.forEach((v,i)=>mesh.setMatrixAt(i,pose.makeTranslation(v.x,0,v.z).multiply(turn.makeRotationY(v.yaw)).multiply(m.matrixWorld)));
      mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();cabinetBatch.add(mesh);
      tris+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3*slots.length;draws++;
     });
    }
    if(!root.parent||tris<1||tris>26000||draws>6)throw Error('Budget des baies dépassé');
    root.add(cabinetBatch);fallback.visible=false;
    triangles=tris;meshes=draws;state='ready';
   }).catch(()=>{state='fallback';});
  },
  stats:()=>({state,racks:M02_VAULT_RACKS.length,rows:M02_VAULT_ROW_X.length,triangles,meshes}),
 };
}
