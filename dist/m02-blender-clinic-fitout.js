import {loadM01ArchivesModel} from './m01-archives-model.js';
import {M02_CLINIC_FITOUT} from './m02-clinic-fitout-plan.js';

const url=new URL('./assets/m02-dispensaire-soins.glb.gz?v=n02-soins-1',import.meta.url);
export function createM02ClinicFitout(T,parent,M,{load=()=>loadM01ArchivesModel(url)}={}){
 const root=new T.Group();root.name='Dispensaire / poste de soins et réseau mural';parent.add(root);
 const fallback=new T.Group();root.add(fallback);
 const cube=new T.BoxGeometry();
 for(const spec of M02_CLINIC_FITOUT){
  const g=new T.Group();g.rotation.y=spec.yaw;g.position.set(spec.x,0,spec.z);fallback.add(g);
  const piece=(mat,size,pos)=>{const mesh=new T.Mesh(cube,mat);mesh.scale.set(...size);mesh.position.set(...pos);g.add(mesh);};
  if(spec.name==='Wash'){
   piece(M.plate,[3.02,.92,.72],[0,.46,0]);piece(M.steel,[3.03,.065,.79],[0,.97,0]);piece(M.steel,[3.02,.22,.05],[0,1.10,.35]);
   piece(M.dark,[.85,.012,.51],[-.65,1.009,0]);
   piece(M.steel,[.042,.26,.042],[-.63,1.125,.32]);piece(M.steel,[.04,.042,.20],[-.63,1.247,.245]);
   for(const y of [.39,.60,.81])piece(M.dark,[.28,.032,.025],[1,y,-.374]);
  }else{
   piece(M.plate,[3.5,.28,.16],[-.19,1.69,.097]);
   for(const x of [-1.58,-.78,.05,.87])piece(M.steel,[.21,.17,.075],[x,1.69,-.01]);
   piece(M.plate,[.76,.67,.31],[1.22,2.27,.010]);
  }
 }
 let state='idle',triangles=0,meshes=0;
 return {
  update(player){
   if(state!=='idle'||!player||Math.abs(player.x-23)>10||Math.abs(player.z-85)>12)return;
   state='loading';
   Promise.resolve().then(load).then(scene=>{
    const batch=new T.Group();batch.name='Dispensaire / mobilier Blender';
    scene.updateMatrixWorld(true);
    let tris=0,draws=0;
    for(const spec of M02_CLINIC_FITOUT){
     const node=scene.getObjectByName(spec.name);if(!node)throw Error('Équipement du dispensaire incomplet');
     const g=new T.Group();g.position.set(spec.x,0,spec.z);g.rotation.y=spec.yaw;batch.add(g);
     node.traverse(m=>{
      if(!m.isMesh)return;
      if(!m.geometry.hasAttribute('color')||Array.isArray(m.material))throw Error('Matériau du dispensaire invalide');
      const mesh=new T.Mesh(m.geometry,m.material);
      mesh.matrix.copy(m.matrixWorld);mesh.matrixAutoUpdate=false;mesh.receiveShadow=true;g.add(mesh);
      tris+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;draws++;
     });
    }
    if(!root.parent||tris<1||tris>3200||draws>6)throw Error('Budget du dispensaire dépassé');
    root.add(batch);fallback.visible=false;triangles=tris;meshes=draws;state='ready';
   }).catch(()=>{state='fallback';});
  },
  stats:()=>({state,triangles,meshes}),
 };
}
