import {createM09TextureSources,readM09Compiled,createM09PetalBudget} from './m09-resource-budget.js?v=ios-memory-1';
import {createN09StaticRanges} from './m09-static-ranges.js?v=2';
import {mountN09Relief} from './m09-relief.js?v=massifs2';
import {CULTURE_HIT} from './m09-bassins-plan.js?v=bassins1';
import {mountN09Hydraulics} from './m09-bassins.js?v=bassins1';
import {mountN09Canopies} from './m09-verrieres.js?v=verrieres1';
import {mountMapProbe} from './patrol-s19-visual.js';
import {prepareN09Residual} from './m09-residual-authored.js?v=44';
import {attachN09JanusAnnexes} from './m09-janus-annexes.js?v=1';
import {attachN09BotanicalEquipment} from './m09-botanical-equipment.js?v=1';
import {collectUniformMeshLamps} from './campaign-optics.js?v=1';
import {directionToSun,mountDaylightBays,planGardenDaylight} from './campaign-aperture-daylight.js';
import {automaticStage} from './campaign-zone-progression.js';
import {attachGardenRoomObjects} from './m09-room-objects.js';
import {buildCollisions as gardenFurnitureSolids} from './m09-layout.js?v=m09-botanique-v1-pweis1-n9verrieres1-bassins1';
import {createLocalAtmosphere} from './local-atmosphere-fx.js';
import {attachM09PropagationBays} from './m09-propagation-bays.js';
import {attachM09ServiceRoofline} from './m09-service-roofline.js';
import {attachM09GateCrowns} from './m09-gate-crowns.js';
import {shapeM09TerracePlinths} from './m09-terrace-plinths.js';
import {shapeGardenControlTower} from './m09-control-tower-shape.js';
import {applyExteriorAtmosphere} from './campaign-exterior-profiles.js?v=1';
import {createM09BotanicalVaults,stripM09CultureBoxes} from './m09-botanical-vaults.js';
import {GARDEN_PHOTO_SKY,createHangingGardens} from './m09-garden-depth.js';
import {GARDEN_FLOOR_REPORT,splitGardenDeck} from './m09-floor-finishes.js';
import {renderMidChapter} from './mid-chapter-spaces.js';
import {createHeroPartnerActor} from './hero-partner-actor.js';
import {createMapInfoPanel} from './world-info-panel.js';
import {gardenGatePlates} from './m09-sign-placements.js';
import {stripGardenStairNosings,renderGardenStairNosings} from './m09-stair-nosings.js';
import {stripGardenLinkGuide,renderGardenPassageServices} from './m09-passage-services.js';
import { createWorldEffects } from './webgpu-world-fx.js?v=pw-water-2';
import { cascadeGeometry, createCascadeWater } from './water-detail.js';
import {createVesperAltitude} from './vesper-altitude.js';
import {parsePWM} from './blender-models.js';
import {createWorldRadiance} from './world-material-response.js';
import {createGardenFittings,gardenEquipment} from './m09-fittings.js?v=pweis1';
import {renderBridgeGardens} from './m09-bridge-gardens.js';
import {createGardenControlDisplays} from './m09-control-displays.js';
import {gardenGeometrySectors,stripMeetingFloorLoops,stripExtractionFloorLoop} from './m09-geometry.js';
import {gardenAqueduct} from './m09-water.js';
import {createElectricPortal,PORTAL_CLOSE_SECONDS} from './electric-portal.js';
import {createReunionSet} from './m09-reunion-set.js';
import {DATA,INTERACTIONS,DOORS,STAGE_INDEX,midChapterSpaces} from './m09-layout.js?v=m09-botanique-v1-pweis1-n9verrieres1-bassins1';

// Local photo scans, only the previously procedural bark and untextured soil.
const gardenPhotoAssets=Object.freeze({
 bark:{diff:'bark_brown_01_diff_256.jpg',normal:'bark_brown_01_nor_gl_256.jpg',rough:'bark_brown_01_rough_128.jpg'},
 soil:{diff:'farm_soil_diff_256.jpg',normal:'farm_soil_nor_gl_128.jpg'}
});
const floorMaterialNames=new Set(GARDEN_FLOOR_REPORT.map(([,material])=>material));
const scans={
 stone:{name:'concrete_wall_006',scale:.23},
 facade:{name:'concrete_wall_006',scale:.23},
 wetstone:{name:'concrete_wall_006',scale:.23},
 deck:{name:'anti_skid_tiles',scale:.24},
 pavers:{name:'concrete_floor',folder:'cc0',scale:.43},
 serre:{name:'anti_skid_tiles',scale:.68},
 walkSteel:{name:'metal_plate',scale:.51},
 terraceStone:{name:'worn_tile_floor',scale:.44},
 wetDeck:{name:'concrete_floor',folder:'cc0',scale:.46},
 pad:{name:'asphalt_03',folder:'cc0',scale:.33},
};

// The exported meshes are the Blender scene, in metres. Effects use native TSL
// on WebGPU; the same model remains available with ordinary materials on WebGL.
export function createM09Art(T,scene,{quality='normal',webgpu=false,onPortalClose=()=>{},characterId='ghju',reunion=false,inspection=false}={}){
 const low=quality==='low',applePhone=/iPhone|iPod/i.test(globalThis.navigator?.userAgent||''),compactAssets=low||applePhone,root=new T.Group();root.name='N09 · Les Jardins suspendus · Blender';scene.add(root);
 const verrieres=mountN09Canopies(T,root,{low:compactAssets});
 const relief=mountN09Relief(T,root,{low:compactAssets});
 const driftFX=createLocalAtmosphere(T,root,[
  {kind:'mist',label:'Embruns du bassin de culture',at:[-64,17.1,-37.4],wind:[5.6,-4.7],rise:1.55,spread:2.1,size:6.8,count:5,range:89,opacity:.57},
  {kind:'mist',label:'Embruns sous le pont central',at:[30.8,-8.6,29.3],wind:[5.0,5.2],rise:1.10,spread:2.6,size:8.6,count:5,range:122,opacity:.61}
 ],{low});
 const conservatory=createReunionSet(T,root,{low});
 const propagationBays=attachM09PropagationBays(T,root,{low});
 const botanics=createM09BotanicalVaults(T,root,{low});let oldCultureTriangles=0,controlTowerVertices=0,terracePlinthVertices=0,gateCrowns=null;
 const servicePlan=midChapterSpaces();
 const serviceRooms=renderMidChapter(T,root,{...servicePlan,furniture:[]},{low});
 const gardenSolids=gardenFurnitureSolids();
 const objects=attachGardenRoomObjects(T,root,servicePlan,gardenSolids);
 const botanicalEquipment=attachN09BotanicalEquipment(T,root,servicePlan,gardenSolids,{low,fallback:objects});
 const janusAnnexes=attachN09JanusAnnexes(T,root,{low});
 const serviceRoofs=attachM09ServiceRoofline(T,root,servicePlan);
 const clock=T.TSL.uniform(0),materials=new Map(),devices=new Map(),portals=[],falls=[],waters=[],mist=[],beams=[];
 const beamEnd=new T.Vector3(),beamDelta=new T.Vector3(),beamUp=new T.Vector3(0,1,0);
 const deviceVisualWrites={checks:0,visibility:0,color:0};
 const ownedGeometry=new Set(),textures=new Set(),finePlants=[],hfPhoto={loaded:0,failed:0};
 let compiled=null,compiledTriangles=0,compiledBatches=0,retiredSourceBytes=0,downloadBytes=0,janus=true,disposed=false,skyMap,photoSky=false,equipment,hanging,geometrySectors=0;let irrigation=false,irrigationFlow=.28,irrigationTime=0;
 const floorTriangles={};
 const meeting={stage:STAGE_INDEX.meeting,x:2.5,y:34,z:-22};
 const partner=reunion&&!inspection?createHeroPartnerActor(T,scene,{characterId,low,meeting}):null;
 const glow=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 const sun=new T.DirectionalLight(0xffd5bd,2.35);sun.position.set(170,210,-150);scene.add(sun);
 const gardenSun=directionToSun(sun);
 const daylight=mountDaylightBays(T,root,planGardenDaylight(DATA.platforms,gardenSun,gardenFurnitureSolids()),{low,sunDirection:gardenSun,dustStrength:.070,groundStrength:.75,name:'M09 · soleil sous les dômes cultivés',radius:28,maxActive:low?2:3});
 const fill=new T.DirectionalLight(0xa3bdeb,.95);fill.position.set(-100,65,180);scene.add(fill);
 const ambient=new T.HemisphereLight(0xced6f0,0x46534c,1.32);scene.add(ambient);
 const loader=new T.TextureLoader(),base=new URL('./assets/m09/',import.meta.url),textureSources=createM09TextureSources({loader});
 const radiance=createWorldRadiance(T,{cool:0xa7aed9,warm:0xfbc2aa,low});
 scene.background=new T.Color(0x716078);scene.fog=new T.FogExp2(0x82768e,.00115);applyExteriorAtmosphere(T,scene,9);
 scene.environment=radiance;scene.environmentIntensity=.8;
 const skyReady=loader.loadAsync(new URL(GARDEN_PHOTO_SKY,import.meta.url).href)
 .then(texture=>{photoSky=true;return texture;},()=>loader.loadAsync(new URL('jardins-crepuscule.webp',base).href)).then(texture=>{
  if(disposed){texture.dispose();return;}
  skyMap=texture;skyMap.colorSpace=T.SRGBColorSpace;skyMap.mapping=T.EquirectangularReflectionMapping;
  scene.background=skyMap;scene.backgroundRotation.y=photoSky?1.12:-.66;applyExteriorAtmosphere(T,scene,9,{photo:true});
 }).catch(error=>console.warn('M09 / ciel crépusculaire',error));
 const coreLight=new T.PointLight(0xff4598,1900,67,2);coreLight.position.set(-8,59,-102);root.add(coreLight);
 if(!low){const light=new T.PointLight(0x5de7f1,700,55,2);light.position.set(92,52,-50);root.add(light);}
 const altitude=createVesperAltitude(T,root,{district:'gardens',low,webgpu,palette:{mist:0x82768e,horizon:0xa47794,basinEdge:0x302b3e}});

 function addMesh(g,m,p=[0,0,0],parent=root){const mesh=new T.Mesh(g,m);mesh.position.set(...p);parent.add(mesh);return mesh;}
 const fittings=createGardenFittings(T,root,DOORS[0],low);
 const bridgeGardens=renderBridgeGardens(T,root,{low});
 const services=renderGardenPassageServices(T,root,low);const stairNosings=renderGardenStairNosings(T,root);let guideRemoved=0,stairNosingsRemoved=0;
 // Architectural attachments on the existing planter footprints: drain collars,
 // metal corner protectors and irrigation inspection covers. Batched per material.
 const gardenTrim=new T.Group();gardenTrim.name='Jardins / finitions des jardinières';root.add(gardenTrim);
 const trimGeometries=[new T.BoxGeometry(1,1,1),new T.CylinderGeometry(1,1,1,low?8:12)];
 const trimMaterials=[new T.MeshStandardMaterial({color:0x697b79,roughness:.52,metalness:.58}),new T.MeshStandardMaterial({color:0x263936,roughness:.82,metalness:.22})];
 const planterColliders=DATA.colliders.filter(o=>o.kind==='jardinière');
 const trimPose=new T.Object3D();
 const guardMesh=new T.InstancedMesh(trimGeometries[0],trimMaterials[0],planterColliders.length*4);
 const drainMesh=new T.InstancedMesh(trimGeometries[1],trimMaterials[1],planterColliders.length);
 planterColliders.forEach((o,i)=>{
   const r=o.hx/.8; // exact radius from the Blender planter generator
   for(let k=0;k<4;k++){
    const a=k*Math.PI/2;
    trimPose.position.set(o.x+Math.cos(a)*r*.981,o.y+.22,o.z+Math.sin(a)*r*.981);trimPose.rotation.set(0,-a,0);trimPose.scale.set(.09,.32,.17);trimPose.updateMatrix();guardMesh.setMatrixAt(i*4+k,trimPose.matrix);
   }
   trimPose.position.set(o.x+r*.993,o.y+.13,o.z);trimPose.rotation.set(0,0,Math.PI/2);trimPose.scale.set(.082,.065,.082);trimPose.updateMatrix();drainMesh.setMatrixAt(i,trimPose.matrix);
 });
 for(const m of [guardMesh,drainMesh]){m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();m.receiveShadow=true;gardenTrim.add(m);}

 const displays=createGardenControlDisplays(T,root,{low});
 let gateTarget=0;
 const gateSigns=gardenGatePlates(DOORS[0],DATA.platforms.find(p=>p.id==='access')).map(p=>{
  const panel=createMapInfoPanel(T,{title:p.title,subtitle:p.subtitle,
   sector:p.side<0?'VESPER / CULTURES':'ORDRE / CONTRÔLE',width:p.w,height:p.h,low,style:'physical'});
  panel.position.set(p.x,p.y,p.z);panel.rotation.y=p.yaw;fittings.root.add(panel);return panel;
 });

 const beaconBase=new T.CylinderGeometry(.098,.12,.12,12),beaconLens=new T.CylinderGeometry(.074,.083,.105,12);
 const beaconHousing=new T.MeshStandardMaterial({color:0x38434c,metalness:.67,roughness:.45});
 for(const it of INTERACTIONS){if(automaticStage(9,it.id)||it.id==='pavilion')continue;
  const g=new T.Group();g.position.set(it.x,it.y,it.z);g.name='Objectif '+it.number;root.add(g);
  const beaconX=(it.consoleOffset??2.6)+.37;
  addMesh(beaconBase,beaconHousing,[beaconX,1.86,-.29],g);
  const beacon=addMesh(beaconLens,glow(0xff6cb4),[beaconX,1.969,-.29],g);
  devices.set(it.id,{group:g,beacon,done:false,available:false});
 }
 // A soft, layered volume gives waterfall spray a thickness, without a fullscreen fog pass.
 const foamCanvas=document.createElement('canvas');foamCanvas.width=foamCanvas.height=128;const fc=foamCanvas.getContext('2d'),fg=fc.createRadialGradient(64,64,2,64,64,63);fg.addColorStop(0,'rgba(220,247,241,.55)');fg.addColorStop(.45,'rgba(189,228,223,.2)');fg.addColorStop(1,'rgba(189,228,223,0)');fc.fillStyle=fg;fc.fillRect(0,0,128,128);const foamMap=new T.CanvasTexture(foamCanvas);
 let waterFX=createWorldEffects(T,{webgpu,low}),fallbackReleased=false;
 const cascade=createCascadeWater(T,{webgpu,low,color:0xe1eddf});
 const irrigationCascade=createCascadeWater(T,{webgpu,low,color:0xe1eddf});irrigationCascade.material.opacity=.85*.28;
 let seed=9;const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const fallsAt=[];
 for(const [i,f] of DATA.plan.waterfalls.entries()){
  const branch=i===3;
  const yaw=f.yaw||0,run=2.35+f.width*.019,bottomZ=f.z+Math.cos(yaw)*run,bottomX=f.x+Math.sin(yaw)*run;
  const mesh=addMesh(cascadeGeometry(T,{width:f.width,height:f.y-f.bottom,run,low}),(branch?irrigationCascade:cascade).material,[f.x,(f.y+f.bottom)/2,f.z]);
  mesh.rotation.y=yaw;mesh.name='Cascade · nappe courbe et courants filtrés';falls.push(mesh);
  fallsAt.push({x:bottomX,z:bottomZ,y:f.bottom,radius:f.width*.70,yaw});
  const count=low?2:4;
  for(let j=0;j<count;j++){
   const lateral=(j/(count-1)-.5)*f.width*.7,position=[bottomX+Math.cos(yaw)*lateral,f.bottom+1.3+random()*1.8,bottomZ-Math.sin(yaw)*lateral];
   const mat=new T.MeshBasicMaterial({map:foamMap,color:0xc8e6e1,transparent:true,opacity:.37,depthWrite:false,toneMapped:false});
   const mistMesh=addMesh(new T.PlaneGeometry(1,1),mat,position);
   mistMesh.scale.set(5.5+random()*5.8,3.2+random()*4.7,1);
   mist.push({mesh:mistMesh,base:mistMesh.position.clone(),phase:random()*6.28,branch});
  }
 }
 for(const [i,p] of DATA.plan.pools.entries()){
  const hit=fallsAt.find(f=>Math.abs(f.y-p.y)<.3&&((f.x-p.x)/p.rx)**2+((f.z-p.z)/p.rz)**2<1.2);
  const deep=i<3?0x183e4b:0x24565d,shallow=0x709a8a;
  const material=waterFX.water({color:deep,shallowColor:shallow,skyColor:0xbca5c6,profile:'stream',
    opacity:.95,flow:i<3?.96:.63,foam:hit,shore:p,refraction:false});
  const geometry=new T.RingGeometry(.0001,1,low?56:88,low?5:11);
  geometry.rotateX(-Math.PI/2);
  const mesh=addMesh(geometry,material,[p.x,p.y+.036,p.z]);
  mesh.scale.set(p.rx,1,p.rz);mesh.name='Bassin · eau profonde et écume du déversoir';waters.push(mesh);
 }
 // The upper aqueduct feeds the first spillway, beyond the reservoir's natural lip.
 const upstream=DATA.plan.waterfalls[0],sourcePool=DATA.plan.pools.find(p=>p.y===upstream.y);
 const feedMat=waterFX.water({color:0x4c7e7b,skyColor:0xbca5c6,profile:'stream',opacity:.95,flow:1.18,refraction:false});
 const feedGeo=gardenAqueduct(T,sourcePool,upstream,low);
 if(!webgpu)feedGeo.setAttribute('uv1',feedGeo.attributes.uv.clone());
 const feedMesh=addMesh(feedGeo,feedMat,[upstream.x,upstream.y,upstream.z]);feedMesh.name='Canal du déversoir supérieur';
 const bassins=mountN09Hydraulics(T,root,{low:compactAssets,normalCascade:cascade.material,branchCascade:irrigationCascade.material,onReady(){for(const old of [...falls,...waters,feedMesh]){old.removeFromParent();old.geometry.dispose();}falls.length=waters.length=0;feedMesh.material=null;waterFX?.dispose();waterFX=null;fallbackReleased=true;const oldHit=fallsAt[3];for(const m of mist)if(m.branch){m.base.x+=CULTURE_HIT.x-oldHit.x;m.base.z+=CULTURE_HIT.z-oldHit.z;m.mesh.position.copy(m.base);}}});
 const petals=new T.InstancedMesh(new T.PlaneGeometry(.19,.13),new T.MeshStandardMaterial({color:0xff8db6,roughness:.7,side:T.DoubleSide}),low?64:160);petals.name='Pétales dans le vent';petals.frustumCulled=false;root.add(petals);const petalRest=Array.from({length:petals.count},()=>({x:-8+(random()-.5)*52,y:47+random()*25,z:-102+(random()-.5)*52,phase:random()*20})),temp=new T.Object3D();
 const petalBudget=createM09PetalBudget(T,petalRest);petals.boundingBox=petalBudget.box;petals.boundingSphere=petalBudget.sphere;petals.frustumCulled=true;let petalFrame=true;
 let residual=null,staticRanges=null;
 const residualReady=prepareN09Residual(T,root,{low});
 const ready=(async()=>{
  const equipmentReady=compressedMesh(T,new URL('equipment.pwm.gz',base)).catch(error=>console.warn('M09 / finition des équipements',error));
  const [asset,matResponse]=await Promise.all([compressedMesh(T,new URL(compactAssets?'gardens-low.pwm.gz':'gardens.pwm.gz',base)),fetch(new URL('materials.json',base))]);
  if(!matResponse.ok)throw Error('Matériaux des Jardins indisponibles');
  compiled=asset;downloadBytes=asset.downloadBytes;
  // The replacement is validated before allocating source-sector meshes. Keep original stone
  // as a failure fallback; do not retain its CPU buffers or upload it when the new relief exists.
  if(await relief.ready){compiled.primitives=compiled.primitives.filter(p=>{
   if(p.material!=='stone'&&p.material!=='wetstone')return true;
   relief.report.suppressedTriangles+=(p.geometry.index?.count||p.geometry.attributes.position.count)/3;p.geometry.dispose();return false;
  });}
  relief.report.retainedOriginalBuffers=compiled.primitives.filter(p=>p.material==='stone'||p.material==='wetstone').length;

  for(const p of compiled.primitives){ownedGeometry.add(p.geometry);controlTowerVertices+=shapeGardenControlTower(p.geometry,p.material);terracePlinthVertices+=shapeM09TerracePlinths(p.geometry,p.material);}
  const defs=await matResponse.json(),cache=new Map();
  for(const [name,color,roughness,metalness] of [
   ['pavers',[.46,.55,.58],.83,.03],['serre',[.60,.58,.50],.77,.07],
   ['walkSteel',[.50,.54,.56],.69,.48],['terraceStone',[.61,.54,.51],.84,.02],
   ['wetDeck',[.35,.47,.49],.54,.02],['pad',[.46,.53,.61],.89,.02]
  ])defs[name]={color,roughness,metalness,alpha:1};
  const texture=async(path,scale,color=false)=>{const key=path+'/'+scale+'/'+color;if(!cache.has(key))cache.set(key,textureSources.view(new URL('./assets/'+path,import.meta.url).href,color).then(t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(scale);t.anisotropy=low?2:6;t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;textures.add(t);return t;}));return cache.get(key);};
  await Promise.all(Object.entries(defs).map(async([name,m])=>{
   const stem=/steel|bronze/.test(name)?'steel':null,scan=scans[name],scale=scan?.scale??m.uvScale??.45;
   const source=channel=>scan.folder==='cc0'
    ?'cc0/'+scan.name+'_'+(channel==='nor'?'normal':channel)+'_512.jpg'
    :'ligne9/l9-'+scan.name+'_'+channel+'_512.jpg';
   const photo=name==='soil'?gardenPhotoAssets.soil:(name==='bark'||name==='biotic')?gardenPhotoAssets.bark:null;
   // Same wrap, anisotropy, mipmaps, disposal set and cache as the original scans.
   // Optional photo failures fall back to the existing material, without blocking startup.
   const loadPhoto=async(file,color,fallback)=>{
    if(!file)return fallback();
    try{const t=await texture('m09/hf/'+file,scale,color);hfPhoto.loaded++;return t;}
    catch{hfPhoto.failed++;return fallback();}
   };
   const [map,normalMap,roughnessMap]=await Promise.all([
    loadPhoto(photo?.diff,true,()=>scan?texture(source('diff'),scale,true):m.texture?texture((m.textureSpace||'cc0')+'/'+m.texture,scale,true):null),
    loadPhoto(name==='soil'&&low?null:photo?.normal,false,()=>scan?(!low||name==='deck'||name==='walkSteel')&&texture(source('nor'),scale):m.normalTexture?texture('m09/'+m.normalTexture,scale):stem&&!low?texture('hideout/'+stem+'-normal.jpg',scale):null),
    loadPhoto(photo?.rough,false,()=>scan?texture(source('rough'),scale):m.roughTexture?texture('m09/'+m.roughTexture,scale):stem?texture('hideout/'+stem+'-rough.jpg',scale):null),
   ]);
   const Kind=webgpu&&/^(leaf|blossom)/.test(name)?T.MeshStandardNodeMaterial:T.MeshStandardMaterial;
   const relief=name==='deck'?.19:name==='wetstone'?.25:name==='soil'?.23:.36;
   const params={color:name==='soil'&&map?new T.Color(.55,.55,.55):new T.Color(...m.color),map,normalMap:normalMap||null,normalScale:new T.Vector2(relief,relief),roughnessMap,roughness:roughnessMap?(floorMaterialNames.has(name)?m.roughness:1):m.roughness,metalness:name==='deck'?.06:name==='wetstone'?0:m.metalness,alphaTest:m.alphaTest||0,transparent:m.alpha<1,opacity:m.alpha,depthWrite:m.alpha>=1,forceSinglePass:true,side:m.alpha<1||m.doubleSided?T.DoubleSide:T.FrontSide};
   const material=m.emissive>=2?new T.MeshBasicMaterial({color:new T.Color(...m.color),transparent:m.alpha<1,opacity:m.alpha,depthWrite:m.alpha>=1,side:T.DoubleSide,toneMapped:false}):new Kind(params);
   if(m.emissive&&m.emissive<2){material.emissive=new T.Color(...m.color);material.emissiveIntensity=m.emissive;if(map)material.emissiveMap=map;}
   if(Kind===T.MeshStandardNodeMaterial){const {positionLocal,vec3,sin}=T.TSL;material.positionNode=positionLocal.add(vec3(sin(positionLocal.z.mul(.7).add(clock)).mul(.045),0,sin(positionLocal.x.mul(.5).add(clock.mul(.7))).mul(.035)));}
   materials.set(name,material);
  }));
  const crowns=attachM09GateCrowns(T,root,{colliders:DATA.colliders,materials});
  for(const m of crowns.group.children)ownedGeometry.add(m.geometry);
  gateCrowns={crowns:crowns.crowns,triangles:crowns.triangles,batches:crowns.batches};
  hanging=createHangingGardens(T,root,materials,{low});
  const steel=materials.get('steel');
  fittings.paint.map=steel.map;fittings.paint.roughnessMap=steel.roughnessMap;fittings.paint.normalMap=steel.normalMap;fittings.paint.normalScale.set(.27,.27);fittings.paint.needsUpdate=true;
  const meeting=DATA.platforms.find(p=>p.id==='meeting'),extraction=DATA.platforms.find(p=>p.id==='extraction');
  for(const p of compiled.primitives.flatMap(p=>p.material==='deck'?splitGardenDeck(T,p.geometry):[p])){
   if(p.material==='deck'||floorMaterialNames.has(p.material))floorTriangles[p.material]=p.triangles;
   if(p.material==='rose-halo')continue; // halo used only by the authored guide tubes
   if(p.material==='rose'){stripMeetingFloorLoops(T,p.geometry,meeting);stripExtractionFloorLoop(T,p.geometry,extraction);guideRemoved+=stripGardenLinkGuide(T,p.geometry);}
   if(p.material==='ivory')stairNosingsRemoved+=stripGardenStairNosings(T,p.geometry);
   oldCultureTriangles+=stripM09CultureBoxes(T,p.geometry,p.material);
   const material=materials.get(p.material),smallStems=low&&p.material==='stem';
   const sectors=material.transparent?[p.geometry]:gardenGeometrySectors(T,p.geometry,smallStems?66:undefined);
   for(const geometry of sectors){
    ownedGeometry.add(geometry);
    const mesh=addMesh(geometry,material);mesh.name='Blender / '+p.material;if(/^(warm|white|ivory|light)$/.test(p.material))try{mesh.campaignOpticalLamps=collectUniformMeshLamps(T,mesh);}catch{}
    mesh.castShadow=!smallStems&&!p.material.startsWith('glass')&&!/rose|cyan|warm|white/.test(p.material);mesh.receiveShadow=true;
    if(smallStems&&geometry.boundingBox)finePlants.push(mesh);
    geometrySectors++;
   }
  }
  // The compact/final sectors share the vertices of their input, but the
  // original deck's unsplit index and fully suppressed halo have no renderer
  // owner. Do not retain them (or the source model wrapper) for the session.
  compiledTriangles=compiled.triangles;compiledBatches=compiled.primitives.length;
  const liveGeometry=new Set();root.traverse(o=>{if(o.geometry)liveGeometry.add(o.geometry);});
  const liveAttributes=new Set();for(const g of liveGeometry){if(g.index)liveAttributes.add(g.index);for(const a of Object.values(g.attributes))liveAttributes.add(a);}
  const unusedAttributes=new Set();
  for(const p of compiled.primitives)if(!liveGeometry.has(p.geometry)){
   if(p.geometry.index&&!liveAttributes.has(p.geometry.index))unusedAttributes.add(p.geometry.index);
   for(const a of Object.values(p.geometry.attributes))if(!liveAttributes.has(a))unusedAttributes.add(a);
   ownedGeometry.delete(p.geometry);p.geometry.dispose();
  }
  for(const a of unusedAttributes)retiredSourceBytes+=a.array?.byteLength||0;
  compiled=null;liveGeometry.clear();liveAttributes.clear();unusedAttributes.clear();
  const equipmentAsset=await equipmentReady;
  if(equipmentAsset){equipment=gardenEquipment(T,root,equipmentAsset,materials);equipment.setPowered(janus);equipment.setIrrigation(irrigation);}
  if(!reunion){
   // Authored actor placements belong to the map preview. The playable level
   // spawns the real, destructible S-19 via the common enemy factory instead.
   const droneAsset=await compressedMesh(T,new URL('surveillance.pwm.gz',base));
   const oldSondes=[];for(const p of droneAsset.primitives){ownedGeometry.add(p.geometry);const mesh=addMesh(p.geometry,materials.get(p.material));mesh.name='Blender / drone de surveillance';oldSondes.push(mesh);}
   const trueSondes=DATA.plan.drones.map(pos=>{const g=new T.Group();g.name='S-19 / aperçu de la carte';g.position.set(...pos);g.visible=false;root.add(g);return {g,model:mountMapProbe(T,g,{fallback:[]})};});
   if((await Promise.all(trueSondes.map(({model})=>model?.ready??false))).every(Boolean)){oldSondes.forEach(o=>o.visible=false);trueSondes.forEach(({g})=>g.visible=true);}
   const Kind=webgpu?T.MeshBasicNodeMaterial:T.MeshBasicMaterial;
   const beamMaterial=new Kind({color:0xff245d,transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false});
   if(webgpu)beamMaterial.opacityNode=T.TSL.uv().y.mul(.14);
   for(const pos of DATA.plan.drones){
    const origin=new T.Vector3(...pos),nearest=[...DATA.platforms].sort((a,b)=>Math.hypot(a.x-pos[0],a.z-pos[2])-Math.hypot(b.x-pos[0],b.z-pos[2]))[0];
    const dx=pos[0]-nearest.x,dz=pos[2]-nearest.z,ratio=Math.min(1,(nearest.r-3)/Math.max(.1,Math.hypot(dx,dz))),end=new T.Vector3(nearest.x+dx*ratio,nearest.y+.1,nearest.z+dz*ratio),h=origin.distanceTo(end);
    const mesh=addMesh(new T.ConeGeometry(3.5,h,24,1,true),beamMaterial);mesh.name='Volume du projecteur ORDRE';beams.push({mesh,origin,end,h});
   }
  }
  await Promise.all([skyReady,partner?.ready,botanicalEquipment.ready,janusAnnexes.ready]);
  residual=await residualReady;if(disposed){residual?.dispose();return;}residual?.apply();await Promise.all([verrieres.ready,bassins.ready,relief.ready]);
  if(applePhone&&!webgpu&&!inspection&&!disposed)staticRanges=createN09StaticRanges(T,root);
 })();
 function openPortal(x,y,z,{charge=3.2,hold=2.2}={}){const fx=createElectricPortal(T,{height:3.6,low,webgpu,lights:!low});fx.group.position.set(x,y,z);root.add(fx.group);portals.push({fx,age:0,charge,hold,closing:false});}
 function update(t,dt,eye){
  if(eye?.isCamera)daylight.update(eye);driftFX.update(t,eye);altitude.update(t);clock.value=t;fittings.update(t,dt,gateTarget,eye);
  if(eye?.position)for(const mesh of finePlants){
   // The thin fern stalks are subpixel at this range in the mobile profile.
   // Keep the foliage cards and all larger branches visible at every distance.
   const {min,max}=mesh.geometry.boundingBox,{x,z}=eye.position;
   const dx=Math.max(min.x-x,0,x-max.x),dz=Math.max(min.z-z,0,z-max.z);
   mesh.visible=dx*dx+dz*dz<(mesh.visible?78:72)**2;
  }
  const target=irrigation?1:.28,k=Math.max(0,Math.min(dt,.1))*.42;irrigationFlow+=Math.sign(target-irrigationFlow)*Math.min(Math.abs(target-irrigationFlow),k);irrigationTime+=Math.max(0,dt)*irrigationFlow;irrigationCascade.material.opacity=.85*irrigationFlow;irrigationCascade.update(irrigationTime);
  cascade.update(t);if(bassins.report.state!=='ready')waterFX?.update(t,eye?.position);bassins.update(t,irrigationFlow);relief.adaptEye(t,eye?.position);displays.tick(dt);coreLight.intensity=(janus?1900:690)*(1+Math.sin(t*1.7)*.035);
  for(const v of devices.values()){
   const shown=v.available||v.done, color=v.done?0x85e3b1:0xff6cb4;
   if(v.group.visible!==shown){v.group.visible=shown;deviceVisualWrites.visibility++;}
   if(v.beaconColor!==color){v.beacon.material.color.setHex(color);v.beaconColor=color;deviceVisualWrites.color++;}
  }
  deviceVisualWrites.checks+=devices.size;
  for(const p of mist){if(p.branch)p.mesh.material.opacity=.37*irrigationFlow;p.mesh.position.copy(p.base);p.mesh.position.x+=Math.sin(t*.4+p.phase)*1.2;p.mesh.position.y+=Math.sin(t*.7+p.phase)*.6;if(eye?.quaternion)p.mesh.quaternion.copy(eye.quaternion);}
  petalFrame=petalBudget.visible(eye,petals);petals.visible=petalFrame;
  for(let i=0;i<beams.length;i++){
   const b=beams[i];beamEnd.copy(b.end);beamEnd.x+=Math.sin(t*.28+i)*1.7;beamEnd.z+=Math.cos(t*.22+i)*1.7;
   beamDelta.copy(b.origin).sub(beamEnd);const length=beamDelta.length();
   b.mesh.position.copy(b.origin).add(beamEnd).multiplyScalar(.5);
   b.mesh.quaternion.setFromUnitVectors(beamUp,beamDelta.divideScalar(length||1));
   b.mesh.scale.y=length/b.h;
  }
  for(let i=0;i<petals.count;i++){if(!petalFrame)break;const p=petalRest[i],fall=(t*.65+p.phase)%20;temp.position.set(p.x+Math.sin(t*.3+p.phase)*2,p.y-fall,p.z+Math.cos(t*.2+p.phase)*2);temp.rotation.set(t+p.phase,p.phase+t*.2,t*.5);temp.updateMatrix();petals.setMatrixAt(i,temp.matrix);}if(petalFrame)petals.instanceMatrix.needsUpdate=true;
  partner?.update(t,dt,eye);
  for(let i=portals.length-1;i>=0;i--){const p=portals[i];p.age+=dt;const closingAge=p.age>p.charge+p.hold?p.age-p.charge-p.hold:null;if(closingAge!==null&&!p.closing){p.closing=true;onPortalClose(p.fx.group.position);}p.fx.update(t,{age:p.age,closingAge});if(eye?.position)p.fx.group.lookAt(eye.position.x,p.fx.group.position.y,eye.position.z);if(closingAge>=PORTAL_CLOSE_SECONDS&&closingAge!==null){p.fx.dispose();portals.splice(i,1);}}
 }
 return{root,sun,ready,partner,conservatory,renderMain(renderer,eye,draw,options){return staticRanges?staticRanges.wrap(renderer,eye,draw,options):draw();},build(){},update,openPortal,setDoor(id,open){if(id==='access')gateTarget=open?1:0;},setIrrigation(on){irrigation=!!on;equipment?.setIrrigation(irrigation);},setLine(on){janus=on;equipment?.setPowered(on);displays.setState(janus,devices.get('control').done);},adapt(){},markDone(id,done=true){const d=devices.get(id);if(d)d.done=done;if(id==='control')displays.setState(janus,done);},setAvailable(ids){const set=new Set(ids);for(const [id,d]of devices)d.available=set.has(id);},
  stats:()=>({assetProfile:compactAssets?'compact':'full',inspection,relief:relief.report,bassins:bassins.report,verrieres:verrieres.report,pweisIrrigation:{on:irrigation,flow:Math.round(irrigationFlow*100)/100},hfPhoto:{...hfPhoto},deviceVisualWrites:{...deviceVisualWrites},daylight:daylight.stats(),roomObjects:{sites:objects.sites,drawCalls:objects.drawCalls,triangles:objects.triangles},botanicalEquipment:botanicalEquipment.report,janusAnnexes:janusAnnexes.report,residual:residual?.report||{active:false,ready:false},atmosphere:driftFX.stats(),propagationBays:propagationBays.stats,serviceRoofs:serviceRoofs.stats,controlTowerVertices,terracePlinthVertices,gateCrowns,conservatory:conservatory.stats(),botanique:botanics.stats(),oldCultureTriangles,skyline:altitude.stats(),source:'assets/m09/PinkWars_N09_Jardins_Suspendus.blend',triangles:compiledTriangles||compiled?.triangles||0,batches:compiledBatches||compiled?.primitives.length||0,retiredSourceBytes,staticRanges:staticRanges?.stats()||null,downloadBytes,geometrySectors,floors:GARDEN_FLOOR_REPORT,floorTriangles:{...floorTriangles},duskSky:!!skyMap,photoSky,hangingGardens:hanging?.stats(),equipment:equipment?.stats(),bridgeGardens:bridgeGardens.stats(),fittings:fittings.stats(),control:displays.stats(),waterfalls:DATA.plan.waterfalls.length,pools:DATA.plan.pools.length,textureSources:textureSources.stats(),petalsVisible:petalFrame,fallbackWaterReleased:fallbackReleased,patrolDrones:beams.length,wind:webgpu,waterShader:bassins.report.state==='ready'?'PBR hydraulique · normale défilante':webgpu?'TSL → WGSL':'material flow',reunionHero:partner?.hero||null,reunionVisible:!!partner?.visible,partner:partner?.stats()||null,portals:portals.length,physicalGateSigns:gateSigns.length,passageServices:services.stats(),guideRemoved,stairNosingsRemoved,stairInserts:stairNosings.count}),
  dispose(){
   if(disposed)return;disposed=true;relief.dispose();bassins.dispose();verrieres.dispose();botanicalEquipment.dispose();janusAnnexes.dispose();residual?.dispose();conservatory.dispose();botanics.dispose();propagationBays.dispose();driftFX.dispose();root.removeFromParent();
   for(const p of gateSigns)p.userData.dispose?.();
   for(const m of [guardMesh,drainMesh])m.dispose();for(const g of trimGeometries)g.dispose();for(const m of trimMaterials)m.dispose();bridgeGardens.dispose();fittings.dispose();serviceRoofs.dispose();services.dispose();stairNosings.dispose();displays.dispose();equipment?.dispose();hanging?.dispose();altitude.dispose();partner?.dispose();
   for(const p of portals)p.fx.dispose();
   for(const g of ownedGeometry)g.dispose();
   for(const m of materials.values())m.dispose();
   for(const texture of textures)texture.dispose();textureSources.clear();
   if(scene.background===skyMap)scene.background=null;
   if(scene.environment===radiance)scene.environment=null;
   daylight.dispose();sun.removeFromParent();fill.removeFromParent();ambient.removeFromParent();
   skyMap?.dispose();radiance.dispose();foamMap.dispose();cascade.dispose();irrigationCascade.dispose();waterFX?.dispose();
   for(const m of [...falls,...waters])m.geometry.dispose();
   for(const p of mist){p.mesh.geometry.dispose();p.mesh.material.dispose();}
   for(const {beacon}of devices.values())beacon.material.dispose();
   for(const b of beams)b.mesh.geometry.dispose();
   beams[0]?.mesh.material.dispose();
   beaconBase.dispose();beaconLens.dispose();beaconHousing.dispose();
   petals.dispose();petals.geometry.dispose();petals.material.dispose();if(!fallbackReleased)feedGeo.dispose();
  }
 };
}

async function compressedMesh(T,url){
 const response=await fetch(url);if(!response.ok)throw Error('Modèle indisponible : '+url.pathname);return readM09Compiled(T,response,parsePWM);
}
