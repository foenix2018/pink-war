import {loadM01ArchivesModel} from './m01-archives-model.js';
import {M03_ANNEX_FIXTURES} from './m03-annex-equipment-plan.js';

const url=new URL('./assets/m03-annexe-equipements.glb.gz?v=n03-annexe-1',import.meta.url);
export function createM03AnnexEquipment(T,parent,M,{low=false,load=()=>loadM01ArchivesModel(url)}={}){
 const root=new T.Group();root.name='N03 / annexe : archives, oxygène et lavage';parent.add(root);
 const fallback=new T.Group();root.add(fallback);
 const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(.5,.5,1,8);
 const place=(r,s)=>{const g=new T.Group();g.rotation.y=s.yaw;g.position.set(s.x,.046,s.z);r.add(g);return g;};
 for(const s of M03_ANNEX_FIXTURES){
  const g=place(fallback,s);
  const piece=(mat,size,pos,geo=cube)=>{const v=new T.Mesh(geo,mat);v.scale.set(...size);v.position.set(...pos);g.add(v);};
  if(s.name==='Records'){
   piece(M.paint,[2.65,1.50,.075],[0,.8,-.321]);
   for(const x of [-1.29,-.44,.44,1.29])piece(M.paint,[.061,1.50,.705],[x,.80,0]);
   for(const y of [.155,.58,1.01,1.52])piece(M.galva,[2.60,.053,.71],[0,y,0]);
   for(const x of [-.87,0,.87])piece(M.paint,[.784,.34,.075],[x,.36,.31]);
  }else if(s.name==='Oxygen'){
   piece(M.dark,[2.11,.079,.76],[0,.144,0]);
   for(const x of [-.71,-.24,.24,.71])piece(M.paint,[.36,1.03,.36],[x,.71,.033],cylinder);
   for(const y of [.30,1.16,1.48])piece(M.galva,[2.12,.075,.083],[0,y,-.318]);
  }else{
   piece(M.paint,[2.02,.755,.675],[0,.49,-.007]);
   piece(M.galva,[2.18,.19,.70],[0,1.043,.02]);
   piece(M.galva,[2.18,.74,.07],[0,1.10,-.305]);
  }
 }
 let state='idle',triangles=0,meshes=0;
 return {
  update(player){
   if(state!=='idle'||!player||player.x>4||player.x< -55||player.z< -1||player.z>63)return;
   state='loading';
   Promise.resolve().then(load).then(scene=>{
    const kit=new T.Group();kit.name='Annexe / mobilier Blender';scene.updateMatrixWorld(true);
    let tris=0,draws=0;
    for(const spec of M03_ANNEX_FIXTURES){
     const node=scene.getObjectByName(spec.name);if(!node)throw Error('Mobilier de l’annexe incomplet');
     const model=place(kit,spec);
     node.traverse(m=>{
      if(!m.isMesh)return;
      if(!m.geometry.hasAttribute('color')||Array.isArray(m.material))throw Error('Matériau annexe invalide');
      const mesh=new T.Mesh(m.geometry,m.material);
      mesh.matrix.copy(m.matrixWorld);mesh.matrixAutoUpdate=false;
      mesh.castShadow=!low;mesh.receiveShadow=true;model.add(mesh);
      tris+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;draws++;
     });
    }
    if(!root.parent||tris<1||tris>4200||draws>9)throw Error('Budget de l’annexe dépassé');
    root.add(kit);fallback.removeFromParent();cube.dispose();cylinder.dispose();triangles=tris;meshes=draws;state='ready';
   }).catch(()=>{state='fallback';});
  },
  stats:()=>({state,triangles,meshes,sites:M03_ANNEX_FIXTURES.length}),
 };
}
