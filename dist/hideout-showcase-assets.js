import {createCompanionModel} from './companion-model.js';
import {createGabCommunication} from './companion-communication.js';
import {createCompanionFlightAudio} from './companion-flight-audio.js';
import {workshopBenchPoint} from './aegis-workshop-placement.js';
import {apartmentPoint,attachRoomTransform} from './aegis-apartment-v3.js?v=carrelage-1';
import {liftableCompanionMeshes} from './aegis-dock-display.js';
import {parsePWM} from './blender-models.js';
import {readNanoProfile} from './nano-forge.js';
import {suitStage} from './armor-progression.js';

// Offline captures of the true animated rigs. No extra live rigs in the hideout.
async function boundedShowcaseImages(loader,items,max){
 if(!max)return loader.parseImagesAsync(items);
 const images={};
 for(const item of items||[]){
  const result=await loader.parseImagesAsync([item]);Object.assign(images,result);
  const source=result[item.uuid],im=source?.data,w=im?.naturalWidth||im?.width,h=im?.naturalHeight||im?.height;
  if(!w||!h||Math.max(w,h)<=max)continue;
  const canvas=document.createElement('canvas'),scale=max/Math.max(w,h);
  canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
  const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)continue;
  ctx.drawImage(im,0,0,canvas.width,canvas.height);source.data=canvas;source.needsUpdate=true;im.close?.();
 }
 return images;
}
export async function loadHideoutShowcase(T,{low=false,displayOutfits=true,layout=null,maxTextureEdge=0}={}){
 async function load(stem){
  const [meshResponse,materialResponse]=await Promise.all([stem+'.pwm.gz',stem+'-materials.json'].map(name=>fetch(new URL('./assets/hideout/'+name,import.meta.url))));
  if(!meshResponse.ok||!materialResponse.ok)throw Error('Présentoir indisponible : '+stem);
  const compressed=await meshResponse.arrayBuffer();let bytes;
  if(String.fromCharCode(...new Uint8Array(compressed,0,4))==='PWM1')bytes=compressed;
  else if(typeof DecompressionStream!=='undefined')bytes=await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  else{const{gunzipSync}=await import('./vendor/fflate.module.js');const raw=gunzipSync(new Uint8Array(compressed));bytes=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength);}
  const definitions=await materialResponse.json(),loader=new T.ObjectLoader(),images=await boundedShowcaseImages(loader,definitions.images,maxTextureEdge),textures=loader.parseTextures(definitions.textures,images);
  for(const texture of Object.values(textures))texture.anisotropy=low?2:4;
  const materials=loader.parseMaterials(definitions.materials,textures),parsed=parsePWM(T,bytes),root=new T.Group();
  // The catalogue is an immutable baked native-weapon mesh; move only the
  // VORTEX AR7 to the corrected tabletop. Never scale the weapon itself.
  if(stem==='showcase'&&layout?.proportionsRevision){
   const item=definitions.catalogue.weapons.find(w=>w.index===8),slot=layout.showcase.weapons.find(w=>w.index===8),dy=slot.y-item.bounds.min[1];
   const {min,max}=item.bounds,eps=.004;
   for(const p of parsed.primitives){const a=p.geometry.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i);if(x>=min[0]-eps&&x<=max[0]+eps&&y>=min[1]-eps&&y<=max[1]+eps&&z>=min[2]-eps&&z<=max[2]+eps)a.setY(i,y+dy);}a.needsUpdate=true;p.geometry.computeBoundingBox();p.geometry.computeBoundingSphere();}
   min[1]+=dy;max[1]+=dy;
  }
  if(stem==='showcase'&&layout?.apartmentV3){
   // Companions remain on their authored pivots. Weapon objects use the
   // same per-object offset as their corrected mounting slot, never a scale.
   const weapons=definitions.catalogue.weapons.map(w=>{
    const center=w.bounds.min.map((n,k)=>(n+w.bounds.max[k])/2);
    const next=apartmentPoint(center[0]>4?'atelier':'armurerie',{x:center[0],z:center[2]});
    return {w,dx:next.x-center[0],dz:next.z-center[2],workshop:w.index===8};
   });
   for(const p of parsed.primitives){
    const a=p.geometry.attributes.position;
    for(let i=0;i<a.count;i++){
     const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
     if(Math.abs(x)<4.0)continue;
     const found=weapons.find(({w})=>[x,y,z].every((v,k)=>v>=w.bounds.min[k]-.007&&v<=w.bounds.max[k]+.007));
     if(found?.workshop){
      const q=workshopBenchPoint({x,z});a.setX(i,q.x);a.setZ(i,q.z);
     }else if(found){a.setX(i,x+found.dx);a.setZ(i,z+found.dz);}
    }
    a.needsUpdate=true;p.geometry.computeBoundingSphere();
   }
   for(const {w,dx,dz,workshop} of weapons){
    const {min,max}=w.bounds;
    if(workshop){
     const a=workshopBenchPoint({x:min[0],z:min[2]}),b=workshopBenchPoint({x:max[0],z:max[2]});
     min[0]=Math.min(a.x,b.x);max[0]=Math.max(a.x,b.x);
     min[2]=Math.min(a.z,b.z);max[2]=Math.max(a.z,b.z);
    }else for(const edge of [min,max]){edge[0]+=dx;edge[2]+=dz;}
   }
  }
  const lifting=new Map(),live=new Map(),movingGeometries=[];let lastLiveTime=null;
  function put(g,m,parent){
   const mesh=new T.Mesh(g,m);mesh.castShadow=!m.transparent&&!m.isMeshBasicMaterial;mesh.receiveShadow=true;parent.add(mesh);
  }
  for(const p of parsed.primitives){
   const m=materials[p.material];if(!m)throw Error('Finition de présentoir manquante');
   if(stem==='showcase')for(const moving of liftableCompanionMeshes(T,p.geometry,definitions.catalogue.companions)){
    if(!lifting.has(moving.id)){
     const orb=new T.Group();orb.name='AEGIS / sphère flottante '+moving.id;root.add(orb);lifting.set(moving.id,orb);
    }
    movingGeometries.push(moving.geometry);put(moving.geometry,m,lifting.get(moving.id));
   }
   if(p.geometry.index.count)put(p.geometry,m,root);
  }
  // The old baked display is used only as a safe fallback. The two verified
  // native models now animate at their authored charging station positions.
  if(stem==='showcase')for(const slot of definitions.catalogue.companions){
   const fallback=lifting.get(slot.id);if(!fallback)continue;
   const body=new T.Group();body.name='AEGIS / compagnon V4 '+slot.id;
   const center=slot.bounds.min.map((v,k)=>(v+slot.bounds.max[k])/2);
   try{
    const model=createCompanionModel(T,body,slot.hero==='ghju');model.update(.05,{charging:false,flight:false});
    body.updateMatrixWorld(true);const local=new T.Box3();body.traverseVisible(o=>{if(o.isMesh)local.union(new T.Box3().setFromObject(o))});const restY=.405-(Number.isFinite(local.min.y)?local.min.y:-.13);
    body.position.set(center[0],center[1],center[2]);root.add(body);fallback.visible=false;
    const communication=createGabCommunication(T,body,{defensive:slot.hero==='ghju'}),flightAudio=createCompanionFlightAudio();
    live.set(slot.id,{body,model,communication,flightAudio,center,restY,y:center[1],charging:false,lastSeen:true});
    const st=model.stats();Object.assign(slot,{revision:st.revision,pose:'native animated',triangles:st.triangles});
   }catch(error){body.removeFromParent();console.warn('Planque / sphère statique conservée',slot.id,error);}
  }
  const distantPieces=stem==='showcase'?root.children.filter(o=>o.isMesh):[];
  // A far cutaway does not need the fully detailed catalogue inside the rooms.
  // Leave companion pivots alone and restore every display before approaching.
  const sphere=new T.Sphere();
  function applyDisplayDistance(camera,maxDistance){
   for(const mesh of distantPieces){
    if(!camera){mesh.visible=true;continue;}
    const g=mesh.geometry;if(!g.boundingSphere)g.computeBoundingSphere();
    mesh.updateWorldMatrix(true,false);sphere.copy(g.boundingSphere).applyMatrix4(mesh.matrixWorld);
    mesh.visible=sphere.center.distanceToSquared(camera.position)<(maxDistance+sphere.radius)**2;
   }
  }
  const liftCompanions=(offsets,{time=0,player=null,charging=null,rest=false,active=true,camera=null,audioContext=null,sound=false,output=null,dispatch={},carriedSphere=null}={})=>{
   const first=lastLiveTime==null,dt=first?.016:Math.max(0,Math.min(.10,time-lastLiveTime));lastLiveTime=time;
   for(const [id,orb] of lifting)if(!live.has(id)){const r=dispatch[id];orb.position.y=offsets[id]??0;orb.visible=id!==carriedSphere&&(!r||r.phase==='standby');}
   for(const [id,v] of live){
    if(id===carriedSphere){v.body.visible=false;v.flightAudio.mute();v.communication.reset();continue;}
    const r=dispatch[id],away=r&&r.phase!=='standby';
    v.body.position.x=away?r.x:v.center[0];v.body.position.z=away?r.z:v.center[2];v.body.rotation.y=away?r.yaw:0;
    const near=!!player&&Math.abs(player.elevation||0)<1.0&&Math.hypot(player.x-v.body.position.x,player.z-v.body.position.z)<10;
    const targetCharge=!away&&(rest||charging==='charge-'+id);
    const targetY=away?r.y:targetCharge?v.restY:v.center[1]+.025*Math.sin(time*1.35+(id==='gaby'?0:2.4));
    if(first&&targetCharge)v.y=targetY;
    if(dt>0)v.y+=(targetY-v.y)*(1-Math.exp(-dt*2.7));
    if(Math.abs(v.y-targetY)<.006)v.y=targetY;
    v.body.position.y=v.y;v.charging=targetCharge;
    const grounded=targetCharge&&Math.abs(v.y-v.restY)<.025;
    const awake=active&&near&&!targetCharge;
    if(!awake)v.communication.reset();
    else v.communication.update(dt,{camera});
    if(first&&targetCharge)for(let i=0;i<16;i++)v.model.update(.05,{charging:true,flight:false,active:true});
    v.model.update(dt,{charging:targetCharge,flight:active&&near&&!grounded&&!targetCharge,active:(near||!player)&&(active||targetCharge),speaking:v.communication.snapshot().speaking});
    v.flightAudio.update({active:active&&near&&!targetCharge,listener:player,source:v.body.position,yaw:player?.yaw||0,audioContext,sound,output});
    v.body.visible=near||!player;
   }
  };
  const saySphere=(id,mood,options)=>{const a=live.get(id);return !!(a&&a.body.visible&&!a.charging&&a.communication.say(mood,options));};
  const stopSpheres=()=>{for(const v of live.values())v.communication.reset();};
  const sphereStatus=()=>({ready:live.size===2,spheres:[...live].map(([id,v])=>({id,charging:v.charging,visible:v.body.visible,x:v.body.position.x,z:v.body.position.z,y:v.y,...v.model.stats(),communication:v.communication.snapshot()}))});

  const benchBounds=stem==='showcase'?definitions.catalogue.weapons.find(w=>w.index===8&&w.bench)?.bounds:null;
  let benchIndices;
  function setBenchWeaponVisible(visible){
   if(!benchBounds)return;
   if(!benchIndices){
    if(visible)return;
    benchIndices=[];
    const {min,max}=benchBounds,eps=.004;
    for(const {geometry} of parsed.primitives){
     const p=geometry.attributes.position,index=geometry.index;
     const inside=i=>p.getX(i)>=min[0]-eps&&p.getX(i)<=max[0]+eps&&p.getY(i)>=min[1]-eps&&p.getY(i)<=max[1]+eps&&p.getZ(i)>=min[2]-eps&&p.getZ(i)<=max[2]+eps;
     const keep=new index.array.constructor(index.count);
     let count=0;
     for(let i=0;i<index.count;i+=3){
      const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
      if(inside(a)&&inside(b)&&inside(c))continue;
      keep[count++]=a;keep[count++]=b;keep[count++]=c;
     }
     if(count!==index.count)benchIndices.push({geometry,index,masked:new T.BufferAttribute(keep.slice(0,count),1)});
    }
   }
   for(const record of benchIndices)record.geometry.setIndex(visible?record.index:record.masked);
  }
  const snapshot={...definitions.catalogue,source:definitions.source,batches:parsed.primitives.length,triangles:parsed.triangles,downloadBytes:compressed.byteLength,static:true,animatedCompanions:live.size};
  return{root,snapshot,setBenchWeaponVisible,liftCompanions,applyDisplayDistance,saySphere,stopSpheres,sphereStatus,dispose(){root.removeFromParent();for(const v of live.values()){v.flightAudio.dispose();v.communication.dispose();v.model.dispose();}for(const p of parsed.primitives)p.geometry.dispose();for(const g of movingGeometries)g.dispose();for(const m of Object.values(materials))m.dispose();for(const t of Object.values(textures))t.dispose();}};
 }
 const root=new T.Group();root.name='Présentoirs officiels · cinq tenues fabriquées';const common=await load('showcase');root.add(common.root);const outfits=new Map(),requests=new Map();let disposed=false;
 async function setArmorLevel(hero,stage){if(!displayOutfits)return;stage=Math.min(5,suitStage(stage)); // prebuilt display outfits exist for stages 1–5
 const token=(requests.get(hero)||0)+1;requests.set(hero,token);if(outfits.get(hero)?.stage===stage)return;const p=await load('outfit-'+hero+'-'+stage);if(disposed||requests.get(hero)!==token){p.dispose();return;}outfits.get(hero)?.pack.dispose();if(layout?.apartmentV3)attachRoomTransform(T,root,p.root,'tenues');else root.add(p.root);outfits.set(hero,{stage,pack:p});}
 if(displayOutfits)await Promise.all(['ghju','lylu'].map(hero=>setArmorLevel(hero,readNanoProfile(hero).equippedSuit)));
 return{root,setArmorLevel,applyDisplayDistance:common.applyDisplayDistance,liftCompanions:common.liftCompanions,saySphere:common.saySphere,stopSpheres:common.stopSpheres,sphereStatus:common.sphereStatus,setBenchWeaponVisible:common.setBenchWeaponVisible,snapshot(){const entries=[...outfits.values()];return{...common.snapshot,outfits:entries.flatMap(e=>e.pack.snapshot.outfits),triangles:common.snapshot.triangles+entries.reduce((n,e)=>n+e.pack.snapshot.triangles,0),batches:common.snapshot.batches+entries.reduce((n,e)=>n+e.pack.snapshot.batches,0),downloadBytes:common.snapshot.downloadBytes+entries.reduce((n,e)=>n+e.pack.snapshot.downloadBytes,0),stages:5};},dispose(){disposed=true;common.dispose();for(const e of outfits.values())e.pack.dispose();root.removeFromParent();}};
}
