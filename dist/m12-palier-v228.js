import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export function mountM12Palier228(T,parent,M,{compact}){
 const root=new T.Group();root.name='N12 / Allée de Résonance';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m12/refit228/'+name+'.glb.gz?v=228',import.meta.url),castShadow:()=>false});
 const key='allee resonance';
 let fallback=[],disposed=false;
 function installFallback(){
  if(disposed)return;
  const bars=new T.InstancedMesh(new T.BoxGeometry(.038,.018,3.55),M.steel,6);
  const studs=new T.InstancedMesh(new T.CylinderGeometry(.028,.028,.026,compact?10:12),M.dark,12);
  const t=new T.Matrix4();let i=0,j=0;
  for(const x of [3.15,6.85])for(const z of [-49.9,-46.1,-42.3]){
   bars.setMatrixAt(i++,t.makeTranslation(x,16.009,z));
   for(const d of [-1.77,1.77])studs.setMatrixAt(j++,t.makeTranslation(x,16.021,z+d));
  }
  fallback=[bars,studs];
  for(const mesh of fallback){mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;root.add(mesh);}
 }
 const ready=kit.set(key,{standard:'palier-resonance-v228',compact:'palier-resonance-v228-compact',limit:90_000}).then(()=>{
  if(!kit.stats()[key]?.loaded){installFallback();return;}
  kit.handle(key)?.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;o.receiveShadow=true;
   const m=o.material;if(/ambre/.test(m.name))return;
   const src=M.steel;
   m.normalMap??=src.normalMap;m.normalScale?.set(.52,.52);
   m.roughnessMap??=src.roughnessMap;m.needsUpdate=true;
  });
 });
 return {ready,stats:()=>({...kit.stats()[key],fallback:fallback.length===2}),
  dispose(){disposed=true;kit.dispose();for(const mesh of fallback){mesh.geometry.dispose();mesh.dispose();}root.removeFromParent();}};
}
