import {loadM01ArchivesModel} from './m01-archives-model.js';
import {M02_DISTRIBUTION_POSTS} from './m02-market-distribution-plan.js';

const url=new URL('./assets/m02-marche-distribution.glb.gz?v=n02-marche-distribution-1',import.meta.url);

export function createM02MarketDistribution(T,room,M,{load=()=>loadM01ArchivesModel(url)}={}){
 const root=new T.Group();root.name='Enclave / distribution et réserve de seuil';room.add(root);
 const fallback=new T.Group();fallback.name='Marché / postes de secours';root.add(fallback);
 const cube=new T.BoxGeometry();let fallbackMeshes=0;
 for(const o of M02_DISTRIBUTION_POSTS){
  const g=new T.Group();g.rotation.y=o.yaw;g.position.set(o.x,0,o.z);fallback.add(g);
  const p=(m,size,pos)=>{const a=new T.Mesh(cube,m);a.scale.set(...size);a.position.set(...pos);g.add(a);fallbackMeshes++;};
  if(o.model==='Counter'){
   p(M.wood,[2.24,.081,.88],[0,.847,0]);p(M.plate,[1.85,.055,.69],[0,.298,0]);
   for(const x of [-.94,.94])for(const z of [-.33,.33])p(M.steel,[.064,.81,.068],[x,.414,z]);
   for(const x of [-.54,.48])p(M.woodDark,[.59,.20,.59],[x,.43,.028]);
   p(M.filterPaint,[.34,.32,.32],[-.65,1.055,.087]);p(M.paper,[.47,.10,.31],[.22,.935,.123]);
  }else{
   p(M.plate,[2.15,.18,.81],[0,.14,0]);
   for(const x of [-.53,.53]){
    p(M.plate,[.99,.53,.80],[x,.487,0]);p(M.dark,[1.02,.08,.85],[x,.778,0]);p(M.paper,[.27,.06,.02],[x,.525,-.417]);
   }
  }
 }
 let state='idle',triangles=0,meshes=0;
 return {
  update(player){
   if(state!=='idle'||!player||!M02_DISTRIBUTION_POSTS.some(o=>Math.hypot(player.x-o.x,player.z-o.z)<15))return;
   state='loading';
   Promise.resolve().then(load).then(scene=>{
    const candidates=['Counter','Dispatch'].map(name=>({name,node:scene.getObjectByName(name),slots:M02_DISTRIBUTION_POSTS.filter(o=>o.model===name)}));
    if(!root.parent||candidates.some(({node})=>!node))throw Error('Mobilier du marché incomplet');
    scene.updateMatrixWorld(true);
    const batch=new T.Group();batch.name='Marché / postes de distribution Blender';
    const pose=new T.Matrix4(),turn=new T.Matrix4();
    let t=0,d=0;
    for(const {node,name,slots} of candidates)node.traverse(m=>{
     if(!m.isMesh)return;
     if(!m.geometry.hasAttribute('color')||Array.isArray(m.material))throw Error('Matériau du marché invalide');
     const part=new T.InstancedMesh(m.geometry,m.material,slots.length);
     part.name='Marché / '+name+' / '+m.material.name;
     part.receiveShadow=true;part.castShadow=false;
     slots.forEach((o,i)=>part.setMatrixAt(i,pose.makeTranslation(o.x,0,o.z).multiply(turn.makeRotationY(o.yaw)).multiply(m.matrixWorld)));
     part.instanceMatrix.needsUpdate=true;part.computeBoundingSphere();batch.add(part);
     t+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3*slots.length;d++;
    });
    if(!t||t>4500||d>6)throw Error('Budget du marché dépassé');
    root.add(batch);fallback.visible=false;
    triangles=t;meshes=d;state='ready';
   }).catch(()=>{state='fallback';});
  },
  stats:()=>({state,triangles,meshes,fallbackMeshes}),
 };
}
