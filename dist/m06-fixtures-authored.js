// N06 only. Real Blender door hardware and fixture bodies; original hinges, statuses,
// motion, light source colours, optics registration and collision logic remain owned by the game.
const names=['GATE_FRAME','GATE_PANEL','GATE_BOTTOM','SLIDE_FRAME','SLIDE_FRAME_QUAI','SLIDE_LEFT','SLIDE_RIGHT','SLIDE_HANDLE','SLIDE_BOLTS_L','SLIDE_BOLTS_R','MOTOR','HIGHBAY_LENS','HIGHBAY_BODY','SODIUM_LENSES','SODIUM_BODY','NEON_SUPPORT','NEON_OPEN_TUBE','NEON_HALF_CAP','NEON_SOCKET','NEON_COLLAR','LAMP_POLE'];
export async function prepareM06Fixtures(T,root,{low}){
 let source=null;
 try{
  const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
  const tag=low?'compact':'full';
  source=(await new GLTFLoader().loadAsync(new URL('./assets/m06/obj/n06-fixtures-'+tag+'.glb',import.meta.url).href)).scene;
  source.updateMatrixWorld(true);const parts={},report={ready:true,variant:tag,counts:{},doors:[],lightBatches:[],neonBatches:[],trianglesUnique:0};let disposed=false;
  for(const name of names){const n=source.getObjectByName(name);if(!n)throw Error('Missing fixture '+name);const meshes=[];n.traverse(o=>{if(o.isMesh){meshes.push(o);o.castShadow=false;o.receiveShadow=true;o.userData.noWorldShadow=true;report.trianglesUnique+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});if(!meshes.length)throw Error('Empty fixture '+name);parts[name]={n,meshes};}
  const installed=[],oldGeometries=new Set();
  function count(n,v=1){report.counts[n]=(report.counts[n]||0)+v;}
  function attach(name,parent){const p=parts[name];if(!p||disposed)return null;const n=p.n.clone(true);n.name=name+' / Blender N06';parent.add(n);installed.push(n);count(name);return n;}
  function removeDirect(host,keepStatus=false){for(const o of [...host.children])if(o.isMesh&&!(keepStatus&&o.material?.isMeshBasicMaterial)){host.remove(o);oldGeometries.add(o.geometry);}}
  function door(model,d){const r=model?.root,leaves=model?.leaves;if(!r||!leaves)return false;const rolling=d.id==='portail',motor=r.children.find(x=>x.name==='Motorisation / poulie');if(!motor)return false;
   // Validate every articulated object before replacing physical meshes.
   if(rolling&&(leaves.length!==10||leaves.some(x=>!x.root||Math.abs(x.ph-.6)>.0001)))return false;
   if(!rolling&&(leaves.length!==2||leaves.some(x=>!x.root||!x.handle||!x.bolts)))return false;
   const status=r.children.filter(o=>o.isMesh&&o.material?.isMeshBasicMaterial);if(!status.length)return false;
   removeDirect(r,true);attach(rolling?'GATE_FRAME':d.id==='quai'?'SLIDE_FRAME_QUAI':'SLIDE_FRAME',r);
   removeDirect(motor);attach('MOTOR',motor);
   for(const [i,l] of leaves.entries()){
    removeDirect(l.root);
    if(rolling)attach(i===0?'GATE_BOTTOM':'GATE_PANEL',l.root);
    else{attach(l.dir<0?'SLIDE_LEFT':'SLIDE_RIGHT',l.root);removeDirect(l.handle);attach('SLIDE_HANDLE',l.handle);removeDirect(l.bolts);attach(l.dir<0?'SLIDE_BOLTS_L':'SLIDE_BOLTS_R',l.bolts);}
   }
   report.doors.push({id:d.id,leaves:leaves.length,liveStatus:status.length,originalMotion:true});return true;
  }
  function geometry(name){const p=parts[name];if(!p||p.meshes.length!==1)return null;const mesh=p.meshes[0];const g=mesh.geometry.clone();mesh.updateWorldMatrix(true,false);g.applyMatrix4(mesh.matrixWorld);return g;}
  const geoCache=new Map();
  function shared(name){if(!geoCache.has(name)){const g=geometry(name);if(!g)throw Error('Expected single Blender fixture '+name);geoCache.set(name,g);}return geoCache.get(name);}
  function light(batch,kind){const mesh=batch?.mesh;if(!mesh?.isInstancedMesh)return false;const lens=kind==='sodium'?'SODIUM_LENSES':'HIGHBAY_LENS',body=kind==='sodium'?'SODIUM_BODY':'HIGHBAY_BODY';
   const g=shared(lens),p=parts[body];if(!g||!p)return false;oldGeometries.add(mesh.geometry);
   // Do not dispatch the source's dispose event: lens flares and power state are registered there.
   for(const child of [...mesh.children])if(child.isInstancedMesh&&child.name?.startsWith('Luminaire / ')){child.visible=false;oldGeometries.add(child.geometry);}
   mesh.geometry=g;mesh.computeBoundingSphere();for(const src of p.meshes){const geo=src.geometry.clone();src.updateWorldMatrix(true,false);geo.applyMatrix4(src.matrixWorld);const n=new T.InstancedMesh(geo,src.material,mesh.count);n.instanceMatrix=mesh.instanceMatrix;n.computeBoundingSphere();n.name='Luminaire / '+kind+' / carter Blender';n.castShadow=false;n.receiveShadow=true;n.userData.noWorldShadow=true;mesh.add(n);installed.push(n);geoCache.set(body+'/'+src.id,geo);}
   count(lens,mesh.count);count(body,mesh.count);report.lightBatches.push({kind,count:mesh.count,liveColor:true,optics:true});return true;
  }
  function neons(){const items=[];root.traverse(o=>{if(o.isInstancedMesh&&o.name?.startsWith('Néon / ')&&!o.name.includes('halo'))items.push(o);});
   for(const o of items){const role=o.name.slice(7).trim(),type=o.geometry.type;let name=null;
    if(role==='supports')name='NEON_SUPPORT';else if(role==='colliers')name='NEON_COLLAR';else if(role==='douilles'||role==='tubes lointains')name='NEON_SOCKET';else if(role==='verre'||role==='tubes')name=type==='SphereGeometry'?'NEON_HALF_CAP':'NEON_OPEN_TUBE';
    if(!name)continue;const g=shared(name);oldGeometries.add(o.geometry);o.geometry=g;o.computeBoundingSphere();count(name,o.count);report.neonBatches.push({role,type,count:o.count,haloPreserved:true});}
  }
  function pole(x,y,z){const g=attach('LAMP_POLE',root);if(!g)return false;g.position.set(x,0,z);g.scale.y=y;return true;}
  function finish(){// Old generated geometry is no longer visible. Release memory once no visible mesh references it.
   const live=new Set();root.traverse(o=>{if(o.geometry&&o.visible)live.add(o.geometry);});for(const g of oldGeometries)if(!live.has(g))g.dispose();
  }
  function dispose(){if(disposed)return;disposed=true;for(const o of installed)o.removeFromParent();for(const g of geoCache.values())g.dispose();const g=new Set(),m=new Set(),t=new Set();source.traverse(o=>{if(o.geometry)g.add(o.geometry);if(o.material){m.add(o.material);for(const v of Object.values(o.material))if(v?.isTexture)t.add(v);}});g.forEach(x=>x.dispose());m.forEach(x=>x.dispose());t.forEach(x=>x.dispose());}
  return {report,door,light,neons,pole,finish,dispose};
 }catch(e){if(source)source.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();});console.warn('N06 fixtures Blender / repli',e.message);return null;}
}
