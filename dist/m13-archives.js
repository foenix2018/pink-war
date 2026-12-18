import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';

export const ARCHIVES_ASSET=new URL('./assets/m13/archives.pwm.gz',import.meta.url);
const revisedArchiveAsset=compact=>new URL('./assets/m13/refit273/'+(compact?'compact':'standard')+'.pwm.gz',import.meta.url);
const TYPES=['wall','lamp'],MATERIALS=['dark','steel','lens'];
export function archiveFixturePlan(room,y){
 if(room?.id!=='archives')return {wall:[],lamp:[]};
 return {
  // Clear of the arch (5.61 m from centre); panels mount onto the two original side walls.
  wall:[-1,1].map(s=>({x:room.x+room.w/2+.35,y,z:room.z+s*8.46,yaw:Math.PI/2})),
  // X aligns with existing joists; no mount or wire descends into the playable volume.
  lamp:[-11,1,13].flatMap(d=>[-4,3].map(dz=>({x:room.x+d,y:y+room.h-1.36,z:room.z+dz,yaw:0})))
 };
}

export function createM13Archives(T,parent,room,y,mats,{fetchImpl=globalThis.fetch,light,compact=false,refit=false,brushed}={}){
 const group=new T.Group();group.name='M13 / parements et luminaires des Archives PINK';parent.add(group);
 const sites=archiveFixturePlan(room,y);
 if(!sites.wall.length)return {ready:Promise.resolve(false),update(){},stats:()=>({mode:'absent'}),dispose:()=>group.removeFromParent()};
 const dark=mats.dark.clone(),steel=mats.steel.clone();
 dark.color.setHex(0x697885);dark.roughness=.91;steel.color.setHex(0x8597a2);steel.roughness=.77;steel.emissive.setHex(0x697a89);steel.emissiveIntensity=.08;
 const wallSteel=steel.clone(),wallDark=dark.clone();
 wallSteel.color.setHex(0xa6b1b8);wallSteel.roughness=.70;wallSteel.metalness=.45;
 wallSteel.emissive.setHex(0x9ca9b9);wallSteel.emissiveIntensity=.075;
 wallDark.color.setHex(0x424e5b);wallDark.roughness=.80;
 if(brushed){wallSteel.map=brushed;wallSteel.emissiveMap=brushed;wallDark.map=brushed;for(const m of [wallSteel,wallDark]){m.roughnessMap=null;m.normalMap=mats.concrete?.normalMap??null;m.normalScale?.set(.11,.11);}}
 const lampLens=new T.MeshStandardMaterial({color:0xc9dbe3,emissive:0xcbe9ef,emissiveIntensity:1.04});
 const status=new T.MeshStandardMaterial({color:0xc69765,emissive:0xffae5f,emissiveIntensity:.75});
 const local=sites.lamp.map(s=>{const l=light?.(s.x,s.y-.31,s.z,0xc1def5,102,12.5);if(l)l.archives274=true;return l;});
 const exterior=[];
 const pose=new T.Object3D();
 const make=(g,m,at,offset=0)=>{
  const o=new T.InstancedMesh(g,m,at.length);
  for(const [i,s] of at.entries()){pose.position.set(s.x,s.y+offset,s.z);pose.rotation.y=s.yaw;pose.updateMatrix();o.setMatrixAt(i,pose.matrix);}
  o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();o.receiveShadow=true;o.userData.noWorldShadow=true;group.add(o);return o;
 };
 const fallback=[
  make(new T.BoxGeometry(.61,.26,3.20),dark,sites.lamp),
  make(new T.BoxGeometry(.32,.048,2.65),lampLens,sites.lamp,-.141)
 ];
 let mode='loading',bayRefit=false,triangles=0,bytes=0,state='restreint',disposed=false;
 function remove(o){o.removeFromParent();o.geometry.dispose();o.dispose?.();}
 const ready=(async()=>{
  try{
   async function load(url){
    const r=await fetchImpl(url,{signal:globalThis.AbortSignal?.timeout?.(6000)});
    if(!r.ok)throw Error('Modèle des archives indisponible');
    const packed=new Uint8Array(await r.arrayBuffer());
    if(packed.length>18000)throw Error('Modèle des archives hors budget');
    const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
    const keys=new Set(model.primitives.map(q=>q.material));
    if(model.triangles<=0||model.triangles>1600||model.primitives.length!==7||!keys.has('wall-wash')||!TYPES.every(a=>MATERIALS.every(b=>keys.has(a+'-'+b)))){
     for(const q of model.primitives)q.geometry.dispose();throw Error('Modèle des archives hors budget');
    }
    return {model,packed};
   }
   let data;
   if(refit){try{data=await load(revisedArchiveAsset(compact));bayRefit=true;}catch{}}
   if(!disposed&&!data)data=await load(ARCHIVES_ASSET);
   if(disposed){data?.model.primitives.forEach(q=>q.geometry.dispose());return false;}
   const {model:p,packed}=data;
   for(const {geometry,material} of p.primitives){
    const [kind,part]=material.split('-'),o=make(geometry,part==='dark'?(kind==='wall'&&bayRefit?wallDark:dark):part==='steel'?(kind==='wall'&&bayRefit?wallSteel:steel):part==='lens'&&kind==='wall'?status:lampLens,sites[kind]);
    o.name='Archives PINK / '+material;triangles+=(geometry.index?.count??geometry.attributes.position.count)/3*sites[kind].length;
   }
   for(const s of sites.wall)exterior.push(light?.(s.x+(bayRefit?1.19:.96),s.y+(bayRefit?4.85:5.25),s.z,bayRefit?0xcde3f3:0xffddb5,bayRefit?47:26,bayRefit?9.5:6.6));
   for(const o of fallback)remove(o);
   mode='blender';bytes=packed.byteLength;return true;
  }catch{if(!disposed)mode='native';return false;}
 })();
 function update(done=[]){
  const next=done.includes('archive-exit')?'libre':done.includes('archives')?'consultation':'restreint';
  if(next===state)return;state=next;
  const c=next==='libre'?0x7ddeb9:next==='consultation'?0x85cde8:0xffae5f;
  status.color.setHex(c);status.emissive.setHex(c);
 }
 return {ready,update,stats:()=>({mode,state,bayRefit,triangles,bytes,panels:sites.wall.length,luminaires:sites.lamp.length,batches:group.children.length}),
  dispose(){if(disposed)return;disposed=true;for(const l of [...local,...exterior])if(l)l.intensity=0;for(const o of [...group.children])remove(o);
   for(const m of [dark,steel,wallDark,wallSteel,lampLens,status])m.dispose();group.removeFromParent();}};
}
