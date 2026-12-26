// Civil-industrial residual kit, all Blender authored. No gameplay or collision change.
const names=['GENERATOR','FPS_VENT','FPS_ELECTRIC','FPS_PIPE','SUSPENSION_ROD','SERVICE_ROOMS','CORE_CABLES'];
export async function prepareM06Residual(T,root,M,{low}){
 let source=null;
 try{
  const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
  const tag=low?'compact':'full';
  source=(await new GLTFLoader().loadAsync(new URL('./assets/m06/obj/n06-residual-'+tag+'.glb',import.meta.url).href)).scene;source.updateMatrixWorld(true);
  const parts={},report={ready:true,variant:tag,counts:{},trianglesUnique:0,rooms:false};let disposed=false;const originalMaterials=new Set();
  for(const n of names){const node=source.getObjectByName(n);if(!node)throw Error('Missing '+n);const bounds=new T.Box3().setFromObject(node);if(bounds.isEmpty())throw Error('Empty '+n);node.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.userData.noWorldShadow=true;report.trianglesUnique+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;originalMaterials.add(o.material);if(n==='SERVICE_ROOMS'){const map={concrete:'concrete',steel:'steel',graphite:'dark',plate:'plate',yellow:'yellow',paint:'plate'}[o.material?.name];if(map&&M[map]){o.material=M[map];const uv=o.geometry.attributes.uv;if(uv){for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i));uv.needsUpdate=true;}}}}});parts[n]={node,bounds};}
  const installed=[];
  function attach(name,parent,x=0,y=0,z=0,yaw=0,fit=null){if(disposed||!parts[name])return null;const p=parts[name],n=p.node.clone(true);n.name=name+' / Blender N06';n.rotation.y=yaw;n.position.set(x,y,z);if(fit){const s=p.bounds.getSize(new T.Vector3()),c=p.bounds.getCenter(new T.Vector3());n.scale.set(fit[0]/s.x,fit[1]/s.y,fit[2]/s.z);n.position.set(x-c.x*n.scale.x,y-p.bounds.min.y*n.scale.y,z-c.z*n.scale.z);}parent.add(n);installed.push(n);report.counts[name]=(report.counts[name]||0)+1;return n;}
  function place(name,x,y,z,yaw=0,fit=null){return attach(name,root,x,y,z,yaw,fit);}
  function rooms(){const old=root.getObjectByName('Authored functional service rooms');if(!old)return false;const instanced=old.children.filter(x=>x.isInstancedMesh);if(!instanced.length)return false;
   if(!place('SERVICE_ROOMS',0,0,0))return false;
   // Old labels are the original in-game text. Remove only physical instances and label backing.
   for(const o of instanced){old.remove(o);o.geometry.dispose();o.dispose();}
   for(const g of old.children)if(g.isGroup)for(const o of [...g.children])if(o.isMesh&&!o.material?.map){g.remove(o);o.geometry.dispose();}
   report.rooms=true;return true;}
  function generator(parent,o){return attach('GENERATOR',parent,o.x,o.y||0,o.z,0,[o.hx*2,o.height,o.hz*2]);}
  function station(parent,type,p,y,yaw){return attach(type==='wet'?'FPS_PIPE':type==='electric'?'FPS_ELECTRIC':'FPS_VENT',parent,p.x,y,p.z,yaw);}
  function hanger(parent,x,y,z,h){const n=attach('SUSPENSION_ROD',parent,x,y,z);if(!n)return false;n.scale.y=h;return true;}
  function dispose(){if(disposed)return;disposed=true;for(const n of installed)n.removeFromParent();const g=new Set(),t=new Set();source.traverse(o=>{if(o.geometry)g.add(o.geometry);});for(const m of originalMaterials)for(const v of Object.values(m))if(v?.isTexture)t.add(v);g.forEach(x=>x.dispose());originalMaterials.forEach(x=>x.dispose());t.forEach(x=>x.dispose());}
  return {report,attach,place,rooms,generator,station,hanger,dispose};
 }catch(e){if(source)source.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();});console.warn('N06 accessoires Blender / repli',e.message);return null;}
}
