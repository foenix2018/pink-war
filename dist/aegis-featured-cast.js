import {createPostActivity} from './aegis-post-activity.js';
import {fetchPinkBinary} from './pink-binary-payload.js';

export const AEGIS_FEATURED_CAST=Object.freeze({
 'briefing-officer':Object.freeze({name:'Mara Voss',asset:'mara-voss',bytes:1143752,tempo:.77,offset:.29,role:'briefing'}),
 'logistics-operator':Object.freeze({name:'Technicien AEGIS',asset:'technicien-aegis',bytes:1028236,tempo:.91,offset:1.6,role:'stock'}),
});
export function featuredCastInRange(p,player,low=false){
 return !!player&&Math.abs((player.elevation??0)-p.y)<2.2&&Math.hypot(p.x-player.x,p.z-player.z)<(low?11:17);
}
async function loadActor(spec){
 const path=new URL('./assets/aegis-cast/'+spec.asset+'.glb.gz',import.meta.url);
 const [{GLTFLoader},bytes]=await Promise.all([
  import('./vendor/s19-gltf-loader.js'),
  fetchPinkBinary(path,{expectedBytes:spec.bytes,valid:b=>b[0]===103&&b[1]===108&&b[2]===84&&b[3]===70})
 ]);
 return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),new URL('.',path).href);
}
function releaseActor(scene){
 const geometries=new Set(),materials=new Set(),textures=new Set(),skeletons=new Set(),images=new Set();
 scene.traverse(o=>{
  if(o.geometry)geometries.add(o.geometry);
  if(o.skeleton)skeletons.add(o.skeleton);
  for(const mat of (Array.isArray(o.material)?o.material:o.material?[o.material]:[])){
   materials.add(mat);
   for(const value of Object.values(mat))if(value?.isTexture){textures.add(value);if(value.image?.close)images.add(value.image);}
  }
 });
 for(const s of skeletons)s.dispose();
 for(const entry of [...geometries,...materials,...textures])entry.dispose();
 for(const image of images)image.close();
}
export function createAegisFeaturedCast(T,root,{staff,low=false,reduced=false,load=loadActor}){
 const slots=staff.filter(p=>Object.hasOwn(AEGIS_FEATURED_CAST,p.id)).map(p=>({p,spec:AEGIS_FEATURED_CAST[p.id],state:'idle',visible:false,failures:0,retryAt:0,backup:false}));
 let disposed=false,time=0;
 const byId=new Map(slots.map(slot=>[slot.p.id,slot]));
 // `relayes` : postes tenus par un habitant en tenue AEGIS ; leur ancien modèle n'est plus chargé ni montré.
 const update=(t,player,relayes=null)=>{
  if(disposed)return;
  time=t;
  for(const slot of slots){
   if(relayes?.has(slot.p.id)){slot.backup=slot.visible=false;if(slot.pivot)slot.pivot.visible=false;continue;}
   const {p,spec}=slot,near=featuredCastInRange(p,player,low);
   if(near&&(slot.state==='idle'||(slot.state==='fallback'&&slot.failures<2&&t>=slot.retryAt))){
    slot.state='loading';
    Promise.resolve().then(()=>load(spec)).then(({scene,animations})=>{
     if(disposed){releaseActor(scene);return;}
     const clip=animations.find(a=>a.name==='Idle');
     if(!clip||!scene.getObjectByName('Hips')||!scene.getObjectByName('Head')){
      releaseActor(scene);throw Error('Missing featured cast rig or idle clip');
     }
     const pivot=new T.Group();pivot.name='AEGIS / '+spec.name;pivot.userData.shadowActor={scale:.79};
     pivot.position.set(p.x,p.y,p.z);pivot.rotation.y=p.yaw+Math.PI;pivot.visible=false;
     const bounds=new T.Box3().setFromObject(scene);scene.position.y-=bounds.min.y;
     pivot.add(scene);root.add(pivot);
     const mixer=new T.AnimationMixer(scene);mixer.clipAction(clip).play();
     mixer.setTime(spec.offset);
     const activity=createPostActivity(T,pivot,scene,spec.role);
     Object.assign(slot,{state:'ready',pivot,scene,mixer,activity});
    }).catch(error=>{if(!disposed){slot.state='fallback';slot.retryAt=time+2.5;slot.failures++;console.warn('AEGIS / '+spec.name+' indisponible',error);}});
   }
   slot.backup=near&&!slot.pivot&&slot.failures>0;
   if(!slot.pivot)continue;
   slot.visible=slot.pivot.visible=near;
   if(near){
    slot.activity?.prepare();
    slot.mixer.setTime(reduced?spec.offset:t*spec.tempo+spec.offset);
    slot.activityPhase=slot.activity?.update(t+spec.offset,player,reduced);
   }
  }
 };
 return{
  update,
  visible:id=>byId.get(id)?.visible===true,
  useBackup:id=>byId.get(id)?.backup===true,
  stats:()=>Object.fromEntries(slots.map(({spec,state,visible,activityPhase})=>[spec.asset,{state,visible,activity:visible?activityPhase:null}])),
  dispose(){
   disposed=true;
   for(const slot of slots)if(slot.pivot){
    slot.activity?.dispose();slot.mixer.stopAllAction();slot.mixer.uncacheRoot(slot.scene);slot.pivot.removeFromParent();releaseActor(slot.scene);
   }
  },
 };
}
