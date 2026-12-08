import {loadM01ArchivesModel} from './m01-archives-model.js';
const url=new URL('./assets/m02-tour-controle.glb.gz?v=n02-tour-1',import.meta.url);

export function createM02TransitControl(T,parent,{low=false,load=()=>loadM01ArchivesModel(url)}={}){
 const mounts=[];let state='idle',triangles=0,meshes=0;
 function add(name,o,fallback){
  const yaw=name==='Scanner'&&o.x<0?Math.PI:0;
  mounts.push({name,x:o.x,z:o.z,yaw,fallback});
 }
 return {
  add,
  update(player){
   if(state!=='idle'||!player||Math.abs(player.x)>32||player.z>-64)return;
   state='loading';
   Promise.resolve().then(load).then(scene=>{
    const batch=new T.Group();batch.name='Tour de transit / contrôle Blender';
    scene.updateMatrixWorld(true);
    let tris=0,draws=0;
    for(const name of ['Desk','Scanner','Bollard']){
     const node=scene.getObjectByName(name),items=mounts.filter(m=>m.name===name);
     if(!node||items.length!==({Desk:1,Scanner:2,Bollard:4}[name]))throw Error('Équipement de transit incomplet');
     const transform=new T.Matrix4(),rotation=new T.Matrix4();
     node.traverse(m=>{
      if(!m.isMesh)return;
      if(!m.geometry.hasAttribute('color')||Array.isArray(m.material))throw Error('Matériau de transit invalide');
      const mesh=new T.InstancedMesh(m.geometry,m.material,items.length);
      mesh.name='Transit / '+name+' / '+m.material.name;
      mesh.receiveShadow=true;mesh.castShadow=!low;
      items.forEach((v,i)=>mesh.setMatrixAt(i,transform.makeTranslation(v.x,0,v.z).multiply(rotation.makeRotationY(v.yaw)).multiply(m.matrixWorld)));
      mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();batch.add(mesh);
      tris+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3*items.length;draws++;
     });
    }
    if(!parent.parent||tris<1||tris>8500||draws>9)throw Error('Budget du contrôle de transit dépassé');
    parent.add(batch);
    for(const m of mounts)m.fallback.visible=false;
    triangles=tris;meshes=draws;state='ready';
   }).catch(()=>{state='fallback';});
  },
  stats:()=>({state,triangles,meshes,sites:mounts.length}),
 };
}
