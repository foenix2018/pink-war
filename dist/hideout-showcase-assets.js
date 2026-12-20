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
  const lifting=new Map(),movingGeometries=[];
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
  const liftCompanions=offsets=>{for(const [id,orb] of lifting)orb.position.y=offsets[id]??0;};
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
  const snapshot={...definitions.catalogue,source:definitions.source,batches:parsed.primitives.length,triangles:parsed.triangles,downloadBytes:compressed.byteLength,static:true};
  return{root,snapshot,setBenchWeaponVisible,liftCompanions,applyDisplayDistance,dispose(){root.removeFromParent();for(const p of parsed.primitives)p.geometry.dispose();for(const g of movingGeometries)g.dispose();for(const m of Object.values(materials))m.dispose();for(const t of Object.values(textures))t.dispose();}};
 }
 const root=new T.Group();root.name='Présentoirs officiels · cinq tenues fabriquées';const common=await load('showcase');root.add(common.root);const outfits=new Map(),requests=new Map();let disposed=false;
 async function setArmorLevel(hero,stage){if(!displayOutfits)return;stage=Math.min(5,suitStage(stage)); // prebuilt display outfits exist for stages 1–5
 const token=(requests.get(hero)||0)+1;requests.set(hero,token);if(outfits.get(hero)?.stage===stage)return;const p=await load('outfit-'+hero+'-'+stage);if(disposed||requests.get(hero)!==token){p.dispose();return;}outfits.get(hero)?.pack.dispose();if(layout?.apartmentV3)attachRoomTransform(T,root,p.root,'tenues');else root.add(p.root);outfits.set(hero,{stage,pack:p});}
 if(displayOutfits)await Promise.all(['ghju','lylu'].map(hero=>setArmorLevel(hero,readNanoProfile(hero).equippedSuit)));
 return{root,setArmorLevel,applyDisplayDistance:common.applyDisplayDistance,liftCompanions:common.liftCompanions,setBenchWeaponVisible:common.setBenchWeaponVisible,snapshot(){const entries=[...outfits.values()];return{...common.snapshot,outfits:entries.flatMap(e=>e.pack.snapshot.outfits),triangles:common.snapshot.triangles+entries.reduce((n,e)=>n+e.pack.snapshot.triangles,0),batches:common.snapshot.batches+entries.reduce((n,e)=>n+e.pack.snapshot.batches,0),downloadBytes:common.snapshot.downloadBytes+entries.reduce((n,e)=>n+e.pack.snapshot.downloadBytes,0),stages:5};},dispose(){disposed=true;common.dispose();for(const e of outfits.values())e.pack.dispose();root.removeFromParent();}};
}
