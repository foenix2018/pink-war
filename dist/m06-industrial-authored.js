// N06 fixed authored models. No collision, triggers, combat or state modifications.
const names=['FURNACE','MOLTEN_TROUGH','ARM_BASE','ARM_LOWER','ARM_UPPER','ARM_WRIST','ASSEMBLY_GATE','ASSEMBLY_CRADLE','CONTAINER_ISO','STACKED_CRATES','MAST','COOLANT_OUTLET'];
export async function prepareM06IndustrialAuthored(T,root,{low}){
 let source=null;
 try{
  const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
  const file=low?'n06-industrial-authored-compact.glb':'n06-industrial-authored.glb';
  source=(await new GLTFLoader().loadAsync(new URL('./assets/m06/obj/'+file,import.meta.url).href)).scene;
  source.updateMatrixWorld(true);const parts={},report={ready:true,variant:low?'compact':'normal',counts:{},trianglesUnique:0,primitivesUnique:0};let disposed=false;
  for(const name of names){const node=source.getObjectByName(name);if(!node)throw Error('Missing '+name);const bounds=new T.Box3().setFromObject(node);if(bounds.isEmpty())throw Error('Empty '+name);node.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.userData.noWorldShadow=true;report.trianglesUnique+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;report.primitivesUnique++;}});parts[name]={node,bounds};}
  const assets=[],matCache=new Map();
  function clone(name){if(disposed||!parts[name])return null;const p=parts[name],n=p.node.clone(true);n.name=name+' / Blender N06';report.counts[name]=(report.counts[name]||0)+1;assets.push(n);return n;}
  function attach(name,parent,x=0,y=0,z=0,yaw=0,fit=null,tint=false){
   const n=clone(name);if(!n)return false;const b=parts[name].bounds;n.rotation.y=yaw;
   if(fit){const s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());n.scale.set(fit[0]/s.x,fit[1]/s.y,fit[2]/s.z);n.position.set(x-c.x*n.scale.x,y-b.min.y*n.scale.y,z-c.z*n.scale.z);}else n.position.set(x,y,z);
   if(tint)n.traverse(o=>{if(o.isMesh){const m=o.material;if(!matCache.has(m)){const v=m.clone();v.color.multiply(new T.Color(0x687179));matCache.set(m,v);}o.material=matCache.get(m);}});
   parent.add(n);return true;
  }
  function place(name,x,y,z,yaw=0,fit=null,tint=false){return attach(name,root,x,y,z,yaw,fit,tint);}
  function container(o,stack=false){const w=o.hx*2,d=o.hz*2,h=o.height/(stack?2:1);for(let i=0;i<(stack?2:1);i++)place('CONTAINER_ISO',o.x,(o.y||0)+i*h,o.z,0,[w,d,h],i===1);return true;}
  function crates(o){return place('STACKED_CRATES',o.x,o.y||0,o.z,0,[o.hx*2,o.hyd||o.height,o.hz*2]);}
  function dispose(){if(disposed)return;disposed=true;const g=new Set(),m=new Set(),t=new Set();source.traverse(o=>{if(o.geometry)g.add(o.geometry);const mat=o.material;if(mat){m.add(mat);for(const v of Object.values(mat))if(v?.isTexture)t.add(v);}});for(const n of assets)n.removeFromParent();g.forEach(x=>x.dispose());m.forEach(x=>x.dispose());t.forEach(x=>x.dispose());matCache.forEach(x=>x.dispose());}
  return {report,attach,place,container,crates,dispose};
 }catch(e){if(source){source.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose?.();});}console.warn('N06 équipements Blender / repli',e.message);return null;}
}
