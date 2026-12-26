// Actual missing upper terrain faces, clipped above the playable cave entrance and
// reconstructed in Blender. Uses the existing terrain rock shader and original UV/color.
export async function attachM07CliffCrown(T,scene,terrain,{low}){
 try{
  const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
  const asset=new URL('./assets/m07/obj/n07-cliff-crown-'+(low?'compact':'full')+'.glb',import.meta.url);
  const loaded=await new GLTFLoader().loadAsync(asset.href);loaded.scene.updateMatrixWorld(true);
  const n=loaded.scene.getObjectByName('N07_CLIFF_CROWN');if(!n?.isMesh)throw Error('Missing Blender cliff crown');
  const g=n.geometry.clone().applyMatrix4(n.matrixWorld);const uv=g.attributes.uv;
  if(uv)for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i));g.computeBoundingBox();g.computeBoundingSphere();
  if(g.boundingBox.min.y<6.94)throw Error('Unexpected cave clearance');
  const mat=Array.isArray(terrain.material)?terrain.material[2]:terrain.material;
  const mesh=new T.Mesh(g,mat);mesh.name='N07 · couronne de falaise raccordée Blender';mesh.userData.blenderResidual=true;mesh.receiveShadow=terrain.receiveShadow;scene.add(mesh);
  loaded.scene.traverse(o=>{o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[])m.dispose();});
  return {report:{ready:true,triangles:(g.index?.count||g.attributes.position.count)/3,minY:g.boundingBox.min.y,maxY:g.boundingBox.max.y},dispose(){scene.remove(mesh);g.dispose();}};
 }catch(e){console.warn('N07 cliff crown — original terrain retained',e.message);return null;}
}
