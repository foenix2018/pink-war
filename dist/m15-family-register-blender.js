import {fetchN16Asset as fetchCampaignAsset} from './n16-startup-budget.js';
// Only Chapter 15. Original Gold screen/beam/ring/silhouettes and their update
// closures are retained untouched; the real Blender hardware swaps atomically.
const near=(a,b)=>Math.abs(a-b)<1e-5;
const boxAt=(o,p,d)=>o.isMesh&&o.geometry?.type==='BoxGeometry'&&p.every((v,i)=>near(v,o.position.getComponent(i)))&&d.every((v,i)=>near(v,[o.geometry.parameters.width,o.geometry.parameters.height,o.geometry.parameters.depth][i]));
function selectOriginals(post,frame){
 const specs=[[[0,.78,0],[1.24,.05,.72]],[[-.58,.375,0],[.05,.75,.66]],[[.58,.375,0],[.05,.75,.66]],[[0,.48,-.30],[1.1,.46,.04]],[[0,.12,0],[1.1,.05,.60]],[[-.30,.85,.12],[.52,.09,.30]],[[.30,.98,-.20],[.06,.34,.06]],[[.30,1.28,-.245],[.6,.4,.02]]];
 for(let i=0;i<12;i++)specs.push([[-.46+(i%6)*.075,.899,.06+Math.floor(i/6)*.08],[.05,.012,.05]]);
 const desk=specs.map(([p,d])=>post.children.find(o=>boxAt(o,p,d)));
 desk.push(post.children.find(o=>o.isMesh&&o.geometry?.type==='CylinderGeometry'&&near(o.position.x,-.28)&&near(o.position.y,.81)&&near(o.position.z,-.06)&&near(o.geometry.parameters.radiusTop,.19)));
 const framed=[[[0,.085,0],[.22,.16,.012]],[[0,.01,-.03],[.06,.02,.05]]].map(([p,d])=>frame.children.find(o=>boxAt(o,p,d)));
 if(desk.some(x=>!x)||framed.some(x=>!x)||new Set(desk).size!==21||new Set(framed).size!==2)throw Error('Gold register source layout mismatch');
 return {desk,framed};
}
export function attachM15FamilyRegister(T,group,{compact,fetchTimeout=16000}={}){
 const report={ready:false,active:false,variant:compact?'compact':'full',triangles:0,originalsRetained:true,originalMeshCount:0};
 if(group.userData.familyRegisterReady)return group.userData.familyRegisterReady;
 group.userData.familyRegisterBlender=report;
 let staged=[],source=null;
 const ready=(async()=>{
  try{
   const post=group.getObjectByName('PosteDuRegistreFamilial'),frame=group.getObjectByName('CadrePhotoFamille');
   if(!post||!frame)throw Error('Original Gold register missing');const old=selectOriginals(post,frame);
   const base=new URL('./assets/m15/obj/',import.meta.url);
   // Fetch the independent manifest, authored GLB and loader concurrently.
   // Keep the original register until the two exact hardware parts validate.
   const controller=new AbortController();let manifest,bytes,GLTFLoader;
   try{[manifest,bytes,{GLTFLoader}]=await Promise.all([
    fetchCampaignAsset(new URL('n15-family-register.json',base),{signal:controller.signal,timeout:fetchTimeout,read:r=>r.json()}),
    fetchCampaignAsset(new URL('n15-family-register'+(compact?'-compact':'')+'.glb.gz',base),{signal:controller.signal,timeout:fetchTimeout}),
    import('./vendor/s19-gltf-loader.js')
   ]);}catch(error){controller.abort();throw error;}
if(String.fromCharCode(...new Uint8Array(bytes,0,4))!=='glTF'){
    if(typeof DecompressionStream!=='undefined')bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    else{const {gunzipSync}=await import('./vendor/fflate.module.js');const raw=gunzipSync(new Uint8Array(bytes));bytes=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength);}
   }
   source=(await new GLTFLoader().parseAsync(bytes,base.href)).scene;source.updateMatrixWorld(true);
   for(const [name,target]of [[manifest.desk,post],[manifest.frame,frame]]){
    const node=source.getObjectByName(name),parts=[];node?.traverse(o=>{if(o.isMesh)parts.push(o);});if(parts.length!==1)throw Error('Missing family register part '+name);
    const original=parts[0],g=original.geometry.clone().applyMatrix4(original.matrixWorld),m=new T.Mesh(g,original.material);m.name='M15 Blender / '+name;m.userData.blenderFamilyRegister=true;m.receiveShadow=true;m.castShadow=!compact;staged.push([m,target]);report.triangles+=(g.index?.count||g.attributes.position.count)/3;
   }
   for(const [m,target]of staged)target.add(m);
   for(const o of [...old.desk,...old.framed]){o.removeFromParent();o.geometry.dispose();}
   report.originalMeshCount=old.desk.length+old.framed.length;report.originalsRetained=false;report.active=true;return report;
  }catch(e){for(const [m]of staged){m.removeFromParent();m.geometry.dispose();}report.error=String(e);console.warn('N15 registre familial original conservé',e.message);return report;}
  finally{if(source)source.traverse(o=>{if(o.isMesh)o.geometry.dispose();});report.ready=true;}
 })();group.userData.familyRegisterReady=ready;return ready;
}
