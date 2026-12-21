import {facadePose} from './m20-facades-blender.js?v=blender-facades-droites-1';
const url=new URL('./assets/m20/veille-soubassements.glb?v=blender-soubassements-1',import.meta.url).href;
// Dress only the exterior face of the grounded six 13 m foundations.
export function loadStoneFootings(T,root,plans,loader){
 let cancelled=false,batch=null,cleanup=()=>{};
 const slots=plans.filter(p=>Math.abs(p.length-13)<.001&&p.w.h===7).map(facadePose);
 const ready=Promise.resolve().then(()=>loader.loadAsync(url)).then(({scene})=>{
  const parts=[],g=new Set(),m=new Set(),t=new Set();scene.updateMatrixWorld(true);
  scene.traverse(o=>{if(o.isMesh){parts.push(o);g.add(o.geometry);for(const mat of [].concat(o.material)){m.add(mat);for(const v of Object.values(mat))if(v?.isTexture)t.add(v);}}});
  const free=()=>{for(const v of t)v.dispose();for(const v of m)v.dispose();for(const v of g)v.dispose();};
  if(cancelled||parts.length!==1||slots.length!==6){free();return false;}
  const item=parts[0],mesh=new T.InstancedMesh(item.geometry,item.material,slots.length),position=new T.Matrix4(),matrix=new T.Matrix4();
  slots.forEach(([x,y,z,phi],i)=>{position.makeRotationY(phi).setPosition(x,y,z);mesh.setMatrixAt(i,matrix.multiplyMatrices(position,item.matrixWorld));});
  mesh.name='M20 / Soubassements de pierre / Blender';mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;mesh.castShadow=false;mesh.userData.noWorldShadow=true;
  root.add(mesh);batch=mesh;cleanup=free;return true;
 }).catch(()=>false);
 return {ready,count:()=>batch?.count??0,dispose(){cancelled=true;if(batch){batch.removeFromParent();batch.dispose();batch=null;cleanup();}}};
}
