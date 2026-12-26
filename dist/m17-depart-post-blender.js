// Only Chapter 17. Original Gold screen/beam/ring/handwritten card and their update
// closures are retained untouched; the real Blender hardware swaps atomically.
const near=(a,b)=>Math.abs(a-b)<1e-5;
const boxAt=(o,p,d)=>o.isMesh&&o.geometry?.type==='BoxGeometry'&&p.every((v,i)=>near(v,o.position.getComponent(i)))&&d.every((v,i)=>near(v,[o.geometry.parameters.width,o.geometry.parameters.height,o.geometry.parameters.depth][i]));
function selectOriginals(post,badges){
 const specs=[[[0,.78,0],[1.24,.05,.72]],[[-.58,.375,0],[.05,.75,.66]],[[.58,.375,0],[.05,.75,.66]],[[0,.48,-.30],[1.1,.46,.04]],[[0,.12,0],[1.1,.05,.60]],[[-.30,.85,.12],[.52,.09,.30]],[[.30,.98,-.20],[.06,.34,.06]],[[.30,1.28,-.245],[.6,.4,.02]]];
 for(let i=0;i<12;i++)specs.push([[-.46+(i%6)*.075,.899,.06+Math.floor(i/6)*.08],[.05,.012,.05]]);
 const desk=specs.map(([p,d])=>post.children.find(o=>boxAt(o,p,d)));
 desk.push(post.children.find(o=>o.isMesh&&o.geometry?.type==='CylinderGeometry'&&near(o.position.x,-.28)&&near(o.position.y,.81)&&near(o.position.z,-.06)&&near(o.geometry.parameters.radiusTop,.19)));
 const badgesOld=badges.children.filter(o=>o.isMesh),discs=badgesOld.filter(o=>o.geometry?.type==='CylinderGeometry');
 const card=post.getObjectByName('CartonOnRend');if(!card||desk.some(o=>!o)||new Set(desk).size!==21||badgesOld.length!==10||discs.length!==9)throw Error('Departure source geometry mismatch');
 return{desk,badgesOld};
}
export function attachM17DepartPost(T,group,{compact}={}){
 const report={ready:false,active:false,variant:compact?'compact':'full',triangles:0,farTriangles:0,lodDistance:22,originalsRetained:true,originalMeshCount:0};
 if(group.userData.departPostReady)return group.userData.departPostReady;
 group.userData.departPostBlender=report;
 let staged=[],source=null;
 const ready=(async()=>{
  try{
   const post=group.getObjectByName('GuichetDesDeparts'),badges=group.getObjectByName('BadgesRendus');
   if(!post||!badges)throw Error('Original Gold departure post missing');const old=selectOriginals(post,badges);
   const base=new URL('./assets/m17/obj/',import.meta.url),res=await fetch(new URL('n17-depart-post.json',base));if(!res.ok)throw Error('Departure post manifest');
   const manifest=await res.json(),{GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
   const assets=await fetch(new URL('n17-depart-post'+(compact?'-compact':'')+'.glb.gz?v=2',base));if(!assets.ok)throw Error('Departure post GLB unavailable');
   let bytes=await assets.arrayBuffer();if(String.fromCharCode(...new Uint8Array(bytes,0,4))!=='glTF'){
    if(typeof DecompressionStream!=='undefined')bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    else{const {gunzipSync}=await import('./vendor/fflate.module.js');const raw=gunzipSync(new Uint8Array(bytes));bytes=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength);}
   }
   source=(await new GLTFLoader().parseAsync(bytes,base.href)).scene;source.updateMatrixWorld(true);
   for(const [name,target]of [[manifest.desk,post],[manifest.badges,badges]]){
    const node=source.getObjectByName(name),parts=[];node?.traverse(o=>{if(o.isMesh)parts.push(o);});if(parts.length!==1)throw Error('Missing departure post part '+name);
    const original=parts[0],g=original.geometry.clone().applyMatrix4(original.matrixWorld),m=new T.Mesh(g,original.material);m.name='M17 Blender / '+name;m.userData.blenderDepartPost=true;m.receiveShadow=true;m.castShadow=!compact;
    const farSource=source.getObjectByName(name+'_FAR');if(!farSource?.isMesh)throw Error('Missing Blender far LOD '+name);
    const fg=farSource.geometry.clone().applyMatrix4(farSource.matrixWorld),fm=new T.Mesh(fg,farSource.material);fm.name='M17 Blender distant / '+name;fm.userData.blenderDepartPost=true;fm.receiveShadow=true;fm.castShadow=false;fm.visible=false;
    const lod=new T.LOD();lod.name='M17 Blender LOD / '+name;lod.addLevel(m,0);lod.addLevel(fm,22,.08);staged.push([lod,target]);report.triangles+=(g.index?.count||g.attributes.position.count)/3;report.farTriangles+=(fg.index?.count||fg.attributes.position.count)/3;
   }
   for(const [m,target]of staged)target.add(m);
   for(const o of [...old.desk,...old.badgesOld]){o.removeFromParent();o.geometry.dispose();}
   report.originalMeshCount=old.desk.length+old.badgesOld.length;report.originalsRetained=false;report.active=true;return report;
  }catch(e){for(const [m]of staged){m.removeFromParent();m.traverse(o=>o.geometry?.dispose());}report.error=String(e);console.warn('N17 guichet original conservé',e.message);return report;}
  finally{if(source)source.traverse(o=>{if(o.isMesh)o.geometry.dispose();});report.ready=true;}
 })();group.userData.departPostReady=ready;return ready;
}
