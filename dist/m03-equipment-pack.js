import {loadM01ArchivesModel} from './m01-archives-model.js';

// All static fittings share one bounded pack. The offline embodiment remains until the entire pack is valid.
export function createM03EquipmentPack(T,parent,{name,kitName,fixtures,decorate,near,url,low=false,load=()=>loadM01ArchivesModel(url),triangleBudget=4200,meshBudget=9}){
 const root=new T.Group();root.name=name;parent.add(root);
 const fallback=new T.Group();root.add(fallback);
 const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(.5,.5,1,8);
 const place=(r,s)=>{const g=new T.Group();g.rotation.y=s.yaw;g.position.set(s.x,s.y??.046,s.z);r.add(g);return g;};
 for(const s of fixtures){
  const g=place(fallback,s);
  const piece=(mat,size,pos,geo=cube)=>{const v=new T.Mesh(geo,mat);v.scale.set(...size);v.position.set(...pos);g.add(v);};
  decorate(piece,s,{cylinder});
 }
 let state='idle',triangles=0,meshes=0;
 return {
  update(player){
   if(state!=='idle'||!player||!near(player))return;
   state='loading';
   Promise.resolve().then(load).then(scene=>{
    const kit=new T.Group();kit.name=kitName;scene.updateMatrixWorld(true);
    let tris=0,draws=0;
    for(const spec of fixtures){
     const node=scene.getObjectByName(spec.name);if(!node)throw Error('Mobilier incomplet');
     const model=place(kit,spec);
     node.traverse(m=>{
      if(!m.isMesh)return;
      if(!m.geometry.hasAttribute('color')||Array.isArray(m.material))throw Error('Matériau du mobilier invalide');
      const mesh=new T.Mesh(m.geometry,m.material);
      mesh.matrix.copy(m.matrixWorld);mesh.matrixAutoUpdate=false;
      mesh.castShadow=!low;mesh.receiveShadow=true;model.add(mesh);
      tris+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;draws++;
     });
    }
    if(!root.parent||tris<1||tris>triangleBudget||draws>meshBudget)throw Error('Budget du mobilier dépassé');
    root.add(kit);fallback.removeFromParent();cube.dispose();cylinder.dispose();triangles=tris;meshes=draws;state='ready';
   }).catch(()=>{state='fallback';});
  },
  stats:()=>({state,triangles,meshes,sites:fixtures.length}),
 };
}
