import {splitM01RenderSectors} from './m01-render-sectors.js';
import {DOTO_CANVAS} from './doto-canvas.js';
import {createM01EnvironmentPass} from './m01-environment-pass.js';
import { extendPaving } from './chapter-horizon.js';
import {createFPSChapter} from './fps-environments.js';
import {createWorldEffects} from './webgpu-world-fx.js';
import {createStairHardware} from './stair-hardware.js';
import {replaceBakedNeonMesh} from './baked-neons.js';
import {createLevelNeons} from './level-neons.js';
import {createGroundOcclusion} from './world-shadows.js';
import {createRlhEnvironment} from './rlh-environment.js';
import {createCircuitSwitch} from './circuit-switch.js';
import {createVesperSystems} from './vesper-systems.js';
import {createPolyHavenLayer} from './polyhaven-level1.js';
import {LEVEL1_MAP,createLevel1Obstacles} from './level1-layout.js';
import {vesperSurface,vesperMeshBlocks,SURFACE_INFO,MESH_INFO,VESPER_ART_SOURCE} from './vesper-01-art-source.js';
import {inflateSync} from './vendor/fflate.module.js';
import {createBoundaryFence} from './boundary-fence.js';
import {liftHeightAt} from './world-layout.js';
import {bevelBox} from './geo.js';
import {LEVEL1_STORY,createLevel1Story,storyMount} from './level1-story.js';
import {installPhotographicSurfaces} from './photographic-surfaces.js';
import {createM01StreetFixtures} from './m01-street-fixtures.js';
import {createM01Dressing} from './m01-dressing.js';
import {createCampaignCeilings} from './m01-ceilings.js?v=amenagement-pieces-v1';
import {removeLegacyFurniture} from './m01-triage-workshop-models.js';
import {createWorkshopArt} from './m01-workshop.js?v=tour-blender-1';
import {createCourtyardArt} from './m01-courtyard.js?v=amenagement-pieces-v1';
import {createArchiveTerminalFactory} from './archive-terminals.js';
import {createMapInfoPanel} from './world-info-panel.js';
import {FENCE_GAPS,m01FenceShotShape,splitM01Fence,stripBakedM01Fence} from './m01-fence-shots.js';

// Independent Blender-built map. The local binary pack retains all authored
// geometry and surfaces; the standalone data is still available as a fallback.
export function createCampaignArt(T,scene,_unused,{quality='auto',photographic=false,webgpu=false,compactGlass=false}={}){
 const root=new T.Group();root.name='VESPER / SECOURS 07 — carte narrative Blender';root.visible=false;scene.add(root);
 const obstacles=createLevel1Obstacles().map(b=>b.fence?m01FenceShotShape(b):b),geometries=[],materials=[],textures=[],screens=[],routes=[],terminalDisplays=[],mountedInfoPanels=[];
 let stage='approach',lastState='',disposed=false,currentObjective=null;
 const ownG=g=>(geometries.push(g),g),ownM=m=>(materials.push(m),m);
 let seed=33207;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 function paintTexture(w,h,paint){const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const context=canvas.getContext('2d');paint(context,w,h);const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;textures.push(map);return{canvas,context,map};}
 const pending=[],loader=new T.TextureLoader(),surfaceReleases=new Set();let loadedMaps=0;
 const fenceBodies=obstacles.filter(b=>b.fence);
 function cutFenceOpenings(g){
  const pos=g.getAttribute('position'),count=pos.count,index=g.index?Array.from(g.index.array):Array.from({length:count},(_,i)=>i),kept=[];
  const inGap=(x,y,z)=>y<1.6&&FENCE_GAPS.some(gap=>gap.axis==='z'?Math.abs(x-gap.fixed)<.7&&z>gap.from-.05&&z<gap.to+.05:Math.abs(z-gap.fixed)<.7&&x>gap.from-.05&&x<gap.to+.05);
  for(let i=0;i<index.length;i+=3){let x=0,y=0,z=0;for(let k=0;k<3;k++){const v=index[i+k];x+=pos.getX(v);y+=pos.getY(v);z+=pos.getZ(v);}if(!inGap(x/3,y/3,z/3))kept.push(index[i],index[i+1],index[i+2]);}
  if(kept.length!==index.length)g.setIndex(kept);
 }
 function surface(name,type){const source=vesperSurface(name,type);if(!source)return null;
  surfaceReleases.add(source.release);
  const release=()=>{if(surfaceReleases.delete(source.release))source.release();};
  let resolve,reject;const wait=new Promise((ok,fail)=>{resolve=ok;reject=fail});pending.push(wait);
  const tex=loader.load(source.url,t=>{release();if(disposed){t.dispose();resolve();return;}if(quality==='low'&&t.image.width>256){const c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').drawImage(t.image,0,0,256,256);t.image=c;t.needsUpdate=true;}loadedMaps++;resolve();},undefined,error=>{release();if(disposed)resolve();else reject(error);});
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=quality==='low'?2:4;if(type==='color')tex.colorSpace=T.SRGBColorSpace;textures.push(tex);return tex;
 }
 const names=['concrete','plaster','brick','road','steel','rust','car-blue','car-cream'];
 const maps={};for(const name of names){const col=surface(name,'color'),height=surface(name,'height'),pbr=surface(name,'surface');maps[name]=ownM(new T.MeshStandardMaterial({color:0xffffff,map:col,bumpMap:height,bumpScale:['rust','brick'].includes(name)?.085:['road','concrete','plaster'].includes(name)?.046:.035,roughnessMap:pbr,metalnessMap:pbr,roughness:1,metalness:1}));}
 maps.dark=ownM(new T.MeshStandardMaterial({color:0x313b3a,map:maps.steel.map,bumpMap:maps.steel.bumpMap,bumpScale:.022,roughness:.72,metalness:.38}));
 maps.white=maps.plaster;maps.bark=ownM(new T.MeshStandardMaterial({color:0x473729,roughness:.98}));
 maps.foliage=ownM(new T.MeshStandardMaterial({color:0xffffff,map:surface('foliage','color'),alphaTest:.42,side:T.DoubleSide,roughness:.98,metalness:0}));
 maps.leaf=maps.foliage;
 maps.glass=ownM(new T.MeshStandardMaterial({color:0x6f827d,roughness:.34,metalness:.18,transparent:true,opacity:.36,side:T.DoubleSide,depthWrite:false}));
 if(compactGlass)maps.glass.forceSinglePass=true;
 maps.amber=ownM(new T.MeshBasicMaterial({color:0xe2a65b,toneMapped:false}));
 // The canonical map can use the locally shipped scans. It never waits for
 // Poly Haven's CDN, and the original embedded maps remain the fallback.
 const photos=photographic?installPhotographicSurfaces(T,{concrete:[maps.concrete,maps.plaster],asphalt:[maps.road],metal:[maps.steel],rust:[maps.rust]},
  {performance:quality==='low',weathered:true}):null;
 if(photos)for(const name of ['concrete','plaster','road','steel','rust']){maps[name].bumpMap=null;maps[name].metalnessMap=null;}
 if(photographic){
  // Quaternius CC0 brick, authored PBR rather than a photo scan. Two metres
  // per tile keeps courses and mortar at a physical scale on the original UVs.
  maps.brick.bumpMap=null;maps.brick.metalnessMap=null;maps.brick.metalness=0;maps.brick.roughness=.94;
  for(const [channel,slot]of [['diff','map'],['orm','roughnessMap'],...(quality==='low'?[]:[['normal','normalMap']])]){
   pending.push(new Promise(resolve=>{
    loader.load('./assets/cc0/m01-brick-'+channel+'_512.jpg',texture=>{
     texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.setScalar(.5);texture.anisotropy=quality==='low'?2:4;
     texture.colorSpace=channel==='diff'?T.SRGBColorSpace:T.NoColorSpace;textures.push(texture);maps.brick[slot]=texture;
     if(channel==='normal')maps.brick.normalScale.set(.36,.36);maps.brick.needsUpdate=true;resolve();
    },undefined,()=>resolve());
   }));
  }
 }
 const computers=createArchiveTerminalFactory(T,{performance:quality==='low'});
 const ready=Promise.all([...pending,computers.ready,...(photos?[photos.done]:[])]);
 const pbr=photos?{start(){},stats:()=>({...photos.stats,source:'Local Poly Haven / CC0'}),dispose:()=>photos.dispose()}:createPolyHavenLayer(T,maps,{quality});
 const dressing=photographic?createM01Dressing(T,root,maps,{performance:quality==='low'}):null;
 const replacedFurniture=new Set();
 for(const [name,bytes,indexBytes] of vesperMeshBlocks()){
  const decoded=inflateSync(bytes);const data=new T.InterleavedBuffer(new Float32Array(decoded.buffer,decoded.byteOffset,decoded.byteLength/4),8),g=ownG(new T.BufferGeometry());
  g.setAttribute('position',new T.InterleavedBufferAttribute(data,3,0));g.setAttribute('normal',new T.InterleavedBufferAttribute(data,3,3));g.setAttribute('uv',new T.InterleavedBufferAttribute(data,2,6));if(indexBytes){const dataIndex=inflateSync(indexBytes);g.setIndex(new T.BufferAttribute(new Uint32Array(dataIndex.buffer,dataIndex.byteOffset,dataIndex.byteLength/4),1));}g.computeBoundingSphere();
  for(const id of removeLegacyFurniture(g,name))replacedFurniture.add(id);
  if(name==='steel')stripBakedM01Fence(g,fenceBodies);
  cutFenceOpenings(g);
  const sectorGeometries=quality==='low'&&name!=='amber'&&!maps[name].transparent?splitM01RenderSectors(T,g):[g];
  if(sectorGeometries[0]!==g){geometries.splice(geometries.indexOf(g),1);g.dispose();}
  for(const [i,sector] of sectorGeometries.entries()){
   if(sector!==g)ownG(sector);
   const mesh=new T.Mesh(sector,maps[name]);mesh.name='Blender / '+name+(sector===g?'':' / secteur '+i);mesh.castShadow=quality!=='low'&&name!=='amber';mesh.receiveShadow=true;root.add(mesh);
  }
 }
 // Rebuild only the steel perimeter as one batch, with real breaks at
 // Caserne 07 and the archives. The warnings and movement logic are unchanged.
 const fencePieces=fenceBodies.flatMap(b=>(splitM01Fence(b)??[b]).flatMap(c=>c.shotParts));
 const railBatch=new T.InstancedMesh(ownG(new T.BoxGeometry(1,1,1)),maps.steel,fencePieces.length),railPose=new T.Object3D();
 for(const [i,p] of fencePieces.entries()){
  railPose.position.set(p.x,p.y+p.height/2,p.z);railPose.scale.set(2*p.hx,p.height,2*p.hz);railPose.updateMatrix();
  railBatch.setMatrixAt(i,railPose.matrix);
 }
 railBatch.name='Vesper / garde-corps et passages';railBatch.castShadow=quality!=='low';railBatch.receiveShadow=true;railBatch.instanceMatrix.needsUpdate=true;root.add(railBatch);
 const continuation=extendPaving(T,maps.road,{radius:220,tile:5,low:quality==='low',y:-.14,drop:.42});
 ownG(continuation.geometry);root.add(continuation);
 const stairDetails=LEVEL1_MAP.stairs.map(s=>createStairHardware(T,root,s,{low:quality==='low',steps:24,railInset:.12,wall:true,materials:{steel:maps.steel,dark:maps.dark}}));
 const rainWater=createWorldEffects(T,{webgpu,low:quality==='low'});
 const puddleMat=rainWater.water({puddle:true,color:0x32484c,skyColor:0x93a5ad,flow:.48,opacity:.49});
 for(const [x,z,sx,sz] of [[-3,47,2.5,1.5],[5,28,2,3],[21,8,2.8,1.8],[-2,64,1.5,2]]){const o=new T.Mesh(ownG(new T.CircleGeometry(1,18)),puddleMat);o.rotation.x=-Math.PI/2;o.position.set(x,.018,z);o.scale.set(sx,sz,1);root.add(o);}
 const boundary=createBoundaryFence(T,root,{material:maps.steel});const bounds=LEVEL1_MAP.bounds;boundary.setPolygon([{x:bounds.minX,z:bounds.minZ},{x:bounds.maxX,z:bounds.minZ},{x:bounds.maxX,z:bounds.maxZ},{x:bounds.minX,z:bounds.maxZ}]);
 // Static rails are already in Blender. Retain the shared proximity warning.
 boundary.root.children[0].visible=false;
 const boxGeo=ownG(new T.BoxGeometry(1,1,1));
 function box(mat,x,y,z,w,h,d,parent=root){const o=new T.Mesh(boxGeo,mat);o.position.set(x,y,z);o.scale.set(w,h,d);o.receiveShadow=true;o.castShadow=quality!=='low';parent.add(o);return o;}
 function shell(mat,x,y,z,w,h,d){const o=new T.Mesh(ownG(bevelBox(w,h,d,.045,1)),mat);o.position.set(x,y,z);o.receiveShadow=true;o.castShadow=quality!=='low';root.add(o);return o;}
 function solid(x,z,w,d,y,height,id){if(obstacles.some(b=>b.campaignTerminal===id))return;obstacles.push({x,z,hx:w/2,hz:d/2,y,height,surface:'metal',campaign:true,campaignTerminal:id});}
 function panel(title,x,y,z,w=2.4,h=1,width=768,height=320,equipment=false){
  // Wall signs and contextual objectives share the validated native 3D
  // Liquid Glass panel; the salvaged computers keep their dedicated screens.
  // Diegetic signage: actual enamel, notices and industrial plates. Only
  // the moving gameplay objective keeps its distinct navigational display.
  if(!equipment && title!=='OBJECTIF'){
   const isOrder=/ORDRE|BALISE/.test(title), isCivic=/VESPER \/ SECOURS|RUE DES|RELAIS DES|RELAIS A3|ESCALIER DE SERVICE|ASCENSEUR DE SERVICE/.test(title);
   const isTechnical=/ALIMENTATION|ATELIER/.test(title);
   const family=isOrder?'occupation':isCivic?'civic':isTechnical?'technical':'resistance';
   const palettes={
    occupation:['#202628','#e8e6df','#ae3534','#5e6260'],
    civic:['#d6d0bd','#273e3d','#a34536','#777467'],
    technical:['#b89a56','#212a2b','#40372b','#74613b'],
    resistance:['#c1b49a','#2c302b','#753c36','#857961']
   };
   const [base,ink,accent,edge]=palettes[family], board=new T.Group();
   board.name='M01 / '+family+' / '+title;board.position.set(x,y,z);root.add(board);
   const paper=family==='resistance', thick=paper ? .006 : .035;
   const backing=ownM(new T.MeshStandardMaterial({color:edge,roughness:.83,metalness:paper?0:.42}));
   const body=new T.Mesh(boxGeo,backing);body.scale.set(w,h,thick);body.position.z=-thick*.5;board.add(body);
   const W=quality==='low'?384:768,H=Math.max(96,Math.round(W*h/w));
   const data=paintTexture(W,H,()=>{}),face=new T.Mesh(ownG(new T.PlaneGeometry(w*.985,h*.97)),ownM(new T.MeshStandardMaterial({map:data.map,roughness:paper ? .99 : .76,metalness:paper?0:.12})));
   face.position.z=.003;face.receiveShadow=true;board.add(face);
   const keySeed=Array.from(title).reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619),2166136261)>>>0;
   function paint(lines,caption=title){
    const c=data.context;let seed=keySeed;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const pad=Math.max(12,H*.11),rows=(Array.isArray(lines)?lines:[String(lines??'')]).filter(Boolean);
    c.fillStyle=base;c.fillRect(0,0,W,H);
    if(family==='occupation'){
     c.fillStyle=accent;c.fillRect(0,0,H*.32,H);
     c.strokeStyle='#e8e6df';c.lineWidth=Math.max(1,H*.018);
     c.beginPath();c.arc(H*.16,H*.24,H*.095,0,Math.PI*2);c.stroke();
     c.beginPath();c.moveTo(H*.10,H*.24);c.lineTo(H*.22,H*.24);c.stroke();
    }else if(family==='civic'){
     c.strokeStyle=accent;c.lineWidth=Math.max(2,H*.026);c.strokeRect(pad*.4,pad*.4,W-pad*.8,H-pad*.8);
     c.fillStyle=accent;c.fillRect(pad,H*.16,H*.07,H*.68);
    }else if(family==='technical'){
     c.fillStyle=ink;for(let j=0;j<W;j+=H*.19){c.beginPath();c.moveTo(j,0);c.lineTo(j+H*.075,0);c.lineTo(j+H*.15,H*.075);c.lineTo(j+H*.075,H*.075);c.fill();}
    }else{
     c.strokeStyle='rgba(75,51,32,.35)';c.lineWidth=2;c.beginPath();c.moveTo(pad,H*.19);c.lineTo(W-pad,H*.19);c.stroke();
    }
    const left=family==='occupation'?H*.42:family==='civic'?pad+H*.14:pad;
    const maxW=W-left-pad;
    c.textAlign='left';c.textBaseline='middle';c.fillStyle=ink;
    c.font=(paper?'700 ':'900 ')+Math.max(13,Math.floor(H*(rows.length>2 ? .20 : .29)))+'px '+(paper?'Georgia,serif':'Arial,sans-serif');
    c.fillText(caption,left,H*.31,maxW);
    const lineStep=Math.min(H*.19,H*.45/Math.max(1,rows.length));
    c.font='600 '+Math.max(10,Math.floor(lineStep*.78))+'px '+(paper?'Georgia,serif':'Arial,sans-serif');
    rows.forEach((line,i)=>c.fillText(String(line),left,H*.54+i*lineStep,maxW));
    // Real mounting screws, oxidised corners and irregular print loss, baked
    // into the same texture; no extra particles or per-frame uploads.
    if(!paper)for(const sx of [pad*.42,W-pad*.42])for(const sy of [pad*.42,H-pad*.42]){
     c.fillStyle='#6c665a';c.beginPath();c.arc(sx,sy,Math.max(2,H*.018),0,Math.PI*2);c.fill();
     c.strokeStyle='#34332e';c.lineWidth=1;c.beginPath();c.moveTo(sx-2,sy+1);c.lineTo(sx+2,sy-1);c.stroke();
    }
    for(let i=0;i<Math.round(W*H/420);i++){
     const xx=random()*W,yy=random()*H;const nearEdge=Math.min(xx,W-xx,yy,H-yy)<pad*.7;
     c.fillStyle=nearEdge?'rgba(50,38,24,.20)':'rgba(55,43,31,.045)';
     c.fillRect(xx,yy,1+random()*(nearEdge?5:2),1+random()*2);
    }
    data.map.needsUpdate=true;
   }
   paint([],title);
   const display={mesh:board,paint};screens.push(display);return display;
  }
  if(!equipment){
   const board=createMapInfoPanel(T,{title,subtitle:'VESPER / MÉMOIRE LOCALE',sector:'VESPER / SECTEUR 07',width:w,height:h,low:quality==='low',accent:title.includes('ORDRE')?'#60e5ff':'#ff4fac'});
   board.position.set(x,y,z);root.add(board);mountedInfoPanels.push(board);
   const display={mesh:board,paint(lines,caption=title){
    const content=Array.isArray(lines)?lines:[String(lines??'')];
    board.userData.setContent({title:caption,subtitle:content.filter(Boolean).join(' · ').slice(0,240)});
   }};
   screens.push(display);return display;
  }
  const data=paintTexture(width,height,()=>{}),mesh=new T.Mesh(ownG(new T.PlaneGeometry(w,h)),ownM(new T.MeshBasicMaterial({map:data.map,toneMapped:false})));mesh.position.set(x,y,z);root.add(mesh);
  const s={mesh,paint(lines,caption=title){const c=data.context;c.fillStyle='#071918';c.fillRect(0,0,width,height);c.fillStyle='#dbb073';c.fillRect(14,16,5,height-32);c.font='600 25px '+DOTO_CANVAS;c.fillText(caption,33,42,width-60);lines.forEach((line,i)=>{c.fillStyle=i===0?'#eef0df':'#b5d0c6';c.font='650 22px '+DOTO_CANVAS;c.fillText(line,33,83+i*39,width-60);});if(equipment){c.strokeStyle='#345953';c.lineWidth=2;c.strokeRect(8,8,width-16,height-16);c.fillStyle='#77968c';c.font='650 15px '+DOTO_CANVAS;c.fillText('VESPER  /  MÉMOIRE LOCALE  /  LIAISON PHYSIQUE',33,height-23);for(let j=0;j<7;j++){c.fillStyle=j<4?'#658c7d':'#253e39';c.fillRect(width-116+j*11,height-34,6,13);}}data.map.needsUpdate=true;}};screens.push(s);return s;
 }
 function terminal(x,y,z,id){
  const computer=computers.create(root,{x,y,z,id});solid(x,z,2.6,.6,y,1.93,id);
  const display=panel('MÉMOIRE HUMAINE / HORS RÉSEAU',0,0,0,computer.width,computer.height,768,320,true);
  computer.display.add(display.mesh);display.mesh.position.set(0,.018,computer.z);
  display.mesh.material.color.setScalar(.72);terminalDisplays.push(display.mesh);
  return display;
 }
 shell(computers.materials.paint,-6,1.05,61.65,1.65,2.1,.6);solid(-6,61.65,1.65,.6,0,2.1,'power');
 const powerSwitch=createCircuitSwitch(T,root,{x:-6,y:.72,z:61.98,scale:.85,materials:computers.materials});
 const power=panel('ALIMENTATION / CIRCUIT ISOLÉ',-6,1.68,61.97,1.42,.55);
 const archive=terminal(0,0,54.45,'archive'),exit=terminal(18,4.8,-44.55,'exit');
 const systems=createVesperSystems(T,root,maps,{quality,terminalMaterials:computers.materials});obstacles.push(...systems.colliders);
 const story=createLevel1Story(T,root,maps,{quality});obstacles.push(...story.colliders);
 const rlh=createRlhEnvironment(T,root,maps,{performance:quality==='low',equipment:computers.materials});obstacles.push(...rlh.colliders);
 const courtyard=createCourtyardArt(T,root,maps,{quality,replacedFurniture});obstacles.push(...courtyard.colliders);
 const ceilings=createCampaignCeilings(T,root,maps,{quality});
 const street=createM01StreetFixtures(T,root,maps,{low:quality==='low'});
 const workshop=createWorkshopArt(T,root,maps,{quality,equipment:computers.materials,replacedFurniture});
 for(const beat of LEVEL1_STORY.beats){
  const {x,y,z,w,h,yaw}=storyMount(beat.id);
  const title=({secours:'SECOURS 07',evacuation:'ÉVACUATION SUSPENDUE',resistance:'RESTER HORS LIGNE',occupation:'CONTRÔLE ORDRE'})[beat.id];
  const plaque=createMapInfoPanel(T,{title,subtitle:beat.lines[0],sector:'VESPER 07',width:w-.02,height:h-.02,style:'physical',wear:.46,low:quality==='low'});
  plaque.position.set(x+Math.sin(yaw)*.026,y,z+Math.cos(yaw)*.026);plaque.rotation.y=yaw;root.add(plaque);mountedInfoPanels.push(plaque);
 }
 const investigation=terminal(-21,0,19.45,'investigation'),sabotage=terminal(5,0,-8.55,'sabotage');
 panel('ATELIER / MÉMOIRE LOCALE',-21,2.8,19.60,3.1,.55).paint(['ARCHIVES HUMAINES · RÉSEAU ISOLÉ']);
 panel('ORDRE / BALISE DE SURVEILLANCE',5,2.8,-8.4,3.1,.55).paint(['COUPURE MANUELLE · CIRCUIT HAUTE TENSION']);
 panel('VESPER / SECOURS 07',0,4.9,70.31,6,.72).paint(['ANNEXE DES ARCHIVES · ACCÈS MANUEL']);
 panel('RUE DES ÉVACUATIONS',9,3.3,22,5,.8).paint(['RELAIS NORD ↑ · ORDRE CONTRÔLE LA RUE']);
 // The choice of route is signed at ground level, not after climbing.
 // Plate mounts sit against the existing staircase rail and lift pier.
 panel('ESCALIER DE SERVICE',20.68,1.02,-17.963,1.04,.34).paint(['↑  RELAIS A3']);
 panel('ASCENSEUR DE SERVICE',26,1.52,-40.792,1.08,.35).paint(['→  RELAIS A3']);
 panel('RELAIS A3',18,5.63,-49.905,1.32,.37).paint(['ARCHIVES VÉGÉTALES']);
 // Route studs are physically fixed to the ground; no additional permanent HUD.
 const routeMat=ownM(new T.MeshBasicMaterial({color:0xdab66b,toneMapped:false}));
 for(let i=1;i<LEVEL1_MAP.route.length;i++){const a=LEVEL1_MAP.route[i-1],b=LEVEL1_MAP.route[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2.6);for(let k=0;k<n;k++){const t=k/n,o=box(routeMat,a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t+.025,a[1]+(b[1]-a[1])*t,.10,.02,.26);routes.push({o,archive:a[1]<=63&&b[1]>=47,north:b[1]<=47});}}
 const environmentPass=createM01EnvironmentPass(T,root,maps,LEVEL1_MAP,obstacles,{low:quality==='low'});
 obstacles.push(...environmentPass.colliders);
 const contactOcclusion=createGroundOcclusion(T,root,obstacles,{compact:quality==='low'});
 const marker=new T.Mesh(ownG(new T.OctahedronGeometry(.10)),routeMat);root.add(marker);
 const objective=panel('OBJECTIF',0,2.6,55,2.5,.58,768,160);
 const carriage=new T.Group();root.add(carriage);const lift=LEVEL1_MAP.lifts[0];
 box(maps.steel,lift.x,-.10,lift.z,6,.20,6,carriage);
 for(const side of [-1,1]){box(maps.steel,lift.x+side*2.92,.55,lift.z,.10,1.1,6,carriage);box(maps.amber,lift.x+side*2.9,1.07,lift.z,.045,.07,5.9,carriage);}
 const neons=createLevelNeons(T,root,{low:quality==='low',metal:maps.steel,back:maps.dark,materials:[maps.amber]});const bakedAmber=root.getObjectByName('Blender / amber');if(bakedAmber)replaceBakedNeonMesh(bakedAmber,neons);neons.meshes();neons.build();
 const fpsChapter=createFPSChapter(T,root,{chapter:'m01',obstacles,areas:LEVEL1_MAP.buildings.map(([x,z,w,d,h],i)=>({id:String(i),label:'QUARTIER / BÂTIMENT '+String(i+1).padStart(2,'0'),x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2,roof:h})),low:quality==='low',webgpu,details:true});
 function updateLift(time){if(root.visible)carriage.position.y=liftHeightAt(lift,time);}
 function update(game,time=0){const s=game?.campaign;if(!s||!root.visible)return;stage=s.stage;currentObjective=s.objective;rainWater.update(time);fpsChapter.update(time,1/60,{x:game.player.x,y:(game.player.elevation||0)+1.65,z:game.player.z});story.update(game);systems.update(game,time);courtyard.update(game);workshop.update(game);rlh.update(game);powerSwitch.setState(!['approach','power'].includes(stage));updateLift(game.time);boundary.update({...game.player,y:game.player.elevation+1.65},.55,1.2);
  const key=[stage,s.sibling,s.objective?.id,...s.archive].join('|');if(key!==lastState){lastState=key;const powered=!['approach','power'].includes(stage);computers.setPowered(powered);for(const screen of terminalDisplays)screen.material.color.setScalar(powered?.72:.30);investigation.mesh.material.color.setScalar(s.workshopReleased?.72:.20);
   power.paint(stage==='approach'?['DÉPARTS NON ISOLÉS','CONVOI / AILE TECHNIQUE']:stage==='power'?['Courant coupé. Réarmer le circuit.','F / clic du stick libre : interagir']:['CIRCUIT LOCAL : ACTIF','Réseau ORDRE : DÉCONNECTÉ']);
   archive.paint(['approach','power'].includes(stage)?['Mémoire hors tension.','Boîtier de secours à gauche.']:stage==='archive'?['Journal humain retrouvé.','F / clic du stick libre : lire']:s.archive);
   exit.paint(stage==='complete'?[`Passage de ${s.sibling} confirmé.`,'DESTINATION : ARCHIVES VÉGÉTALES','NIVEAU 1 TERMINÉ']:[`Trace de ${s.sibling} enregistrée.`,'F / clic du stick libre : consulter']);
   investigation.paint(!s.workshopReleased?['ALIMENTATION LOCALE COUPÉE','Réarmer le circuit dans l’atelier ouest.']:s.investigationRead?[`MESSAGE HUMAIN : ${s.sibling}`,'La balise d’ORDRE verrouille le relais.','Coupe-la dans la rue au nord-est.']:['Un journal a survécu dans cet atelier.','F / clic du stick libre : consulter']);
   sabotage.paint(s.sabotaged?['BALISE : HORS SERVICE','La voie du relais est ouverte.']:['SURVEILLANCE ORDRE : ACTIVE','F / clic du stick libre : saboter'],'BALISE ORDRE / COUPURE MANUELLE');
   for(const r of routes)r.o.visible=stage==='archive'?r.archive:['crossing','exit'].includes(stage)?r.north:false;
   objective.mesh.visible=false;
   if(s.objective){const p=s.objective.position;objective.mesh.position.set(p.x,p.y+2.7,p.z+.22);objective.paint(['F / CLIC STICK LIBRE'],s.objective.label);}
  }
  marker.visible=false; // existing physical terminals and switches are the mission affordance
 }
 function setVisible(enabled){root.visible=!!enabled;lastState='';if(enabled)pbr.start();}
 function stats(){return{environmentPass:environmentPass.stats(),fps:fpsChapter.stats(),neons:neons.stats(),visible:root.visible,contactOcclusion:contactOcclusion.stats(),courtyard:courtyard.stats(),workshop:workshop.stats(),ceilings:ceilings.stats(),street:street.stats,rlh:rlh.stats(),computers:computers.stats(),systems:systems.stats(),story:story.stats(),stage,objective:currentObjective?.id||null,colliders:obstacles.length,terminals:5,revision:MESH_INFO.revision,ruinedInteriors:MESH_INFO.hollowBuildings,rustedVehicles:MESH_INFO.rustedVehicles,foliage:MESH_INFO.foliage,surfaceFamilies:Object.keys(SURFACE_INFO).length,loadedMaps,textureResolution:quality==='low'?256:512,geometrySource:MESH_INFO.tool,assetSource:VESPER_ART_SOURCE,triangles:MESH_INFO.triangles,staticBatches:MESH_INFO.batches,footprint:{...LEVEL1_MAP.bounds},ceiling:5.7,independentMap:true,buildings:LEVEL1_MAP.buildings.length,lifts:1,stairs:1,encounters:3,boundary:boundary.stats(),pbr:pbr.stats()};}
 function dispose(){if(disposed)return;disposed=true;for(const release of surfaceReleases)release();surfaceReleases.clear();rainWater.dispose();environmentPass.dispose();fpsChapter.dispose();stairDetails.forEach(s=>s.dispose());neons.dispose();contactOcclusion.dispose();pbr.dispose();powerSwitch.dispose();computers.dispose();street.dispose();dressing?.dispose();boundary.dispose();railBatch.dispose();story.dispose();systems.dispose();courtyard.dispose();workshop.dispose();ceilings.dispose();rlh.dispose();scene.remove(root);for(const g of geometries)g.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();for(const board of mountedInfoPanels)board.userData.dispose?.();root.clear();}

 return{root,obstacles,update,setVisible,stats,dispose,updateLift,ready,materials:maps,dressing};
}
