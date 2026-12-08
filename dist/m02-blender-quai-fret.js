import {loadM01ArchivesModel} from './m01-archives-model.js';
import {M02_QUAI_FRET} from './m02-quai-fret-plan.js';
const url=new URL('./assets/m02-quai-fret.glb.gz?v=n02-quai-1',import.meta.url);

export function createM02QuaiFret(T,parent,{low=false,load=()=>loadM01ArchivesModel(url)}={}){
 const mounts=new Map();let state='idle',triangles=0,meshes=0;
 return {
  add(o,fallback){if(o.dockLoad)mounts.set(o.dockLoad,{o,fallback});},
  update(player){
   if(state!=='idle'||!player||player.x<10||player.z>-78||player.z<-99)return;
   state='loading';
   Promise.resolve().then(load).then(scene=>{
    const batch=new T.Group();batch.name='Quai / fret et manutention Blender';
    scene.updateMatrixWorld(true);
    let tris=0,draws=0;
    for(const {name} of M02_QUAI_FRET){
     const node=scene.getObjectByName(name),site=mounts.get(name);
     if(!node||!site)throw Error('Fret incomplet');
     const model=new T.Group();
     model.position.set(site.o.x,0,site.o.z);model.name=name;batch.add(model);
     node.traverse(m=>{
      if(!m.isMesh)return;
      if(!m.geometry.hasAttribute('color')||Array.isArray(m.material))throw Error('Matériau de fret invalide');
      const mesh=new T.Mesh(m.geometry,m.material);
      mesh.matrix.copy(m.matrixWorld);mesh.matrixAutoUpdate=false;
      mesh.castShadow=!low;mesh.receiveShadow=true;model.add(mesh);
      tris+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;draws++;
     });
    }
    if(!parent.parent||tris<1||tris>4800||draws>9)throw Error('Budget du fret dépassé');
    parent.add(batch);
    for(const {fallback} of mounts.values())fallback.visible=false;
    triangles=tris;meshes=draws;state='ready';
   }).catch(()=>{state='fallback';});
  },
  stats:()=>({state,triangles,meshes,sites:mounts.size}),
 };
}
