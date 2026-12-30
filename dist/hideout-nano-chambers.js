// Pink Wars · two native 3D nano-forges in the hideout suit room.
// No external viewer, iframe, downloaded GLB or surrogate armour: the meshes
// are the same Shadow Unit soldiers installed by level2-player.js.
import {ARMOR_STAGES} from './armor-progression.js';
export const NANO_ARMOR_TIERS=Object.freeze(ARMOR_STAGES.map(s=>Object.freeze({tier:s.level,gameLevel:s.level,name:s.name,material:s.level===7?'Ivoire ou noir brillant · visière ambrée':s.level===6?'Carbone ultime segmenté + Kevlar + céramique':s.level===5?'Carbonatium + Kevlar + céramique':s.name,planLevel:s.chapter,cost:s.cost})));

const clamp01=x=>Math.min(1,Math.max(0,x));
const smooth=x=>{x=clamp01(x);return x*x*(3-2*x);};
const hash=n=>{let x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x);};

export function outfitReturnStation(layout,hero){
 const cylinder=layout.showcase.outfits.find(location=>location.hero===hero);
 const room=layout.stations.find(station=>station.id==='outfits')?.room;
 if(!cylinder||!room)return null;
 // The cylinder door opens towards +Z. Approach from the aisle in front.
 return{id:'return-outfit',name:'Cylindre de '+hero.toUpperCase(),action:'Reposer la tenue',x:cylinder.x,z:cylinder.z+(layout.apartmentV3?1.70:1.85),y:0,room,radius:1.15};
}

export function createHideoutNanoChambers(T,{scene,locations,low=false,singleRig=false,loadHeroTexture,onStatus=()=>{},installSoldier=null}){
 const root=new T.Group();root.name='Planque / nano-forges GHJU et LYLU';scene.add(root);if(!singleRig)scene.traverse(o=>{if(o.isLight){o.layers.enable(28);o.layers.enable(29);}});
 const previewLights=new T.Group();previewLights.name='Éclairage de sélection des tenues';if(!singleRig)scene.add(previewLights);
 const fill=new T.HemisphereLight(0xe1ecff,0x334458,1.8),key=new T.DirectionalLight(0xffffff,3),rim=new T.DirectionalLight(0x9acbff,1.5);key.position.set(-3,5,5);rim.position.set(3,3,-4);for(const light of[fill,key,rim]){light.layers.set(28);light.layers.enable(29);previewLights.add(light);}
 const cells=new Map(),temp=new T.Object3D();
 let worn=null;
 const particleShape=new T.IcosahedronGeometry(1,0);
 const mat=(hex,metalness=.45,roughness=.3)=>new T.MeshStandardMaterial({color:hex,metalness,roughness});
 const black=mat(0x101a27,.76,.29),metal=mat(0x5a7085,.82,.25);
 const glass=new T.MeshPhysicalMaterial({color:0xb7e3f7,roughness:.09,metalness:0,transparent:true,opacity:low?.095:.13,depthWrite:false,side:T.DoubleSide,clearcoat:.9});
 const tankGlass=new T.MeshPhysicalMaterial({color:0x91bcca,roughness:.1,metalness:0,transparent:true,opacity:.28,depthWrite:false,side:T.DoubleSide});
 const ringGeo=new T.TorusGeometry(.91,.027,7,64);ringGeo.rotateX(Math.PI/2);
 const tubeShape=new T.CylinderGeometry(.91,.91,2.61,56,1,true,.78,Math.PI*2-1.56);
 const doorShape=new T.CylinderGeometry(.916,.916,2.55,24,1,true,-.78,1.56);

 function mesh(geo,material,parent,x=0,y=0,z=0){const m=new T.Mesh(geo,material);m.position.set(x,y,z);parent.add(m);return m;}
 function makeCell(place){
  const id=place.hero,colorHex=id==='ghju'?0xff43a5:0x59beff;
  const emissive=new T.MeshBasicMaterial({color:colorHex,toneMapped:false});
  const sparks=new T.MeshBasicMaterial({color:colorHex,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
  const base=new T.Group();base.name='Centrifugeuse / '+id.toUpperCase();base.position.set(place.x,0,place.z);root.add(base);
  mesh(new T.CylinderGeometry(1.015,1.04,.20,48),black,base,0,.125);
  mesh(new T.CylinderGeometry(.96,.98,.055,48),metal,base,0,.23);
  mesh(new T.CylinderGeometry(.89,.89,.017,48),black,base,0,.273);
  const floorRing=mesh(ringGeo,emissive,base,0,.287);
  mesh(tubeShape,glass,base,0,1.61);
  mesh(ringGeo,metal,base,0,2.935);
  const topRing=mesh(ringGeo,emissive,base,0,2.96);
  mesh(new T.CylinderGeometry(1.02,1.02,.13,48),black,base,0,3.04);
  mesh(new T.CylinderGeometry(.99,.99,.03,48),metal,base,0,3.117);
  for(const a of [.78,2.32,3.96,5.54]){
   const post=mesh(new T.CylinderGeometry(.021,.021,2.57,8),metal,base,.92*Math.sin(a),1.61,.92*Math.cos(a));
   post.name='Montant structurel '+id;
  }
  // Only the rear 270° of the cylinder is stationary. The curved front 90°
  // belongs to this actual hinged door; on opening it completely vacates the bay.
  const hingeX=-.916*Math.sin(.78),hingeZ=.916*Math.cos(.78);
  const hinge=new T.Group();hinge.position.set(hingeX,1.61,hingeZ);base.add(hinge);
  const pane=mesh(doorShape,glass,hinge,-hingeX,0,-hingeZ);pane.name='Porte avant vitrée / mobile';
  for(const a of [-.78,.78]){
   const edge=mesh(new T.CylinderGeometry(.022,.022,2.54,8),metal,hinge,.916*Math.sin(a)-hingeX,0,.916*Math.cos(a)-hingeZ);
   edge.name='Bord articulé du sas';
  }
  const handle=mesh(new T.BoxGeometry(.045,.30,.07),emissive,hinge,.52-hingeX,-.1,.76-hingeZ);
  handle.name='Poignée du sas';
  const pivot=mesh(new T.CylinderGeometry(.065,.065,2.69,10),metal,base,hingeX,1.61,hingeZ);
  pivot.name='Charnière du sas';

  // Ground reservoir on the right, with a visible curved injection line under
  // the bottom plate. Its flow goes horizontally, then vertically up the axis.
  const tankX=.98,tankZ=.54;
  mesh(new T.CylinderGeometry(.245,.27,.12,20),black,base,tankX,.12,tankZ);
  mesh(new T.CylinderGeometry(.22,.22,.37,20),tankGlass,base,tankX,.36,tankZ);
  mesh(new T.CylinderGeometry(.235,.235,.05,20),metal,base,tankX,.57,tankZ);
  mesh(new T.TorusGeometry(.19,.012,5,28).rotateX(Math.PI/2),emissive,base,tankX,.28,tankZ);
  const line=new T.CatmullRomCurve3([
    new T.Vector3(tankX,.20,tankZ),new T.Vector3(.67,.13,.37),
    new T.Vector3(.26,.12,.14),new T.Vector3(0,.24,0),
    new T.Vector3(0,.49,0)
  ]);
  mesh(new T.TubeGeometry(line,36,.046,8,false),metal,base);
  mesh(new T.TubeGeometry(line,36,.016,6,false),emissive,base);
  mesh(new T.CylinderGeometry(.115,.15,.32,12),metal,base,0,.36,0);
  const count=low?170:370;
  const cloud=new T.InstancedMesh(particleShape,sparks,count);cloud.name='Vortex turbulent de nanoparticules';cloud.instanceMatrix.setUsage(T.DynamicDrawUsage);cloud.frustumCulled=false;cloud.count=0;base.add(cloud);
  const flow=new T.InstancedMesh(particleShape,sparks,low?20:45);flow.name='Nanites injectées par le tuyau';flow.instanceMatrix.setUsage(T.DynamicDrawUsage);flow.frustumCulled=false;flow.count=0;base.add(flow);
  // The original forge uses thousands of extremely fine luminous points in
  // seven competing eddies. Keep that volumetric look instead of a sparse,
  // regular helix of large polygon particles.
  const vortexCount=low?1200:2700,microCount=low?300:620;
  const vortexXYZ=new Float32Array(vortexCount*3),vortexRGB=new Float32Array(vortexCount*3);
  const vortexGeometry=new T.BufferGeometry();
  const vortexAttribute=new T.BufferAttribute(vortexXYZ,3).setUsage(T.DynamicDrawUsage);
  vortexGeometry.setAttribute('position',vortexAttribute);
  vortexGeometry.setAttribute('color',new T.BufferAttribute(vortexRGB,3));
  const hue=new T.Color(colorHex),white=new T.Color(0xf5f8ff);
  for(let i=0;i<vortexCount;i++){
   const bright=i%11===0?white:hue,energy=i%11===0?1.45:i%7===0?1.15:.76;
   vortexRGB[i*3]=bright.r*energy;vortexRGB[i*3+1]=bright.g*energy;vortexRGB[i*3+2]=bright.b*energy;
  }
  const vortexMaterial=new T.PointsMaterial({size:low?.018:.016,sizeAttenuation:true,vertexColors:true,transparent:true,opacity:.15,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
  const vortex=new T.Points(vortexGeometry,vortexMaterial);vortex.name='Vortex volumétrique · sept turbulences';vortex.frustumCulled=false;base.add(vortex);
  const microXYZ=new Float32Array(microCount*3),microGeometry=new T.BufferGeometry();
  const microAttribute=new T.BufferAttribute(microXYZ,3).setUsage(T.DynamicDrawUsage);
  microGeometry.setAttribute('position',microAttribute);
  const microMaterial=new T.PointsMaterial({color:colorHex,size:.021,sizeAttenuation:true,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
  const micro=new T.Points(microGeometry,microMaterial);micro.name='Micro-vortex · condensation de la pièce';micro.frustumCulled=false;micro.visible=false;base.add(micro);
  const orbit=Array.from({length:4},(_,i)=>{
   const m=new T.Mesh(new T.TorusGeometry(.29+i*.037,.006,5,45),new T.MeshBasicMaterial({color:colorHex,transparent:true,opacity:.2,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
   m.name='Halo de condensation '+(i+1);m.visible=false;base.add(m);return m;
  });
  const vortexLight=new T.PointLight(colorHex,0,3.1,2);vortexLight.position.set(0,1.42,0);base.add(vortexLight);
  const state={id,base,hinge,pane,cloud,flow,line,floorRing,topRing,emissive,particleColor:colorHex,
   vortex,vortexAttribute,vortexXYZ,vortexMaterial,vortexCount,micro,microAttribute,microXYZ,microMaterial,microCount,orbit,vortexLight,
   rig:null,records:[],cape:[],finishes:new Map(),tier:5,age:0,phase:'idle',door:0,targetDoor:0,loading:null,
   count,partPositions:[]};
  for(let i=0;i<count;i++)state.partPositions.push({a:hash(i*7+2)*Math.PI*2,b:hash(i*7+3),c:hash(i*7+4),d:hash(i*7+5)});
  cells.set(id,state);return state;
 }
 for(const place of locations.filter(p=>p.hero==='ghju'||p.hero==='lylu'))makeCell(place);

 function isCape(o){return /cape dorsale|tabard frontal/i.test(o.name||'');}
 function alignModelOnDeck(cell){
  // Measure the actual two boot soles after the native character is posed,
  // never the character origin (which is *not* at the bottom of its boots).
  const model=cell.rig.model;
  model.root.position.set(cell.base.position.x,0,cell.base.position.z);
  model.root.updateWorldMatrix(true,true);
  const tread=model.shadowUnit?.airBoots?.soleHeight?.();
  if(Number.isFinite(tread)){
   model.root.position.y=.315-tread;
   model.root.updateWorldMatrix(true,true);
   return;
  }
  const soles=new T.Box3();
  for(const foot of model.feet||[])soles.expandByObject(foot,true);
  model.root.position.y=Number.isFinite(soles.min.y) ? .315-soles.min.y : .35;
  model.root.updateWorldMatrix(true,true);
 }
 function applyMaterialProgression(cell){
  if(cell.rig.model.shadowUnit?.outfits)return;
  // White ceramic-looking plates gradually darken to the exact canonical
  // graphite/riveted Shadow Unit finish at tier five. Fabric, visor, glowing
  // seams and character identity colours remain untouched.
  const whiten=[.89,.69,.42,.17,0][cell.tier-1],chalk=new T.Color(0xe8edf3);
  cell.rig.model.root.traverse(o=>{
   if(!o.isMesh)return;
   for(const m of Array.isArray(o.material)?o.material:[o.material]){
    if(!m?.isMeshStandardMaterial||m.metalness<.45||m.transparent||!m.color||/visor|fabric|cloth|suit|glow/i.test(m.name||''))continue;
    if(!cell.finishes.has(m))cell.finishes.set(m,{color:m.color.clone(),roughness:m.roughness,metalness:m.metalness});
    const original=cell.finishes.get(m);
    m.color.copy(original.color).lerp(chalk,whiten);
    m.roughness=Math.min(1,original.roughness+whiten*.18);
    m.metalness=Math.max(.2,original.metalness-whiten*.36);
   }
  });
 }
 function restoreArmorParts(cell){
  for(const r of [...cell.records,...cell.cape]){
   r.mesh.visible=r.wasVisible;
   if(r.drawCount!==undefined)r.mesh.geometry.setDrawRange(0,r.drawCount);
  }
 }
 function collectArmor(cell){
  cell.records=[];cell.cape=[];
  const all=[];cell.rig.model.root.traverse(o=>{if(o.isMesh&&o.visible)all.push(o);});
  cell.rig.model.root.updateWorldMatrix(true,true);
  for(const [i,o] of all.entries()){
   const isCloth=isCape(o),geo=o.geometry;
   if(!geo.boundingBox)geo.computeBoundingBox();
   const v=geo.boundingBox.getCenter(new T.Vector3());o.localToWorld(v);
   const order=smooth((v.y-.22)/2.62)*.65+hash(i*17+cell.tier*19)*.35;
   const record={mesh:o,wasVisible:true,order,drawCount:isCloth?(geo.index?.count||geo.attributes.position.count):undefined};
   record.focus={x:v.x-cell.base.position.x,y:v.y,z:v.z-cell.base.position.z};
   if(isCloth){geo.setDrawRange(0,0);cell.cape.push(record);}else cell.records.push(record);
   o.visible=false;
  }
  cell.records.sort((a,b)=>a.order-b.order);
 }

 function releaseGloves(c){
  for(const glove of c.gloves||[]){glove.removeFromParent();glove.userData.dispose();}
  c.gloves=null;c.pose=null;
 }
 function dropRig(c){
  releaseGloves(c);c.rig?.dispose();c.rig=null;c.records=[];c.cape=[];c.finishes.clear();c.phase='idle';c.age=0;c.targetDoor=0;
 }
 function inspect(c){
  const rig=c.rig;
  if(c.adapters&&rig.model.actor&&rig.kit){
   const {createGlove,poseUnarmedForInspection}=c.adapters;
   c.gloves=[createGlove(rig.kit.gloves,{mirror:true,sleeve:false,arm:false}),createGlove(rig.kit.gloves,{sleeve:false,arm:false})];
   rig.model.root.add(...c.gloves);c.pose=()=>poseUnarmedForInspection(rig.model,c.gloves);
  }
  rig.model.root.position.set(c.base.position.x,0,c.base.position.z);
  rig.model.root.rotation.y=Math.PI;
  if(!singleRig)rig.model.root.traverse(o=>o.layers.enable(c.id==='ghju'?28:29));
 }
 function takeRig(hero){
  const c=cells.get(hero);if(!singleRig||worn||c?.phase!=='open'||!c.rig)return null;
  const rig=c.rig;restoreArmorParts(c);releaseGloves(c);
  c.rig=null;c.records=[];c.cape=[];c.finishes.clear();
  c.phase='retrieving';c.targetDoor=1;
  rig.model.root.visible=false;scene.add(rig.model.root);
  worn={hero,rig};onStatus();return rig;
 }
 async function arriveWorn(hero,tier){
  const c=cells.get(hero);if(!singleRig||!c||worn||c.phase!=='idle'||!NANO_ARMOR_TIERS[tier-1]||[...cells.values()].some(p=>p.rig||p.loading))return null;
  c.phase='loading';c.tier=tier;onStatus();
  try{
   await ensure(hero);
   c.rig.model.setLevel(NANO_ARMOR_TIERS[tier-1].gameLevel);
   if(tier>=6){
    const suit=c.rig.model.shadowUnit;
    await Promise.all([suit?.astra?.ready,suit?.airBoots?.ready,suit?.ultimate?.ready,suit?.helmet?.faceReady,suit?.helmet?.carbonReady,suit?.gear?.ultimateCloth?.ready]);
   }
   // Register the mission's already-worn suit without spawning a duplicate
   // in the capsule or replaying the forge sequence.
   c.phase='open';c.targetDoor=0;
   const rig=takeRig(hero);c.phase='equipped';c.targetDoor=0;onStatus();
   return rig;
  }catch(error){dropRig(c);onStatus();throw error;}
 }
 function returnRig(hero,rig){
  const c=cells.get(hero);if(!singleRig||!c||worn?.rig!==rig||worn.hero!==hero||c.phase==='retrieving')return false;
  const model=rig.model,body=model.root;
  const position=body.position.clone(),quaternion=body.quaternion.clone(),visible=body.visible;
  c.rig=rig;root.add(body);body.visible=false;
  try{
   inspect(c);c.pose?.();alignModelOnDeck(c);collectArmor(c);
  }catch(error){
   restoreArmorParts(c);releaseGloves(c);c.rig=null;c.records=[];c.cape=[];
   scene.add(body);body.position.copy(position);body.quaternion.copy(quaternion);body.visible=visible;
   console.warn('Planque / retour du modèle',error);return false;
  }
  worn=null;c.phase='storing';c.targetDoor=1;c.age=0;onStatus();return true;
 }

 async function ensure(hero){
  const c=cells.get(hero);if(!c)return null;if(c.loading)return c.loading;if(c.rig)return c;
  if(!c.loading){
   c.loading=(async()=>{
    const installPinkWarsSoldier=installSoldier||(await import('./level2-player.js')).installPinkWarsSoldier;
    const tint=hex=>new T.MeshStandardMaterial({color:hex,metalness:.55,roughness:.4});
    const light=hex=>new T.MeshBasicMaterial({color:hex});
    const rig=await installPinkWarsSoldier(T,root,hero,{
      monster:tint(0x394653),monsterFace:tint(0x09121d),cyan:light(0x6dcfff),
      rose:light(0xff639f),violet:light(0x9d72ff),pale:light(0xd8efff)
    },{loadHeroTexture});
    c.rig=rig;rig.model.shadowUnit?.helmet?.setFace?.(false);rig.model.shadowUnit?.helmet?.setPonytail?.(false);// atelier de fabrication : pas de visage sous la visière (il reste en jeu)
    rig.model.root.position.set(c.base.position.x,0,c.base.position.z);
    rig.model.root.rotation.y=Math.PI;
    // Absolute guarantee: no mannequin silhouette can appear while the
    // asynchronous high-detail cloak/gear textures are still downloading.
    rig.model.root.visible=false;
    // Await the actual Blender cloak and tactical belt: they must
    // not flash into the room partway through the formation animation.
    await Promise.all([rig.model.shadowUnit?.gear?.ready,rig.model.shadowUnit?.suit?.ready,rig.model.shadowUnit?.outfits?.ready,rig.model.shadowUnit?.helmet?.ready]);
    if(rig.model.actor&&rig.kit){const{createGlove}=await import('./hands.js');const{poseUnarmedForInspection}=await import('./hero-posing.js');c.adapters={createGlove,poseUnarmedForInspection};}
    inspect(c);
    rig.model.animate(0,false,0,0,0,0,{ground:()=>0,airborne:false,crouched:false});
    return c;
   })().catch(error=>{
    dropRig(c);
    throw error;
   }).finally(()=>{c.loading=null;});
  }
  return c.loading;
 }

 async function prepare(hero,tier){
  const c=cells.get(hero);if(!c)return false;
  if(singleRig){
   if(worn||[...cells.values()].some(p=>['loading','injecting','retrieving','storing'].includes(p.phase)))return false;
   for(const other of cells.values())if(other!==c&&other.rig)dropRig(other);
  }
  tier=Math.max(1,Math.min(NANO_ARMOR_TIERS.length,Math.floor(Number(tier)||1)));const request=(c.request||0)+1;c.request=request;
  c.tier=tier;c.age=0;c.phase='loading';c.targetDoor=0;
  onStatus();
  try{
   await ensure(hero);
   if(request!==c.request)return false;
   // Restore the old parts before applying the new stage's visibility.
   restoreArmorParts(c);
   c.rig.model.setLevel(NANO_ARMOR_TIERS[tier-1].gameLevel);
   // Tenue 6 : the carbon plates are downloaded on demand; the formation needs them in place before collecting the parts.
   // Its helmet also downloads the hero's face and half mask for the translucent visor.
   if(tier>=6){await Promise.all([c.rig.model.shadowUnit?.astra?.ready,c.rig.model.shadowUnit?.airBoots?.ready,c.rig.model.shadowUnit?.ultimate?.ready,c.rig.model.shadowUnit?.helmet?.faceReady,c.rig.model.shadowUnit?.helmet?.carbonReady,c.rig.model.shadowUnit?.gear?.ultimateCloth?.ready]);if(request!==c.request)return false;}
   // No animation clock in the chamber: LYLU's visor takes its closed, worn pose at once.
   c.rig.model.shadowUnit?.helmet?.settle?.();
   c.pose?.();
   alignModelOnDeck(c);applyMaterialProgression(c);collectArmor(c);
   c.rig.model.root.visible=false;c.phase='idle';
   return true;
  }catch(error){
   if(request===c.request){c.phase='error';onStatus();}
   console.warn('Planque / armure nano',hero,error);
   return false;
  }
 }

 async function inject(hero,tier,{commit}={}){
  if(!await prepare(hero,tier))return false;
  const c=cells.get(hero);
  if(commit&&!commit()){
   showStoredArmor(c);c.phase='preview';onStatus();return false;
  }
  c.phase='injecting';c.age=0;c.targetDoor=0;
  c.rig.model.root.visible=true;onStatus();return true;
 }
 async function preview(hero,tier){
  if(!await prepare(hero,tier))return false;
  const c=cells.get(hero);showStoredArmor(c);c.phase='preview';c.age=0;onStatus();return true;
 }
 function showStoredArmor(c){
  restoreArmorParts(c);c.rig.model.root.visible=true;
 }
 // Physical return of an owned suit, using the articulated door when the player drops it off.
 async function store(hero,tier,{animate=false}={}){
  const c=cells.get(hero);if(!c||!await prepare(hero,tier))return false;
  c.phase=animate?'storing':'ready';
  c.targetDoor=animate?1:0;c.age=0;
  if(!animate)showStoredArmor(c);
  onStatus();return true;
 }
 function recover(hero,{allowPreview=false}={}){
  const c=cells.get(hero);if(!c||!(['ready','open'].includes(c.phase)||allowPreview&&c.phase==='preview'))return false;
  c.targetDoor=1;c.phase='open';onStatus();return true;
 }
 function equip(hero){
  const c=cells.get(hero);if(!c||c.phase!=='open'||!c.rig)return false;
  c.phase='retrieving';c.targetDoor=1;onStatus();return true;
 }
 function close(hero){const c=cells.get(hero);if(!c)return;c.targetDoor=0;if(c.phase==='open')c.phase='ready';onStatus();}
 function phase(hero,{details=false}={}){const c=cells.get(hero);return c?{
  hero,phase:c.phase,tier:c.tier,progress:c.phase==='injecting'?clamp01(c.age/14):['ready','open','retrieving'].includes(c.phase)?1:0,
  loaded:!!c.rig,visible:!!c.rig?.model.root.visible,outfit:details?c.rig?.model.shadowUnit?.outfits?.snapshot()||null:null,doorOpen:c.door>.95
 }:null;}

 function renderParticles(c,time){
  const active=c.phase==='injecting',idle=c.phase==='idle'||c.phase==='loading';
  c.cloud.count=active?Math.min(c.count,low?110:205):idle?Math.min(12,c.count):c.phase==='ready'?15:0;
  const p=clamp01(c.age/14),turbulence=1-smooth((p-.42)/.55);
  for(let i=0;i<c.cloud.count;i++){
   const h=c.partPositions[i],turn=time*(active?4.2:1.1)*(h.d>.5?1:-1)+h.a;
   const vortexY=active?.28+(h.b+.11*time*(.2+h.c))%1*2.56:.35+h.b*.16;
   const ringRadius=.18+(.65*Math.sin(Math.PI*clamp01((vortexY-.28)/2.6)))*(.54+.46*h.c);
   const storm=Math.sin(time*9+h.a*4+h.c*13)*.14*turbulence;
   const radius=ringRadius+storm;
   let x=Math.cos(turn)*radius,z=Math.sin(turn)*radius,y=vortexY;
   if(active&&p>.2){
    // A collapsing turbulent field, not a pre-existing mannequin silhouette.
    const towards=smooth((p-.2)/.65)*(h.d>.1?.68:.18);
    const bodyY=.35+h.b*2.31;
    const bodyR=bodyY>2.27?.24:bodyY>1.05?.39:bodyY>.72?.33:.28;
    x=x*(1-towards)+Math.cos(turn*1.7)*bodyR*towards;
    z=z*(1-towards)+Math.sin(turn*1.7)*bodyR*towards;
    y=y*(1-towards)+bodyY*towards;
   }
   const size=active?.013+.023*h.c+.010*Math.sin(time*12+h.a)**2:.009;
   temp.position.set(x,y,z);temp.rotation.set(turn,turn*.4,0);temp.scale.setScalar(size);temp.updateMatrix();c.cloud.setMatrixAt(i,temp.matrix);
  }
  c.cloud.instanceMatrix.needsUpdate=true;
  c.flow.count=active?c.flow.instanceMatrix.count:0;
  // Follow the entire reservoir → curved tube → bottom-centre injection path.
  if(active){
   const total=c.flow.instanceMatrix.count;
   for(let i=0;i<total;i++){
    const u=(time*.72+i/total)%1,v=c.line.getPoint(u),s=.013+.014*hash(i*8+7);
    temp.position.copy(v);temp.scale.setScalar(s);temp.rotation.set(time*3,u*8,0);temp.updateMatrix();c.flow.setMatrixAt(i,temp.matrix);
   }
   c.flow.instanceMatrix.needsUpdate=true;
  }
 }

 function assemblyFocus(c){
  if(c.phase!=='injecting')return null;
  const p=clamp01(c.age/14);
  if(p>.76&&c.cape.length){
   const f=smooth((p-.76)/.24),point=c.cape[0].focus;
   return{x:point.x,y:1.75-f*1.20,z:point.z};
  }
  const progress=smooth((c.age-3.1)/7.7),i=Math.min(c.records.length-1,Math.floor(progress*Math.max(0,c.records.length-1)));
  return c.records[i]?.focus||{x:0,y:1.35,z:0};
 }

 function renderVortex(c,time){
  const injecting=c.phase==='injecting',p=clamp01(c.age/14);
  const intensity=injecting?Math.min(1,(p+.035)*9)*Math.min(1,(1-p)*14):
   (c.phase==='idle'||c.phase==='loading') ? .13 : c.phase==='ready' ? .09 : 0;
  c.vortex.visible=intensity>.02;
  c.vortexLight.intensity=low?0:8.5*intensity;
  c.vortexMaterial.opacity=.88*intensity;
  if(!c.vortex.visible){c.micro.visible=false;for(const ring of c.orbit)ring.visible=false;return;}
  const focus=injecting?assemblyFocus(c):null,xyz=c.vortexXYZ;
  // Seven counter-rotating eddies, seeded irrationally and disturbed by
  // several independent waves. This reproduces the chaotic preview cloud:
  // no fixed mannequin-shaped precursor or deterministic spring helix.
  for(let i=0;i<c.vortexCount;i++){
   const eddy=i%7,u=(i*.61803398875)%1;
   const a=i*2.399963+time*(eddy%2?-1:1)*(1.7+eddy*.22);
   const radius=(.04+.53*Math.sqrt(u))*(.83+.17*Math.sin(3*a+time+eddy));
   let x=Math.cos(a)*radius+Math.sin(time*.68+eddy*2.1)*.10;
   let y=.33+eddy*.35+Math.sin(a*1.21)*.10+Math.sin(i*11.9+time*3)*.035;
   let z=Math.sin(a)*radius+Math.cos(a*1.6+eddy)*.09;
   if(injecting&&focus&&i%5===0){
    const r=.045+.19*(i%23)/23;
    x=focus.x+Math.cos(a*2.1)*r;
    y=focus.y+Math.sin(a*1.4)*r;
    z=focus.z+Math.sin(a*2.3)*r;
   }
   xyz[i*3]=x;xyz[i*3+1]=y;xyz[i*3+2]=z;
  }
  c.vortexAttribute.needsUpdate=true;
  const printing=injecting&&c.age>2.8&&c.age<14&&!!focus;
  c.micro.visible=printing;
  if(!printing){for(const ring of c.orbit)ring.visible=false;return;}
  const local=c.microXYZ;
  for(let i=0;i<c.microCount;i++){
   const u=(i*.6180339887+time*.19)%1;
   const a=u*Math.PI*5.6+time*9.6+(i%4)*Math.PI*.5;
   const radius=(.045+.14*Math.sin(Math.PI*u))*(.7+.3*((i*37)%43)/43);
   local[i*3]=focus.x+Math.cos(a)*radius;
   local[i*3+1]=focus.y+(u-.5)*.30;
   local[i*3+2]=focus.z+Math.sin(a)*radius;
  }
  c.microAttribute.needsUpdate=true;
  c.microMaterial.opacity=.82*intensity;
  c.orbit.forEach((ring,i)=>{
   ring.visible=true;
   ring.position.set(focus.x+Math.sin(time*.77+i)*.045,focus.y+Math.sin(time*2.2+i)*.045,focus.z);
   ring.material.opacity=intensity*(.13+.13*Math.sin(time*5+i));
   ring.rotation.set(Math.PI/2+.7*Math.sin(i+time*.8),.3*Math.cos(i*2+time),.3*Math.sin(i+time));
  });
 }

 function update(dt,time){
  for(const c of cells.values()){
   const oldPhase=c.phase;
   c.door+= (c.targetDoor-c.door)*Math.min(1,dt*2.8);
   if(Math.abs(c.door-c.targetDoor)<.001)c.door=c.targetDoor;
   c.hinge.rotation.y=c.door*-1.94;
   // A truly open entrance: the front pane physically moves away; hide it
   // at full travel so there is no residual glass overlay in the doorway.
   c.hinge.visible=c.door<.995;
   c.floorRing.rotation.y=time*.16;c.topRing.rotation.y=-time*.13;
   if(c.phase==='retrieving'&&c.door>=.96){
    // The successful transfer removes the physical suit from the chamber.
    // Its equipment level is already saved on the player's canonical rig.
    if(c.rig)c.rig.model.root.visible=false;
    c.phase='equipped';c.age=0;onStatus();
   }
   if(c.phase==='storing'&&c.door>=.85){
    if(c.age===0)showStoredArmor(c);
    c.age+=dt;
    if(c.age>=.28){c.phase='ready';c.targetDoor=0;}
   }
   if(c.phase==='injecting'){
    c.age=Math.min(14,c.age+dt);
    const armor=smooth((c.age-3.1)/7.7);
    for(const r of c.records)r.mesh.visible=r.order<=armor;
    // Cape is deliberately the last stage; progressively reveal cloth rows
    // from its shoulder anchorage down to the torn hem over ~3 seconds.
    const fabric=smooth((c.age-10.5)/3.45);
    for(const r of c.cape){
     r.mesh.visible=fabric>0;
     const triangleCount=Math.floor(r.drawCount*fabric/3)*3;
     r.mesh.geometry.setDrawRange(0,triangleCount);
    }
    if(c.age>=14){
     for(const r of [...c.records,...c.cape])r.mesh.visible=true;
     for(const r of c.cape)r.mesh.geometry.setDrawRange(0,r.drawCount);
     c.phase='ready';onStatus();
    }
   }
   // Showcase soldiers stay in their single bind/idle pose. Driving the
   // combat animate() each frame previously made their chest rise and feet
   // drift through the lower deck; only the nanoparticles are animated.
   if(oldPhase!==c.phase)onStatus();
   // Caisson caché par les murs (decor-visible.js) : ses particules attendent.
   if(c.vortex.layers.mask===0&&c.phase!=='injecting')continue;
   renderParticles(c,time);
   renderVortex(c,time);
  }
 }

 function setServiceSignal(hero,phase){
  const c=cells.get(hero);if(!c||c.servicePhase===phase)return false;
  c.servicePhase=phase;
  // Reuse the cylinder's existing lights: no extra light or geometry per frame.
  c.emissive.color.setHex(phase==='connected'?0xfac77b:phase==='running'?0x62dae1:phase==='done'?0xa4efbe:c.particleColor);
  return true;
 }
 function framePreview(hero,camera,angle=0){const c=cells.get(hero);if(!c?.rig)return false;camera.layers.set(hero==='ghju'?28:29);camera.position.set(c.base.position.x+Math.sin(angle)*3.8,1.42,c.base.position.z+Math.cos(angle)*3.8);camera.lookAt(c.base.position.x,1.25,c.base.position.z);camera.updateMatrixWorld();return true;}
 return{root,prepare,preview,framePreview,inject,recover,equip,store,close,phase,update,takeRig,returnRig,arriveWorn,setServiceSignal,
  hasStoredRig:()=>{for(const c of cells.values())if(c.rig)return true;return false;},
  snapshot:()=>Object.fromEntries([...cells.keys()].map(id=>[id,phase(id,{details:true})])),
  dispose(){root.removeFromParent();previewLights.removeFromParent();for(const c of cells.values())dropRig(c);worn?.rig.dispose();worn=null;
   for(const geometry of [particleShape,ringGeo,tubeShape,doorShape])geometry.dispose();
   for(const material of [black,metal,glass,tankGlass])material.dispose();
   for(const c of cells.values()){
    c.vortex.geometry.dispose();c.vortexMaterial.dispose();c.micro.geometry.dispose();c.microMaterial.dispose();
    for(const ring of c.orbit){ring.geometry.dispose();ring.material.dispose();}
    c.cloud.material.dispose();c.emissive.dispose();
   }
  }};
}
