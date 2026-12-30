import {N15_CLINICAL_LAB,setN15ClinicalLayoutEnabled,setN15CompartmentEnabled} from './m15-clinical-spec.js';
import {gunzipSync} from './vendor/fflate.module.js';
const asset=file=>new URL('./assets/m15-memoire/'+file+'.glb.gz?v=102b',import.meta.url);
const PACK=['reactor-v102','archive-bay-v102b','blue-bay-v102b','lab-walls-v102','lab-stations-v102'];
export function mountN15Clinical(T,{root,reactor,nucleus,fallbackNucleus,pods,steelSurface,darkSurface,surfaceReady,compact=false}){
 const group=new T.Group();group.name='BIO-LAB / Atelier clinique V102';root.add(group);setN15ClinicalLayoutEnabled(false);setN15CompartmentEnabled(false);
 let disposed=false,loaded=0,labReady=false,bayReady=false,models=[];const ownedG=new Set(),ownedM=new Set(),local=[],materialPool=new Map(),aliases=new WeakMap();
 const controller=new AbortController();
 function configure(o){if(!o.isMesh)return;o.userData.m15OwnedGeometry=true;o.userData.noCeilingCollision=false;o.castShadow=!compact;o.receiveShadow=true;ownedG.add(o.geometry);
  const sourceMaterials=Array.isArray(o.material)?o.material:[o.material];
  const shared=sourceMaterials.map(m=>{
   if(aliases.has(m))return aliases.get(m);
   const name=m.name,found=materialPool.get(name);
   if(found){aliases.set(m,found);m.dispose();return found;}
   materialPool.set(name,m);aliases.set(m,m);ownedM.add(m);
   if(/V102_(?:steel|dark)/.test(m.name)&&darkSurface?.map){
    // Coherent laboratory sheet metal: real painted R2 scan, never diamond
    // floor tread on a medical enclosure. Copper keeps its original material.
    m.map=darkSurface.map;m.normalMap=darkSurface.normalMap||null;m.roughnessMap=darkSurface.roughnessMap||null;
    m.normalScale?.set(compact?.18:.28,compact?.18:.28);m.roughness=1;m.needsUpdate=true;
   }
   if(m.name==='V102_glass'){m.transparent=true;m.opacity=.19;m.depthWrite=false;m.side=T.DoubleSide;m.forceSinglePass=true;}
   return m;
  });
  o.material=Array.isArray(o.material)?shared:shared[0];
 }
 function subgroup(scene,prefix){const p=new T.Group();p.name=prefix;const list=[];scene.traverse(o=>{if(o.isMesh&&o.name.startsWith(prefix+'__'))list.push(o);});
  for(const o of list){const mesh=o.clone();mesh.matrixAutoUpdate=false;mesh.matrix.copy(o.matrixWorld);mesh.position.setFromMatrixPosition(mesh.matrix);p.add(mesh);}if(!p.children.length)throw Error('Missing Blender group '+prefix);return p;
 }
 function place(scene,prefix,target,x,y,z,yaw=0,radius=30){const p=subgroup(scene,prefix);p.position.set(x,y,z);p.rotation.y=yaw;target.add(p);local.push({p,radius});return p;}
 async function load(name,Loader){const resp=await fetch(asset(name),{signal:controller.signal});if(!resp.ok)throw Error(name+' '+resp.status);const bytes=gunzipSync(new Uint8Array(await resp.arrayBuffer()));const result=await new Loader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),new URL('./assets/m15-memoire/',import.meta.url).href);const scene=result.scene;scene.updateMatrixWorld(true);if(disposed){scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();});throw Error('Disposed');}await surfaceReady;if(disposed){scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();});throw Error('Disposed');}scene.traverse(configure);models.push(scene);return scene;}
 // Five small gzip packs, bounded retrieval. If any clinical laboratory pack
 // fails, revert to original laboratory completely: no invisible collision.
 const ready=(async()=>{
  try{
   const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
   const [r,a,b]=await Promise.all([load(PACK[0],GLTFLoader),load(PACK[1],GLTFLoader),load(PACK[2],GLTFLoader)]);
   if(disposed)return;const cage=subgroup(r,'ReactorCage'),core=subgroup(r,'ReactorCore');reactor.add(cage);nucleus.add(core);fallbackNucleus.visible=false;loaded+=3;
   for(const p of pods){const archive=p.id==='child-0'||p.id==='child-1',num=Number(p.id.slice(-1))+1;subgroup(archive?a:b,archive?'ArchiveBay':'BlueBay');subgroup(archive?a:b,(archive?'ArchiveID':'BlueID')+num);}
   for(const p of pods){const archive=p.id==='child-0'||p.id==='child-1',num=Number(p.id.slice(-1))+1;const g=place(archive?a:b,archive?'ArchiveBay':'BlueBay',group,p.x,p.y,p.z,0,45);g.add(subgroup(archive?a:b,(archive?'ArchiveID':'BlueID')+num));}
   bayReady=true;setN15CompartmentEnabled(true);
   const [w,s]=await Promise.all([load(PACK[3],GLTFLoader),load(PACK[4],GLTFLoader)]);
   if(disposed)return;
   for(const p of N15_CLINICAL_LAB){subgroup(w,'Lab'+p.id);subgroup(s,'Station'+p.id);}
   for(const p of N15_CLINICAL_LAB){
    const W=p.wall,S=p.station;place(w,'Lab'+p.id,group,W.x,W.y,W.z,W.yaw,23);place(s,'Station'+p.id,group,S.x,S.y,S.z,S.yaw,23);
   }
   labReady=true;setN15ClinicalLayoutEnabled(true);loaded+=2;
  }catch(e){if(!disposed){console.warn('N15 / clinique V102 — décor d’origine si absent',e.message);setN15ClinicalLayoutEnabled(false);}}
 })();
 return {ready,update(player){if(!compact||!player)return;for(const {p,radius} of local){const d=Math.hypot(p.position.x-player.x,p.position.z-player.z);p.visible=d<=radius;}},stats:()=>({ready:labReady,assets:loaded,newColliders:(labReady?8:0)+(bayReady?2:0),bays:bayReady,materials:ownedM.size,geometries:ownedG.size}),dispose(){if(disposed)return;disposed=true;controller.abort();setN15ClinicalLayoutEnabled(false);setN15CompartmentEnabled(false);group.removeFromParent();for(const o of reactor.children.slice())if(o.name==='ReactorCage')o.removeFromParent();for(const o of nucleus.children.slice())if(o.name==='ReactorCore')o.removeFromParent();fallbackNucleus.visible=true;for(const g of ownedG)g.dispose();for(const m of ownedM)m.dispose();materialPool.clear();models=[];}};
}
