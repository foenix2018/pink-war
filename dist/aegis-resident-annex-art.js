import {readBlenderAsset} from './goeland.js';
import {DORM_ANNEX_LIGHTS} from './aegis-resident-annex-layout.js?v=1';
// The measured module is an actual Blender glTF export, not primitive fallback.
// Retain zone-level frustum visibility and avoid drawing the bedrooms from upstairs.
export async function loadResidentAnnex(T,{low=false}={}){
 const {root,byteLength}=await readBlenderAsset(new URL('./assets/aegis-blender/resident-annex.glb.gz?v=annexe-1',import.meta.url));
 root.name='Dortoir collectif · annexe Blender';root.userData.planqueVivant=true;root.userData.toujoursVu=true;
 const groups=new Map(),resources=new Set(),meshes=[];let total=0,cutaway=false,near=true;
 root.traverse(o=>{
  if(!o.isMesh)return;
  o.userData.noWorldShadow=true;o.castShadow=false;o.receiveShadow=!low;
  const name=o.name.split('__')[0];
  const bucket=groups.get(name)||[];bucket.push(o);groups.set(name,bucket);
  total+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
  meshes.push(o);resources.add(o.geometry);
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   resources.add(m);for(const v of Object.values(m))if(v?.isTexture)resources.add(v);
  }
 });
 if(!groups.has('Annexe_Baie_Ouest')||!groups.has('Annexe_Baie_Est')||!groups.has('Annexe_Facade'))throw Error('Modèle du dortoir incomplet');
 const roof=name=>name.startsWith('Annexe_Plafonds_');
 const lampMeshes=name=>groups.get(name)?.filter(o=>o.name.endsWith('__light'))||[];
 const flareZone={group:root,refugeLamps:DORM_ANNEX_LIGHTS.map(l=>({...l,rgb:[l.color>>16&255,l.color>>8&255,l.color&255],power:.42,kind:'ceiling',meshes:lampMeshes(l.group)}))};
 const eye=new T.Vector3();
 function applyCamera(camera){
  if(!camera?.isCamera)return;
  camera.getWorldPosition(eye);
  const x=eye.x,y=eye.y,z=eye.z;
  near=cutaway||y>-7&&y<1.6&&x>-18&&x<43&&z>-24&&z<34;
  // Conservative spatial rejection only: the shared bay doorway provides
  // a direct sightline across both rooms, so never hide one side by x alone.
  // Three's own mesh bounds cull geometry outside the view frustum.
  root.visible=near;
  if(!near)return;
  for(const [name,bucket] of groups)for(const o of bucket)o.visible=!(cutaway&&roof(name));
 }
 return{root,flareZone,applyCamera,setCutaway(value){cutaway=!!value;root.visible=near||cutaway;for(const [name,bucket]of groups)if(roof(name))for(const o of bucket)o.visible=!cutaway;},stats:()=>({loaded:true,bunks:12,berths:24,triangles:total,draws:meshes.length,groups:groups.size,byteLength,visible:root.visible,visibleDraws:root.visible?meshes.filter(o=>o.visible).length:0}),dispose(){root.removeFromParent();for(const r of resources)r.dispose?.();}};
}
