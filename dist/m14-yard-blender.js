export function m14YardSites(L){return [...L.EQUIPMENT,...L.PROPS.filter(p=>p.material==='gate')].map(p=>({...p,type:p.material,yaw:0}));}
export function attachM14YardBlender(T,root,L,{compact,fallback}){
 const group=new T.Group();group.name='M14 / équipements de la Tour modélisés Blender';group.visible=false;root.add(group);
 const sites=m14YardSites(L),report={ready:false,active:false,variant:compact?'compact':'full',placements:0,trianglesPlaced:0,uniqueTriangles:0,drawCalls:0,sourceFallback:0};
 fallback.traverse(o=>{if(o.isMesh){report.sourceFallback+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3*(o.count||1);}});
 let disposed=false,source=null,geometry=new Set(),material=null;
 function clear(){group.traverse(o=>{if(o.isMesh&&o.geometry)geometry.add(o.geometry)});geometry.forEach(g=>g.dispose());geometry.clear();if(material){for(const v of Object.values(material))if(v?.isTexture)v.dispose();material.dispose();material=null;}group.clear();}
 const ready=(async()=>{
  try{
   const base=new URL('./assets/m14/obj/',import.meta.url),res=await fetch(new URL('n14-tower-yard.json',base));if(!res.ok)throw Error('Missing Blender tower manifest');
   const {models}=await res.json(); if(Object.keys(models).length!==sites.length)throw Error('N14 site count mismatch');
   for(const p of sites){const m=models[p.id];if(!m||m.type!==p.type||['w','d','h','yaw'].some(k=>Math.abs(p[k]-m[k])>1e-6))throw Error('N14 site mismatch '+p.id);}
   const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
   const res2=await fetch(new URL('n14-tower-yard'+(compact?'-compact':'')+'.glb.gz',base));if(!res2.ok)throw Error('Missing Blender tower kit');
   let bytes=await res2.arrayBuffer();if(String.fromCharCode(...new Uint8Array(bytes,0,4))!=='glTF'){
    if(typeof DecompressionStream!=='undefined')bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    else{const {gunzipSync}=await import('./vendor/fflate.module.js');const raw=gunzipSync(new Uint8Array(bytes));bytes=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength);}
   }
   source=(await new GLTFLoader().parseAsync(bytes,base.href)).scene;source.updateMatrixWorld(true);
   if(disposed)throw Error('Disposed before ready');
   const rows=new Map();
   for(const p of sites){const name=models[p.id].name;if(!rows.has(name))rows.set(name,[]);rows.get(name).push(p);}
   for(const [name,ps]of rows){const n=source.getObjectByName(name),parts=[];n?.traverse(o=>{if(o.isMesh)parts.push(o);});
    if(parts.length!==1)throw Error('Missing atlas mesh '+name);const o=parts[0];if(material&&material!==o.material)throw Error('Non-atlased N14 mesh');
    material=o.material;const g=o.geometry.clone().applyMatrix4(o.matrixWorld);geometry.add(g);
    const mesh=new T.InstancedMesh(g,material,ps.length),pose=new T.Object3D();
    for(const [i,p]of ps.entries()){pose.position.set(p.x,p.y,p.z);pose.rotation.y=p.yaw;pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);}
    mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;mesh.castShadow=!compact;mesh.name='M14 Blender équipement '+name;mesh.userData.blenderTowerEquipment=true;group.add(mesh);
    const triangles=(g.index?.count||g.attributes.position.count)/3;report.trianglesPlaced+=triangles*ps.length;report.uniqueTriangles+=triangles;report.placements+=ps.length;
   }
   if(report.placements!==sites.length)throw Error('Failed full N14 equipment placement');
   report.anchors=sites.map(p=>({id:p.id,name:models[p.id].name,x:p.x,y:p.y,z:p.z,type:p.type}));report.drawCalls=rows.size;report.ready=true;report.active=true;group.visible=true;
   // Old original meshes stay available only for load failures. They share the original geometry palette.
   fallback.visible=false;fallback.removeFromParent();return report;
  }catch(e){group.visible=false;group.removeFromParent();clear();report.ready=true;report.active=false;report.error=String(e);console.warn('N14 original equipment fallback',String(e));return report;}
  finally{if(source){source.traverse(o=>{if(o.isMesh)o.geometry.dispose();});source=null}}
 })();
 return {ready,stats:()=>({...report}),dispose(){disposed=true;clear();group.removeFromParent();fallback.removeFromParent();}};
}
