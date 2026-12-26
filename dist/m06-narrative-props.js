// PINK WARS N06. Static art from Blender; no altered quest positions or conditions.
// NOX geometry derived from the exact game asset/variant, with original blink and collect state.
const names=['NOX_DEBRIS','MAINT_POST','ARCHIVE_BASE','DOC_TERMINAL_BODY','JERSEY','RAIL_SIGNAL','BUFFER_STOP'];
const docs={'doc-bon':0,'doc-wagon':1,'doc-plaque':2,'doc-cadence':3,'doc-consigne':4,'doc-requisition':5,'doc-quai':6};
export async function prepareM06NarrativeProps(T,root,{low,areaAt}){
 let source=null;
 try{
  const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
  const file=low?'n06-narrative-props-compact.glb':'n06-narrative-props.glb';
  source=(await new GLTFLoader().loadAsync(new URL('./assets/m06/obj/'+file,import.meta.url).href)).scene;
  if(!root.parent)throw Error('World removed');
  source.updateMatrixWorld(true);
  const display=await new T.TextureLoader().loadAsync(new URL("./assets/m06/obj/n06-doc-display.jpg",import.meta.url).href).catch(()=>null);if(display)display.colorSpace=T.SRGBColorSpace;
  const parts={},counts={},report={ready:true,variant:low?'compact':'normal',counts,trianglesUnique:0,primitivesUnique:0};
  for(const name of names){
   const node=source.getObjectByName(name);if(!node)throw Error('Missing '+name);
   const bounds=new T.Box3().setFromObject(node);if(bounds.isEmpty())throw Error('Empty '+name);
   node.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.userData.noWorldShadow=true;report.trianglesUnique+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;report.primitivesUnique++;}});
   parts[name]={node,bounds};
  }
  if(!parts.NOX_DEBRIS.node.getObjectByName('NOX_DIODE'))throw Error('Missing original state diode');
  const placed=[];let nox=null;
  function clone(name){
   const p=parts[name];if(!p)return null;
   const node=p.node.clone(true);node.name=name;counts[name]=(counts[name]||0)+1;
   if(name==='NOX_DEBRIS')nox=node;
   return node;
  }
  function place(name,x,y,z,yaw=0,footprint=null){
   const p=parts[name];if(!p)return false;const node=clone(name);
   if(footprint){
    const s=p.bounds.getSize(new T.Vector3()),c=p.bounds.getCenter(new T.Vector3());node.scale.set(footprint[0]/s.x,footprint[1]/s.y,footprint[2]/s.z);
    const center=new T.Vector3(c.x,p.bounds.min.y,c.z).multiply(node.scale);node.position.set(x-center.x,y-center.y,z-center.z);
   }else node.position.set(x,y,z);
   node.rotation.y=yaw;root.add(node);placed.push(node);return true;
  }
  function upgradeMaintenance(group){
   const post=group?.getObjectByName('PosteDeMaintenance');if(!post)return false;
   // These exact live objects remain owned by makePost() and its update closure.
   const old=[...post.children],screen=old.find(o=>Array.isArray(o.material)&&o.material.length===6&&o.material[4]?.map),ring=old.find(o=>o.geometry?.type==='TorusGeometry'),beam=old.find(o=>o.geometry?.type==='ConeGeometry'),emitter=old.find(o=>o.geometry?.type==='CylinderGeometry');
   if(!screen||!ring||!beam||!emitter)return false;
   const model=clone('MAINT_POST');if(!model)return false;const keep=new Set([screen,ring,beam,emitter]);for(const o of old)if(!keep.has(o))o.visible=false;
   post.add(model);report.maintenanceLiveObjects=4;return true;
  }
  function upgradeDocument(station,id){
   const root=station?.root,i=docs[id];if(!root||i==null||!station.lamp)return false;
   const old=[...root.children],screen=old.find(o=>o.name==='Écran intégré / data'&&o.material?.map),label=old.find(o=>o!==screen&&o.material?.map);
   if(!screen||!label)return false;
   const model=clone('DOC_TERMINAL_BODY');if(!model)return false;model.name='DOC_TERMINAL_BODY / '+id;
   const keep=new Set([screen,label,station.lamp]);for(const o of old)if(!keep.has(o))o.visible=false;
   root.add(model);
   if(display&&screen.geometry?.attributes.uv){const uv=screen.geometry.attributes.uv,dx=(i%2)*.5,dy=1-(Math.floor(i/2)+1)*.25;for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*.5+dx,uv.getY(k)*.25+dy);uv.needsUpdate=true;screen.material.map=display;screen.material.needsUpdate=true;}
   (report.documentStations??=[]).push({id,screenKept:true,labelKept:true,statusKept:true,originalTextPreview:!!display});
   return true;
  }
  function update(eye,player){
   if(!low||!nox||!eye)return;const a=areaAt(eye.x,eye.z),b=player?areaAt(player.x,player.z):a;
   nox.visible=!a||!b||a==='quai'||a==='coeur'||b==='quai'||b==='coeur';
  }
  return {clone,upgradeDocument,placeJersey:o=>place('JERSEY',o.x,o.y??0,o.z,0,[o.hx*2-.006,o.height-.003,o.hz*2-.006]),railSignal:x=>place('RAIL_SIGNAL',x,0,94,Math.PI),bufferStop:()=>place('BUFFER_STOP',36.5,0,94.5),upgradeMaintenance,update,report};
 }catch(e){if(source){const g=new Set(),m=new Set(),t=new Set();source.traverse(o=>{if(o.geometry)g.add(o.geometry);for(const mat of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){m.add(mat);for(const v of Object.values(mat))if(v?.isTexture)t.add(v);}});g.forEach(x=>x.dispose());m.forEach(x=>x.dispose());t.forEach(x=>x.dispose());}console.warn('M06 narration Blender / repli',e.message);return null;}
}
