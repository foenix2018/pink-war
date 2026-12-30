import {mountMapProbe,animateMapProbe} from './patrol-s19-visual.js';
import {prepareN13Residual} from './m13-residual-authored.js?v=1';
import {attachM13FitoutsBlender} from './m13-fitouts-blender.js?v=1';
import {createM13PhotoKit,skipObsoleteRockSamples} from './m13-hf-surfaces.js?v=1';
import {registerCampaignFixture} from './campaign-optics.js?v=1';
import {createTechnicalFloorKit,isTechnicalRoom,technicalBounds} from './campaign-technical-floor.js?v=1';
import {cutJanusRect} from './m08-junctions.js';
import {createGeologicalSurface} from './pw-geologic-surface.js?v=2';
import {createNeriticSurface} from './neritic-surface.js?v=pw-water-2';
import {createM13QuarantineEquipment,isM13QuarantineEquipment} from './m13-quarantine-equipment.js?v=hf-v1';
import {createM13TruthEquipment,isM13TruthEquipment} from './m13-truth-equipment.js';
import {createM13TruthShelter} from './m13-truth-shelter.js';
import {createM13ControlCore} from './m13-control-core.js';
import {createM13TruthChamber} from './m13-truth-chamber.js';
import {createStaseCare,isStaseDesk} from './m13-stase-care.js?v=hf-v1';
import {createM13ArchiveControls,isM13ArchiveControl} from './m13-archive-controls.js';
import {createM13DoorController,mountM13Doors} from './m13-motor-doors.js';
import {tuckRockBelowWalkways} from './m13-rock-clearance.js';
import {createM13Transfer,isM13TransferFixture} from './m13-transfer.js';
import {createM13BioShadows} from './m13-bio-shadows.js';
import {createM13BioService,BIO_SERVICE_BAYS} from './m13-bio-service.js';
import {createM13BioEquipment,isM13BioEquipment} from './m13-bio-equipment.js';
import {createM13BioPortal} from './m13-bio-portal.js';
import {createM13WatchPosts} from './m13-watch-posts.js';
import {WATCH_POSTS} from './m13-watch-posts-plan.js';
import {createM13Checkpoint} from './m13-checkpoint.js';
import {campaignInstanceSectors} from './campaign-render-sectors.js';
import {automaticStage} from './campaign-zone-progression.js';
import {m13BaseRailFixtures} from './infrastructure-shot-collisions.js';
import {createM13ArchivePost,isM13ArchivePost} from './m13-archive-poste.js';
import {createM13ArchiveWiring} from './m13-archive-wiring.js';
import {attachM13EverydayObjects,planM13EverydayObjects} from './m13-room-objects.js';
import {attachExhaust} from './m13-extractor-condensation.js';
import {createM13Archives} from './m13-archives.js';
import {attachM13VaultPortal} from './m13-archive-vault-arch.js';
import {attachM13AnnexPlinths} from './m13-annex-plinths.js';
import {renderM13AnnexShelters} from './m13-annex-shelters.js';
import {attachLabEnvelopes} from './m13-room-envelopes.js';
import {applyExteriorAtmosphere,gradeExteriorRock} from './campaign-exterior-profiles.js?v=1';
import {createCivicBlock} from './m13-civic-block.js?v=m13-rue-blender-1-hf-v1';
import {MASSIF_SKY,massifRidgeGeometry,sculptMassifOutcrop,distantMassifHeight,paintMassifDepth} from './m13-massif-depth.js?v=cretes-1';
import {roomThreshold,annexFascia,labCeilingFixtures} from './m13-mounted-signs.js';
import {renderContainment} from './m13-containment.js';
import {LAB_FLOOR_BY_AREA,M13_FLOOR_MATERIALS,partitionM13Floors} from './m13-floor-spec.js';
import {auditRenderedArchitecture} from './campaign-architecture-audit.js';
import {renderCampaignSpaces} from './campaign-space-render.js';
import {railDetail,pipeDetail,renderInfrastructure} from './infrastructure-detail.js';
import {createMapInfoPanel} from './world-info-panel.js';
import {dressServiceEquipment,dressServerRack} from './late-service-equipment.js';
import {dressMechanical} from './mechanical-props.js';
import {coverGeometry,coverDetail,facadeTrim} from './late-chapter-architecture.js';
import {createObjectiveStation,tickObjectiveStations} from './physical-objectives.js';
import {createHeroPartnerActor} from './hero-partner-actor.js';
import * as L from './m13-layout.js';
// AEGIS nocturnal siege — authored mobile art kit, instanced solids and texture atlases.
export function createM13Art(T,scene,{quality='normal',webgpu=false,characterId='ghju',mobile=false,spatialBudget=false,loadHeroTexture,doors=null}={}){
 const low=quality==='low',compact=low||mobile,root=new T.Group();root.name='M13 — ORDRE BIO-LAB';scene.add(root);
 const photoKit=createM13PhotoKit(T,{compact});
 const civic=createCivicBlock(T,root,{low:compact,photoKit});
 scene.background=new T.Color(0x151c33);scene.fog=new T.FogExp2(0x202940,.0042);applyExteriorAtmosphere(T,scene,13);
 let photoSky=false, skyMap=null, skyDome=null, disposed=false;
 const skyTask=new T.TextureLoader().loadAsync(new URL(MASSIF_SKY,import.meta.url).href).then(tex=>{
  if(disposed){tex.dispose();return;}
  photoSky=true;skyMap=tex;tex.colorSpace=T.SRGBColorSpace;
  if(webgpu){
   const g=new T.SphereGeometry(1600,32,16), uv=g.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
   skyDome=new T.Mesh(g,new T.MeshBasicMaterial({map:tex,side:T.BackSide,depthWrite:false,fog:false,toneMapped:false}));
   skyDome.renderOrder=-1000;skyDome.frustumCulled=false;skyDome.userData.noWorldShadow=true;skyDome.rotation.y=-.83;scene.add(skyDome);applyExteriorAtmosphere(T,scene,13,{sky:skyDome,photo:true});
  }else{
   tex.mapping=T.EquirectangularReflectionMapping;scene.background=tex;scene.backgroundRotation.y=-.83;applyExteriorAtmosphere(T,scene,13,{photo:true});
  }
 }).catch(()=>{});
 const ridge=new T.Mesh(massifRidgeGeometry(T,{low:compact}),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false,toneMapped:false}));
 ridge.name='BIO-LAB / crêtes rocheuses intermédiaires';ridge.userData.noWorldShadow=true;root.add(ridge);
 const sun=new T.DirectionalLight(0x99b9e7,1.4);sun.position.set(-80,110,-75);scene.add(sun,new T.HemisphereLight(0x9bbde5,0x38332d,1.28));
 let seed=213;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const mats={},geo={},batch=new Map(),textures=[],markers=new Map(),gens=new Map(),falls=[],fires=[],beacons=[],civil=[];let shieldDome=null,orbA=null,orbB=null,radio=null;
 // Tileable authored surface maps: independent albedo, roughness and tangent-space normal.
 const surfaceSets={},scanReadiness=[];
 let scanLoaded=0,scanFailed=0;
 const loader=new T.TextureLoader();
 const scans={concrete:['ligne9/l9-concrete_wall_006','nor','512'],steel:['ligne9/l9-metal_plate','nor','512'],road:['cc0/asphalt_03','normal',compact?'512':'1k'],grate:['ligne9/l9-rusty_metal_grid','nor','512'],labTile:['ligne9/l9-long_white_tiles','nor','512'],archiveFloor:['cc0/concrete_floor','normal','512'],isolationFloor:['ligne9/l9-anti_skid_tiles','nor','512'],terrainRock:['cc0-m13/rocky_terrain','nor','512']};
 function surface(kind){if(surfaceSets[kind])return surfaceSets[kind];const scan=scans[kind];if(scan){const [stem,nor,res]=scan;const load=(channel,color=false)=>{let complete;scanReadiness.push(new Promise(resolve=>{complete=resolve;}));const t=loader.load('./assets/'+stem+'_'+channel+'_'+res+'.jpg',()=>{scanLoaded++;complete();},undefined,()=>{scanFailed++;complete();console.warn('M13 scan indisponible',stem,channel);});t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=compact?2:4;t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;textures.push(t);return t;};return surfaceSets[kind]={map:load('diff',true),normalMap:compact&&['labTile','archiveFloor','isolationFloor','terrainRock'].includes(kind)?null:load(nor),roughnessMap:load('rough')};}const N=compact?512:1024,H=new Float32Array(N*N),R=new Float32Array(N*N),base=new Float32Array(N*N),pi=Math.PI*2;
  const sample=(x,y)=>H[((y+N)%N)*N+(x+N)%N];const hash=(x,y,k)=>{let n=Math.imul(x+37*k,374761393)+Math.imul(y+71*k,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};const noise=(u,v,f,k)=>{const x=u*f,y=v*f,a=Math.floor(x),b=Math.floor(y),dx=x-a,dy=y-b,tx=dx*dx*(3-2*dx),ty=dy*dy*(3-2*dy),h=(i,j)=>hash((i%f+f)%f,(j%f+f)%f,k);return (h(a,b)*(1-tx)+h(a+1,b)*tx)*(1-ty)+(h(a,b+1)*(1-tx)+h(a+1,b+1)*tx)*ty;};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,u=x/N,v=y/N,grain=rnd()-.5,stain=Math.sin(pi*(u*3+v))*Math.cos(pi*(v*2-u)),mottle=Math.sin(pi*(u*9+v*5))*Math.sin(pi*(v*7-u*2)),wet=Math.max(0,stain*.7+mottle*.3-.12);
   let h=grain*.18+mottle*.13+stain*.1,c=150+grain*26+mottle*17+stain*21,rough=.8;
   if(kind==='road'){h=grain*.34+mottle*.13;c=92+grain*38+mottle*10-stain*12;rough=.78-wet*.44;}
   if(kind==='steel'){h=grain*.08+Math.sin(pi*u*55)*.037;c=174+grain*14+Math.sin(pi*u*55)*7+stain*15;rough=.55-wet*.2;}
   if(kind==='concrete'){const seam=Math.min(u,1-u,v,1-v)<.007?1:0;const crack=Math.abs(Math.sin(pi*(u*2+v*.98))+.16*Math.sin(pi*v*13))<.017&&stain>.12?1:0;h-=seam*.3+crack*.15;c-=seam*24+crack*24;rough=.86-wet*.22;}
   if(kind==='grate'){const gx=Math.min((u*8)%1,1-(u*8)%1),gy=Math.min((v*8)%1,1-(v*8)%1),rib=(gx<.095||gy<.095);h=rib?.34:-.28;c=rib?178:53;rough=rib?.54:.85;}
   if(kind==='rock'){h=grain*.25+mottle*.35+stain*.28;c=115+grain*25+mottle*26+stain*24;rough=.92-wet*.22;}
   const macro=noise(u,v,4,5),med=noise(u,v,16,7),fine=noise(u,v,64,9),micro=noise(u,v,128,11),run=noise(u,(v*.25)%1,32,13);
   if(kind==='concrete'){const pits=fine>.78?.24:0,streak=Math.max(0,run-.55)*2;c=122+(macro-.5)*66+(med-.5)*40+(fine-.5)*28-streak*43-pits*70;h=(med-.5)*.33+(micro-.5)*.24-pits;rough=.87-streak*.22;const seam=Math.min(u,1-u,v,1-v)<.006;if(seam){c*=.48;h-=.27;}}
   if(kind==='steel'){const panel=Math.min(u,1-u,v,1-v)<.012,brushing=Math.sin(u*N*.63)*.023,oxidation=Math.max(0,macro+med*.35-.82);c=145+(macro-.5)*45+(med-.5)*19+brushing*180-oxidation*130;h=(fine-.5)*.08+brushing-(panel?.13:0);rough=.38+oxidation*.64+(fine-.5)*.08;if(panel)c*=.45;}
   if(kind==='road'){const aggregate=Math.pow(fine,2),puddle=macro>.65&&med>.4;c=66+aggregate*68+(micro-.5)*26+(med-.5)*36-(puddle?20:0);h=(fine-.5)*.42+(micro-.5)*.26;rough=puddle?.19:.83;}
   if(kind==='rock'){const layers=Math.sin((v+med*.13)*Math.PI*18),cleft=Math.max(0,.25-med)*1.6;c=83+(macro-.5)*90+(fine-.5)*50+layers*18-cleft*55;h=(macro-.5)*.7+(med-.5)*.5+layers*.20+(micro-.5)*.17;rough=.9-cleft*.25;}
   H[i]=h;R[i]=Math.max(.12,Math.min(.98,rough));base[i]=Math.max(22,Math.min(225,kind==='grate'?c:(c*.76+({road:85,concrete:124,steel:145,rock:99}[kind]||130)*.24)));
  }
  function map(mode){const c=document.createElement('canvas');c.width=c.height=N;const ctx=c.getContext('2d'),im=ctx.createImageData(N,N);
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,k=i*4;let red,green,blue;if(mode==='normal'){const dx=(sample(x+1,y)-sample(x-1,y))*.9,dy=(sample(x,y+1)-sample(x,y-1))*.9,len=Math.hypot(dx,dy,1);red=128-dx/len*127;green=128+dy/len*127;blue=128+127/len;}else if(mode==='rough'){red=green=blue=R[i]*255;}else{red=base[i];green=base[i]*(kind==='rock'?.99:1);blue=base[i]*(kind==='steel'?1.055:1.02);}im.data[k]=red;im.data[k+1]=green;im.data[k+2]=blue;im.data[k+3]=255;}ctx.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=compact?2:4;if(mode==='color')t.colorSpace=T.SRGBColorSpace;textures.push(t);return t;}
  return surfaceSets[kind]={map:map('color'),normalMap:map('normal'),roughnessMap:map('rough')};
 }
 const concrete=surface('concrete'),steel=surface('steel'),asphalt=surface('road');
 const skippedRockTexels=skipObsoleteRockSamples(rnd,compact),grate=surface('grate');
 function mat(n,c,r=.75,m=.1,t=null){return mats[n]=new T.MeshStandardMaterial({color:c,roughness:t?1:r,metalness:m,...(t||{}),normalScale:new T.Vector2(m>.45?.42:n==='rock'?.72:.58,m>.45?.42:n==='rock'?.72:.58)});}
 mat('concrete',0xb1b8c4,.83,.04,concrete);mat('rock',0x66717e,.98,.02);mat('steel',0xaab9ca,.42,.67,steel);mat('dark',0x536272,.66,.3,steel);mat('road',0xadb3be,.58,.025,asphalt);mat('grate',0x99a9ba,.65,.65,grate);mat('rust',0x835542,.84,.2,steel);mat('gold',0xc49a4e,.49,.45);mat('white',0xd2d9e1,.64);mat('paint',0xb1c6d2,.62,.05);mat('fabric',0xaaa99c,.9);mat('leaf',0x2c493e,.94);mat('leaf2',0x203e34,.95);mat('rubber',0x191c23,.9);mat('glass',0x33687e,.18,.025);mat('water',0x265575,.22,.015);mat('ceramic',0xd4e3e7,.66,0);mat('redPaint',0x7d2539,.54,.48,steel);mat('yellowPaint',0xd7a23e,.52,.30,steel);mat('copper',0x89694a,.38,.78,steel);mat('polymer',0x293d4b,.75,.07);mat('puddle',0x435365,.18,.015);
 const labTile=surface('labTile'),archiveFloor=surface('archiveFloor'),isolationFloor=surface('isolationFloor');
 mat('wornFloor',0x8390a0,.92,.01,archiveFloor);mat('labTile',0xa5bacd,.83,.02,labTile);
 mat('archiveFloor',0xb7a49f,.95,.01,archiveFloor);mat('isolationFloor',0x748e9c,.91,.01,isolationFloor);
 mat('serviceFloor',0x91a1ac,.85,.31,steel);mat('terrainRock',0x7d8992,.93,.01);
 for(const [n,c] of [['pink',0xff278c],['blue',0x50cfff],['red',0xff423e],['warm',0xffb56a],['green',0x74ffb7],['violet',0xb880ff]])mats[n]=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.65,roughness:.24,metalness:0,toneMapped:false});
 gradeExteriorRock(T,13,mats.rock,mats.rockDark,mats.wetRock);
 const geology=createGeologicalSurface(T,13,{compact});textures.push(geology.texture);
 geology.bind(mats.rock);geology.bind(mats.rockDark);geology.bind(mats.terrainRock);geology.bind(mats.wetRock,{wet:true});
 geo.box=new T.BoxGeometry(1,1,1);geo.cyl=new T.CylinderGeometry(1,1,1,compact?10:12);geo.rock=sculptMassifOutcrop(T,compact);geo.leaf=new T.IcosahedronGeometry(1,0);geo.needles=new T.ConeGeometry(1,1,7);geo.sphere=new T.SphereGeometry(1,12,8);
 const tmp=new T.Object3D();function push(g,m){const key=g+'|'+m+'|'+Math.floor(tmp.position.x/96)+'|'+Math.floor(tmp.position.z/96);if(!batch.has(key))batch.set(key,[]);tmp.updateMatrix();batch.get(key).push(tmp.matrix.clone());}
 function inst(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);push(g,m);}
 const rockCeilings=[...L.DECKS,...L.ANNEXES,...L.RAMPS];
 const undercroftRock=(x,y,z,sx,sy,sz)=>inst('rock','rock',x,tuckRockBelowWalkways({x,y,z,sx,sy,sz},rockCeilings),z,sx,sy,sz);
 const box=(x,y,z,w,h,d,m='steel',ry=0)=>{let g='box';if(['concrete','rock','road','grate','steel','dark'].includes(m)&&Math.max(w,h,d)>5){const bucket=n=>{const k=Math.max(1,Math.round(n/2.5));return k<=4?k:Math.round(k/3)*3;};const W=bucket(w),H=bucket(h),D=bucket(d);g='boxUV-'+W+'-'+H+'-'+D;if(!geo[g]){const b=new T.BoxGeometry(1,1,1),uv=b.attributes.uv;for(let i=0;i<uv.count;i++){const f=Math.floor(i/4),u=f<2?D:W,v=f<2?H:f<4?D:H;uv.setXY(i,uv.getX(i)*u,uv.getY(i)*v);}geo[g]=b;}}inst(g,m,x,y,z,w,h,d,0,ry,0);};
 const cyl=(x,y,z,r,h,m='steel')=>inst('cyl',m,x,y,z,r,h,r);
 function beam(a,b,w=.12,m='steel',g='box'){let av=new T.Vector3(...a),bv=new T.Vector3(...b),d=bv.clone().sub(av);if(d.length()<.001)return;tmp.position.copy(av.add(bv).multiplyScalar(.5));tmp.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());tmp.scale.set(w,d.length(),w);push(g,m);}
 function mesh(g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);root.add(o);return o;}
 // Diegetic signs: distinct faction emblems, condensed readable labels, small technical metadata.
 // Preserve authored wording, pose and scale; the common physical sign renderer owns the design.
 function sign(text,x,y,z,w=4,h=1,color='#a7e8ff',opts={}){
  const scope=opts.faction==='ordre'?'ORDRE / SECTEUR 13':opts.faction==='aegis'?'AEGIS / SECTEUR 13':/ORDRE|HELIX|JANUS/i.test(text)?'INFRASTRUCTURE / SECTEUR 13':'VESPER / SECTEUR 13';
  const board=createMapInfoPanel(T,{title:String(text),subtitle:opts.sub||'',sector:scope,width:w,height:h,low:compact,style:'physical',wear:.40});
  board.position.set(x,y,z);board.rotation.y=opts.yaw||0;root.add(board);board.traverse(o=>{if(o.isMesh&&o.material?.map)textures.push(o.material.map);});return board;
 }
 let mountedSignCount=0,ceilingFixtureCount=0;
 function mounted(p){
  const b=createMapInfoPanel(T,{title:p.title,subtitle:p.sub,sector:'COMPLEXE / M13',width:p.w,height:p.h,family:p.family,low:compact,style:'physical',wear:.26});
  b.position.set(p.x,p.y,p.z);b.rotation.y=p.yaw||0;root.add(b);mountedSignCount++;
  b.traverse(o=>{const m=o.material;if(!m?.map)return;m.side=T.FrontSide;m.emissiveMap=m.map;m.emissive.setHex(0xffffff);m.emissiveIntensity=.33;textures.push(m.map);});
 }
 const mount=(p)=>box(p.x,p.y,p.z,p.w,p.h,p.d,'steel',p.yaw||0);
 const lightSources=[],lightPool=Array.from({length:compact?3:5},()=>{const l=new T.PointLight(0xffffff,0,20,2);root.add(l);return l;});function light(x,y,z,color,energy=18,range=18){const l={position:new T.Vector3(x,y,z),color,intensity:energy,distance:range};lightSources.push(l);return l;}let lastLight=-10;function updateLights(t,p){if(t-lastLight>.18||t<lastLight){lastLight=t;const x=p?.x??-103,y=(p?.elevation??4)+1.5,z=p?.z??76;const selected=lightSources.map(l=>({l,d:Math.hypot(l.position.x-x,l.position.y-y,l.position.z-z)})).filter(a=>a.d<a.l.distance+12).sort((a,b)=>a.d-b.d).slice(0,lightPool.length);lightPool.forEach((l,i)=>{const a=selected[i]?.l;l.userData.source=a||null;if(a){l.position.copy(a.position);l.color.setHex(a.color);l.distance=a.distance;}});}lightPool.forEach(l=>{l.intensity=l.userData.source?.intensity||0;});}
 function rail(a,b){renderInfrastructure(railDetail(a,b,{compact}),{box,beam});}

 const Y=L.Y,water=[];
 // Physical neon tube, support profile, electrical endcaps and metal clips.
 function tube(a,b,col='pink'){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A).normalize();if(A.distanceTo(B)<.35)return;
 beam([a[0],a[1]-.15,a[2]],[b[0],b[1]-.15,b[2]],.13,'dark','cyl');beam(A.clone().addScaledVector(v,.12).toArray(),B.clone().addScaledVector(v,-.12).toArray(),.055,col,'cyl');
 for(const t of [0,.5,1]){const x=A.clone().lerp(B,t);beam(x.clone().addScaledVector(v,-.075).toArray(),x.clone().addScaledVector(v,.075).toArray(),.10,'steel','cyl');}const m=A.clone().lerp(B,.5);light(m.x,m.y,m.z,col==='blue'?0x49cfff:col==='warm'?0xffb56a:0xff278c,22,12);}
 function pipe(a,b,r=.3){renderInfrastructure(pipeDetail(a,b,r,{compact}),{box,beam});}
 // Same partition as walkable union: non-overlapping floor tiles and edge barriers.
 const {cells:deckTiles,originalCells}=partitionM13Floors(L.FLOORS,L.BRIDGES),cells=deckTiles.length;
 const floorBatches=new Map(),technical=createTechnicalFloorKit(T,root,{low:compact});
 const techRooms=[...L.FLOORS,...L.ANNEXES].filter(f=>isTechnicalRoom('13',f.id)).map(f=>{
  const room=L.ROOMS.find(r=>r.id===f.id);return {...(room??f),id:f.id,height:f.height};
 });
 for(const room of techRooms)technical.add(room.id,room,{y:room.height+.008,details:['bio','research','stase','stase-west','reactor-north'].includes(room.id)});

 function floorTop(f,y,material){
  if(!floorBatches.has(material))floorBatches.set(material,{pos:[],uv:[],idx:[]});
  const t=floorBatches.get(material),tile=M13_FLOOR_MATERIALS[material].tile,k=t.pos.length/3,h=y+.006;
  for(const [x,z] of [[f.x1,f.z1],[f.x1,f.z2],[f.x2,f.z2],[f.x2,f.z1]]){
   t.pos.push(x,h,z);t.uv.push(x/tile,-z/tile);
  }
  t.idx.push(k,k+1,k+2,k,k+2,k+3);
 }
 for(const f of deckTiles){
  box((f.x1+f.x2)/2,Y-.32,(f.z1+f.z2)/2,f.x2-f.x1,.64,f.z2-f.z1,'concrete');
  let pieces=[f];
  for(const r of techRooms)if(Math.abs(r.height-Y)<.05)pieces=pieces.flatMap(p=>cutJanusRect(p,technicalBounds(r)));
  for(const p of pieces)floorTop(p,Y,f.material);
 }
 for(const f of L.ANNEXES)if(!isTechnicalRoom('13',f.id))floorTop(f,f.height,LAB_FLOOR_BY_AREA[f.id]);
 for(const [name,{pos,uv,idx}] of floorBatches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const o=mesh(g,mats[name],0,0,0);o.receiveShadow=true;o.name='M13 / sol '+name;
 }
 for(const f of L.FLOORS){box(f.x,Y-5.4,f.z,f.w-.25,10,f.d-.25,'concrete');for(let x=f.x-f.w/2+2;x<f.x+f.w/2;x+=5){box(x,Y-5,f.z+f.d/2-.1,.55,9,.75,'dark');box(x,Y-1.2,f.z+f.d/2+.12,.8,.4,.35,'warm');}for(let j=0;j<8;j++)undercroftRock(f.x+(rnd()-.5)*f.w,-12-rnd()*5,f.z+(rnd()-.5)*f.d,7+rnd()*6,15+rnd()*7,7+rnd()*6);}
 for(const f of L.BRIDGES){const long=f.w>f.d,len=Math.max(f.w,f.d);for(let k=-len/2+3;k<len/2;k+=6){const x=f.x+(long?k:0),z=f.z+(long?0:k);if(!L.FLOORS.some(p=>x>p.x1&&x<p.x2&&z>p.z1&&z<p.z2)){box(x,Y-6,z,1.3,10,1.3,'dark');box(x,Y-1.35,z,long?.7:7,.65,long?7:.7,'steel');}}}
 for(const [x,z,a,b] of L.RAILS){
  const from=[x,Y,z],to=[a,Y,b];
  rail(from,to);renderInfrastructure(m13BaseRailFixtures(from,to).filter(p=>p.kind==='box'),{box,beam});
 }
 for(const r of L.ROOMS){const {x,z,w,d,h}=r;box(x,Y+h+.35,z,w+.7,.7,d+.7,'dark');for(let k=-w/2+1;k<w/2;k+=4)box(x+k,Y+h-.1,z,.32,.5,d,'steel');for(const side of [-1,1]){if(r.id==='bio'&&side===1)continue;box(x,Y+h-.5,z+side*d/2,8.1,1,.7,'steel');for(const j of [-1,1]){box(x+j*4.15,Y+2.6,z+side*d/2,.3,5.2,.8,'steel');tube([x+j*4.15,Y+.3,z+side*d/2+.4],[x+j*4.15,Y+4.8,z+side*d/2+.4]);}}
 if(r.id!=='archives')for(let xx=x-w/2+4;xx<x+w/2;xx+=8){tube([xx-1,Y+h-.55,z-3],[xx+1,Y+h-.55,z-3],'blue');tube([xx-1,Y+h-.55,z+6],[xx+1,Y+h-.55,z+6],'warm');}
 const labelled=roomThreshold(r,Y);if(r.id!=='bio')mount(labelled.mount);labelled.signs.forEach(mounted);}
 const bioRoom=L.ROOMS.find(r=>r.id==='bio'),bioPortal=createM13BioPortal(T,root,mats,bioRoom,Y);
 light(bioRoom.x,Y+3.33,bioRoom.z+bioRoom.d/2+.92,0xbce7ff,20,11);
 const sampleGlass=new T.MeshPhysicalMaterial({color:0x7ae5ff,metalness:.08,roughness:.13,transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide});
 const facadeGlass=new T.MeshPhysicalMaterial({color:0x6fb9da,metalness:.12,roughness:.14,transparent:true,opacity:.31,depthWrite:false,side:T.DoubleSide});
 // Physical opaque research walls, matched to collision geometry.
 for(const p of L.WALLS){box(p.x,Y+p.h/2,p.z,p.w,p.h,p.d,'concrete');box(p.x,Y+.24,p.z,p.w+.035,.38,p.d+.035,'dark');box(p.x,Y+p.h-.24,p.z,p.w+.04,.28,p.d+.04,'steel');}
 function figure(x,y,z,scale=1,col='blue'){cyl(x,y+1.18*scale,z,.23*scale,.72*scale,col);inst('sphere',col,x,y+1.83*scale,z,.24*scale,.29*scale,.24*scale);for(const k of [-1,1]){beam([x+k*.19*scale,y+1.48*scale,z],[x+k*.37*scale,y+.91*scale,z],.09*scale,col,'cyl');beam([x+k*.12*scale,y+.9*scale,z],[x+k*.15*scale,y+.12*scale,z],.10*scale,col,'cyl');}}
 const bioService=createM13BioService(T,root,mats);
 for(const a of BIO_SERVICE_BAYS)light(a.x,a.y+3.9,a.z+1.35,0xc3e6ee,36,11);
 const bioShadows=createM13BioShadows(T,root,L.TANKS,[...L.DETAIL_PROPS,...L.DRESS_PROPS]);
 const containment=renderContainment(T,{tanks:L.TANKS,compact,root,geo,mats,box,cyl,inst,beam,sign,light});
 for(const s of L.RACKS) dressServerRack(s,{box,cyl,beam,compact});
 geo.profiledCover=coverGeometry(T);
 for(const wall of L.WALLS)if(!wall.id.startsWith('archives-ew-1-'))facadeTrim(box,{...wall,y:Y},{compact});
 const serverLooms=createM13ArchiveWiring(T,root,L,mats,{compact});
 const authoredSpaces=L.chapterSpaces();
 const replaced=new Set(planM13EverydayObjects(authoredSpaces,L.DRESS_PROPS).map(p=>p.fixture));
 const retainedFurniture=authoredSpaces.furniture.filter(f=>!replaced.has(f.id));
 renderCampaignSpaces({...authoredSpaces,furniture:retainedFurniture},{box,beam,sign,light,compact,floors:L.FLOORS});
 let blenderLabFitouts=null,blenderResidual=null;
 let roomObjects=attachM13EverydayObjects(T,root,authoredSpaces,L.DRESS_PROPS,{compact});
 const auditRooms=()=>{
  const audit=auditRenderedArchitecture(T,root,[...L.WALLS.map(p=>({...p,y:Y})),...authoredSpaces.walls],retainedFurniture);
  const modeledFurniture=roomObjects.audit(),missing=modeledFurniture.filter(f=>f.triangles<8).map(f=>f.id);
  return {...audit,emptyFurniture:[...audit.emptyFurniture,...missing],modeledFurniture,passed:audit.passed&&!missing.length};
 };
 for(const s of L.COVER){inst('profiledCover','concrete',s.x,Y,s.z,s.w,s.h,s.d);coverDetail(box,s.x,Y,s.z,s.w,s.h,s.d,{compact,accent:'gold'});}

 const checkpoint=createM13Checkpoint(T,root,mats);
 for(const side of [1,-1])mounted({title:side>0?'CONTRÔLE ORDRE':'ACCÈS EXTÉRIEUR',sub:'COMPLEXE BIO-LAB',x:-100,y:Y+10,z:54+side*(side>0?.813:.786),yaw:side>0?0:Math.PI,w:4.75,h:.48,family:'occupation'});
 const snapshot=()=>({counts:new Map([...batch].map(([k,v])=>[k,v.length])),children:root.children.length,lights:lightSources.length});
 function rescaleAdded(s,oldX,oldZ,newX,newZ,sx,sy,sz){const transform=new T.Matrix4().makeTranslation(newX,Y,newZ).multiply(new T.Matrix4().makeScale(sx,sy,sz)).multiply(new T.Matrix4().makeTranslation(-oldX,-Y,-oldZ));for(const [k,arr] of batch)for(let i=s.counts.get(k)||0;i<arr.length;i++)arr[i].premultiply(transform);for(const o of root.children.slice(s.children)){o.position.applyMatrix4(transform);o.scale.multiply(new T.Vector3(sx,sy,sz));}for(const l of lightSources.slice(s.lights))l.position.applyMatrix4(transform);}
 const truthSnap=snapshot();const cx=-5,cz=-51,rad=5.9;cyl(cx,Y+.35,cz,rad,.7,'steel');cyl(cx,Y+11.7,cz,rad,.6,'dark');mesh(new T.CylinderGeometry(rad-.24,rad-.24,10.7,24,1,true),new T.MeshPhysicalMaterial({color:0xa747a4,transparent:true,opacity:.16,roughness:.18,depthWrite:false,side:T.DoubleSide}),cx,Y+6,cz);
 for(let i=0;i<16;i++){const a=i*Math.PI/8,b=(i+1)*Math.PI/8,px=cx+rad*Math.cos(a),pz=cz+rad*Math.sin(a);beam([px,Y+.6,pz],[px,Y+11.4,pz],.16,'steel');tube([px,Y+.75,pz],[cx+rad*Math.cos(b),Y+.75,cz+rad*Math.sin(b)]);tube([px,Y+11.35,pz],[cx+rad*Math.cos(b),Y+11.35,cz+rad*Math.sin(b)]);}
 rescaleAdded(truthSnap,-5,-51,-5,-56,20/12,20/12,20/12);
 const truthChamber=createM13TruthChamber(T,root,mats,L.MACHINES.find(s=>s.id==='truth'));
 // The circular apparatus supports the inscription on a continuous fitted collar.
 box(-5,Y+2.78,-46.34,4.52,.62,.56,'steel');
 for(const s of [-1,1])beam([-5+s*3.76,Y+2.78,-46.92],[-5+s*1.76,Y+2.78,-46.39],.16,'dark');
 mounted({title:'GAB-1 / CAR-14',sub:'TRANSFERT DE CONSCIENCES',x:-5,y:Y+2.78,z:-46.022,w:4.28,h:.44,family:'occupation'});
 const controlCore=createM13ControlCore(T,root,mats,L.MACHINES.find(s=>s.id==='core'));
 for(const s of [-1,1])beam([70+s*2.05,Y+2.73,-54.95],[70+s*1.09,Y+2.73,-53.89],.17,'steel');
 box(70,Y+2.73,-54.03,3.37,.57,.53,'dark');
 mounted({title:'NOYAU DE CONTRÔLE',sub:'RÉACTEUR BIO-LAB',x:70,y:Y+2.73,z:-53.727,w:3.15,h:.40,family:'occupation'});
 const hx=128,hz=-50;
 // Discrete shielded fixtures at the pad edges replace the old decorative floor circle.
 for(const side of [-1,1])for(const offset of [-8,-3.9,.8,5.2,9]){
  const x=hx+side*12.8,z=hz+offset;
  cyl(x,Y+.047,z,.34,.094,'containmentGraphite');
  cyl(x,Y+.10,z,.245,.088,'steel');
  cyl(x,Y+.147,z,.15,.035,offset===9?'warm':'blue');
  box(x+side*.22,Y+.136,z,.10,.15,.54,'containmentGraphite');
 }
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const x=hx+sx*10.9,z=hz+sz*9.5;
  box(x,Y+.014,z,2.1,.022,.23,'gold');
  box(x+sx*1.03,Y+.014,z-sz*.9,.23,.022,2.02,'gold');
 }box(hx-2,Y+.035,hz,.75,.035,5,'white');box(hx+2,Y+.035,hz,.75,.035,5,'white');box(hx,Y+.035,hz,4,.035,.65,'white');
 const ax=135,az=-56;
 function hullOutline(points,y,thickness,material,name){const sh=new T.Shape();points.forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z));sh.closePath();const g=new T.ExtrudeGeometry(sh,{depth:thickness,bevelEnabled:true,bevelThickness:.09,bevelSize:.12,bevelSegments:2,steps:1});const o=mesh(g,mats[material],ax,Y+y,az);o.rotation.x=-Math.PI/2;o.name=name;return o;}
 hullOutline([[-1.6,-3.2],[-1.9,1.7],[-.95,3.95],[.95,3.95],[1.9,1.7],[1.6,-3.2],[.75,-4.15],[-.75,-4.15]],.65,1.05,'dark','VTOL · fuselage blindé');
 hullOutline([[-1.25,-2.9],[-1.35,.9],[-.72,3.4],[.72,3.4],[1.35,.9],[1.25,-2.9]],1.7,.42,'steel','VTOL · carapace');
 inst('sphere','glass',ax,Y+2.05,az+1.8,1.05,.48,1.55);
 for(const q of [-1,1]){hullOutline([[q*1.2,-1.8],[q*4.65,-2.4],[q*5.05,-.95],[q*3.25,1.5],[q*1.25,1.1]],1.1,.24,'steel','VTOL · aile');const ex=ax+q*3.75,ez=az-.65;cyl(ex,Y+1.35,ez,1.05,.65,'dark');cyl(ex,Y+1.69,ez,.91,.12,'steel');cyl(ex,Y+1.78,ez,.72,.07,'rubber');cyl(ex,Y+1.83,ez,.20,.16,'steel');for(let i=0;i<8;i++){const a=i*Math.PI/4;box(ex+Math.sin(a)*.45,Y+1.84,ez+Math.cos(a)*.45,.14,.05,.53,'steel',a);}tube([ax+q*1.38,Y+1.45,az-2.6],[ax+q*1.38,Y+1.45,az+2.1],'blue');for(const zz of [-2,2]){beam([ax+q*.9,Y+.85,az+zz],[ax+q*1.28,Y+.15,az+zz],.12,'steel','cyl');box(ax+q*1.28,Y+.08,az+zz,.43,.16,.82,'rubber');}box(ax+q*1.25,Y+2.2,az-3.05,.14,.76,1.1,'dark');}
 box(111.04,Y+1.55,-56,.15,.57,1.45,'steel');
 mounted({title:'EXTRACTION',sub:'QUAI AEGIS',x:110.928,y:Y+1.55,z:-56,yaw:-Math.PI/2,w:1.31,h:.39,family:'escape'});

 // V4.3 hydraulic system: separate flowing sheets, turbulence normal, basin, impact foam, ground mist.
 const wc=document.createElement('canvas');wc.width=128;wc.height=512;const ctx=wc.getContext('2d'),im=ctx.createImageData(128,512);
 for(let j=0;j<512;j++)for(let i=0;i<128;i++){const u=i/128,v=j/512,band=.5+.28*Math.sin(u*98+Math.sin(v*18)*1.7)+.15*Math.sin(u*233-v*47)+.07*Math.cos(u*511+v*83),b=Math.max(0,Math.min(1,band));const k=(j*128+i)*4;im.data[k]=60+b*138;im.data[k+1]=94+b*142;im.data[k+2]=127+b*128;im.data[k+3]=Math.round(90+b*152);}
 ctx.putImageData(im,0,0);const wt=new T.CanvasTexture(wc);wt.wrapS=wt.wrapT=T.RepeatWrapping;wt.repeat.set(1.2,2.2);wt.colorSpace=T.SRGBColorSpace;textures.push(wt);
 const normalCanvas=document.createElement('canvas');normalCanvas.width=normalCanvas.height=256;const nc=normalCanvas.getContext('2d'),ni=nc.createImageData(256,256);
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){const u=i/256*Math.PI*2,v=j/256*Math.PI*2,dx=.23*Math.cos(7*u+5*v)+.16*Math.sin(13*u-11*v)+.10*Math.cos(27*u+19*v),dy=.22*Math.sin(6*u-9*v)+.14*Math.cos(15*u+13*v)+.08*Math.sin(19*u-23*v),len=Math.hypot(dx,dy,1),k=(j*256+i)*4;ni.data[k]=128+127*dx/len;ni.data[k+1]=128+127*dy/len;ni.data[k+2]=128+127/len;ni.data[k+3]=255;}
 nc.putImageData(ni,0,0);const ripple=new T.CanvasTexture(normalCanvas);ripple.wrapS=ripple.wrapT=T.RepeatWrapping;ripple.repeat.set(13,10);ripple.anisotropy=compact?2:4;textures.push(ripple);
 const flowNormal=ripple.clone();flowNormal.repeat.set(2,7);textures.push(flowNormal);
 const neritic=createNeriticSurface(T,{webgpu,low:compact,profile:'lake',color:0x294e64,shallowColor:0x678e9b,skyColor:0x9faad0,flow:.68,opacity:1,refraction:false,light:[-.32,.52,-.72]});
 const basin=mesh(new T.PlaneGeometry(390,320,compact?20:52,compact?20:46),neritic.material,0,-30.85,0);basin.rotation.x=-Math.PI/2;basin.name='Eau du bassin / PBR ondulations';
 const fallMat=new T.MeshStandardMaterial({map:wt,normalMap:flowNormal,normalScale:new T.Vector2(.28,.50),color:0xc2d6e4,roughness:.36,metalness:.04,emissive:0x203345,emissiveIntensity:.38,transparent:true,opacity:.88,side:T.DoubleSide,depthWrite:false});
 const foamCanvas=document.createElement('canvas');foamCanvas.width=foamCanvas.height=128;const fc=foamCanvas.getContext('2d'),fi=fc.createImageData(128,128);
 for(let j=0;j<128;j++)for(let i=0;i<128;i++){const x=(i-63.5)/63.5,y=(j-63.5)/63.5,r=Math.hypot(x,y),edge=Math.max(0,1-r),fleck=.65+.22*Math.sin(i*.81+j*.47)+.13*Math.cos(j*.99-i*.66),k=(j*128+i)*4;fi.data[k]=197;fi.data[k+1]=219;fi.data[k+2]=232;fi.data[k+3]=Math.round(230*edge*edge*fleck);}
 fc.putImageData(fi,0,0);const foamTex=new T.CanvasTexture(foamCanvas);foamTex.colorSpace=T.SRGBColorSpace;textures.push(foamTex);
 const foamMat=new T.MeshBasicMaterial({map:foamTex,transparent:true,opacity:.67,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 const mistMat=new T.SpriteMaterial({map:foamTex,color:0xc0cde0,transparent:true,opacity:.20,depthWrite:false});const mist=[],foams=[];
 for(const f of L.FLOORS){for(const x of [f.x-f.w*.30,f.x+f.w*.30]){let z=f.z+f.d/2+.72;if(L.baseInside(x,z)){z=f.z-f.d/2-.72;if(L.baseInside(x,z))continue;}const top=f.height-.40,bottom=-30.82,h=top-bottom;
  const fall=mesh(new T.PlaneGeometry(4.8,h),fallMat,x,(top+bottom)/2,z);fall.name=f.id+' / cascade';water.push(fall);
  const foam=mesh(new T.PlaneGeometry(11,8),foamMat,x,-30.79,z);foam.rotation.x=-Math.PI/2;foam.name='Écume / '+f.id;foams.push(foam);
  const vapor=new T.Sprite(mistMat);vapor.position.set(x,-26.9,z);vapor.scale.set(14,6,1);root.add(vapor);mist.push({o:vapor,x,z,y:-26.9,phase:rnd()*6.28});
 }}
 // Low valley haze, kept away from occupied floors.
 for(let i=0;i<(compact?8:14);i++){const x=-165+i*330/(compact?7:13),z=-95+Math.sin(i*2.1)*34;const o=new T.Sprite(mistMat);o.position.set(x,-21,z);o.scale.set(45,11,1);root.add(o);mist.push({o,x,z,y:-21,phase:rnd()*6.28});}
 for(let i=0;i<65;i++){const x=(rnd()-.5)*380,z=-125-rnd()*100,h=12+rnd()*43;box(x,-23+h/2,z,5+rnd()*8,h,5+rnd()*8,'dark');for(let j=0;j<h-3;j+=4)box(x,-22+j,z+3.1,2,.3,.1,rnd()<.25?'pink':'warm');}
 for(let i=0;i<65;i++){const x=(rnd()-.5)*380,z=(rnd()-.5)*270;if(L.inside(x,z))continue;undercroftRock(x,-21,z,8+rnd()*13,12+rnd()*15,8+rnd()*12);}
 const archiveControls=createM13ArchiveControls(T,root,L,mats);
 let availableObjectives=[];
 for(const it of L.OBJECTIVE_STATIONS){if(automaticStage(13,it.id)||isM13ArchiveControl(it.id))continue;const station=createObjectiveStation(T,root,it,{chapter:13,low:compact});markers.set(it.id,{station,r:station.lamp,done:false,active:false});}
 // Detailed workstations, coolant circuits and cabinets, bounded by shared physics footprints.
 function detailProp(s){
  if(s.id.includes('transformer')&&dressMechanical({...s,material:'transformer'},{box,cyl,beam,compact}))return;
  if(!dressServiceEquipment(s,{box,cyl,beam,compact}))console.warn('M13 / équipement non défini',s.id,s.material);
 }
 const staseCare=createStaseCare(T,root,L,mats,{photoKit});
 const archivePost=createM13ArchivePost(T,root,mats,L.DETAIL_PROPS,{light});
 const bioEquipment=createM13BioEquipment(T,root,mats,L.DETAIL_PROPS);
 const quarantineEquipment=createM13QuarantineEquipment(T,root,mats,L.ANNEX_PROPS,{photoKit});
 const truthShelter=createM13TruthShelter(T,root,mats,L.DETAIL_PROPS.find(s=>s.id==='truth-console'));
 const truthEquipment=createM13TruthEquipment(T,root,mats,L.DETAIL_PROPS);
 const transfer=createM13Transfer(T,root,mats,L.ANNEX_PROPS);
 [...L.DETAIL_PROPS.filter(s=>!isM13BioEquipment(s.id)&&!isM13ArchivePost(s.id)&&!isStaseDesk(s.id)&&!isM13TruthEquipment(s.id)),...L.ANNEX_PROPS.filter(s=>!isM13TransferFixture(s.id)&&!isM13QuarantineEquipment(s.id))].forEach(detailProp);
 const doorController=doors||createM13DoorController(L.ROOMS,Y),motorDoors=mountM13Doors(T,root,doorController,mats,{compact});
 const archiveRoom=L.ROOMS.find(r=>r.id==='archives');
 const vaultPortal=attachM13VaultPortal(T,root,archiveRoom,Y,mats,{compact});
 const archives=createM13Archives(T,root,archiveRoom,Y,mats,{light});
 const labEnvelopes=attachLabEnvelopes(T,root,L.ROOMS,Y,mats,{compact});
 // Exposed architectural fixings, rain channels, rooftop service frames and illuminated window bays.
 for(const r of L.ROOMS){const {x,z,w,d,h}=r;
 for(const side of [-1,1]){for(let k=-w/2+2;k<w/2-1;k+=3.6){if(Math.abs(k)<(r.id==='bio'&&side===1?6.85:4.5))continue;const px=x+k,pz=z+side*(d/2+.39);box(px,Y+h*.62+1.20,pz,2.65,.12,.18,'steel');box(px,Y+h*.62-1.20,pz,2.65,.12,.18,'steel');box(px,Y+h*.62,pz+side*.16,.08,2.28,.06,'dark');box(px,Y+h*.62,pz+side*.16,2.38,.08,.06,'dark');box(px,Y+h*.62+.9,pz+side*.19,2.14,.07,.05,'blue');for(const a of [-1,1])for(const b of [-1,1])cyl(px+a*1.24,Y+h*.62+b*1.18,pz+side*.17,.055,.05,'dark');}
 pipe([x-w/2,Y+h+.9,z+side*(d/2+.15)],[x+w/2,Y+h+.9,z+side*(d/2+.15)],.16);for(const q of [-1,1])pipe([x+q*(w/2-.8),Y+.3,z+side*(d/2+.45)],[x+q*(w/2-.8),Y+h+.9,z+side*(d/2+.45)],.12);}
 for(const q of [-1,1]){const px=x+q*(w*.29);box(px,Y+h+.93,z,4.6,.48,3.5,'dark');box(px,Y+h+1.45,z,3.9,.56,3.1,'steel');for(let j=0;j<9;j++)box(px,Y+h+1.76,z-1.12+j*.28,3.4,.055,.11,'rubber');pipe([px,Y+h+1.3,z-1.4],[px,Y+h+1.3,z-d*.35],.27);}
 }
 // Recessed deck junction strips and drainage gratings; no new collision height.
 for(const f of L.FLOORS){for(let k=-f.w/2+3;k<f.w/2-2;k+=6){box(f.x+k,Y+.009,f.z+f.d/2-1.2,2.2,.018,.45,'grate');box(f.x+k,Y+.015,f.z-f.d/2+1.2,2.2,.022,.45,'grate');}}
 // Detailed distant ORDRE tower, silhouettes and magenta orbital halo.
 const ox=34,oz=-208;box(ox,24,oz,32,90,24,'dark');for(const q of [-1,1]){box(ox+q*18,13,oz,9,67,15,'steel');for(let k=0;k<8;k++)box(ox+q*18,-9+k*7.5,oz+7.6,5,.35,.15,'warm');}box(ox,71,oz,18,6,17,'steel');tube([ox,74,oz],[ox,113,oz],'pink');for(const q of [-1,1])tube([ox+q*13,-5,oz+12.2],[ox+q*13,68,oz+12.2],'pink');sign('ORDRE',ox,55,oz+12.6,22,7,'#ff347f',{faction:'ordre',sub:'DIRECTOIRE / VESPER'});for(let j=0;j<64;j++){const a=j*Math.PI/32,b=(j+1)*Math.PI/32;beam([ox+48*Math.cos(a),76,oz+48*Math.sin(a)],[ox+48*Math.cos(b),76,oz+48*Math.sin(b)],.18,'pink','cyl');}
 // Conifers rooted below decks and beyond the playable perimeter.
 for(let i=0;i<85;i++){const x=(rnd()-.5)*360,z=(rnd()-.5)*230;if(L.inside(x,z)||L.FLOORS.some(f=>Math.abs(x-f.x)<f.w/2+6&&Math.abs(z-f.z)<f.d/2+6))continue;const h=4+rnd()*9,y=-30;cyl(x,y+h*.35,z,.19,h*.7,'rust');for(let j=0;j<4;j++)inst('needles',j%2?'leaf':'leaf2',x,y+h*(.40+j*.16),z,h*(.20-j*.032),h*.43,h*(.20-j*.032));}

 const annexPlinths=attachM13AnnexPlinths(T,L.ANNEXES,{mats,mesh});
 // Vertical annexes: geometry shares slope, height and edge data with gameplay.
 for(const f of L.ANNEXES){const y=f.height;box(f.x,y-.32,f.z,f.w,.64,f.d,'concrete');
  for(const side of [-1,1]){for(let k=-f.w/2+2;k<f.w/2;k+=4){box(f.x+k,y-4,f.z+side*f.d/2,.55,7,.48,'steel');box(f.x+k,y-1.1,f.z+side*(f.d/2+.25),.36,.24,.26,'warm');}pipe([f.x-f.w/2+1,y-1.7,f.z+side*(f.d/2+.4)],[f.x+f.w/2-1,y-1.7,f.z+side*(f.d/2+.4)],.24);}
  for(let k=-f.w/2+3;k<f.w/2;k+=6){box(f.x+k,y+.012,f.z+f.d/2-1.4,2.2,.024,.4,'grate');}
  const labelled=annexFascia(f);mount(labelled.mount);mounted(labelled.sign);
  // Existing supports and task lights under the shaped shelter skins.
  for(const q of [-1,1]){const px=f.x+q*9,pz=f.z-5;for(const k of [-1,1])for(const j of [-1,1])box(px+k*2.55,y+2.2,pz+j*1.95,.18,4.4,.18,'steel');tube([px-2.3,y+4.24,pz+1.7],[px+2.3,y+4.24,pz+1.7],'blue');}
  if(f.id!=='research'&&f.id!=='stase-west')for(const q of [-1,1]){const px=f.x+q*8,pz=f.z+7;pipe([px,y+3.3,pz],[px,y+4,pz],.22);pipe([px,y+4,pz],[px+q*3,y+4,pz],.22);tube([px-1.2,y+3.55,pz+1.5],[px+1.2,y+3.55,pz+1.5],'pink');}
 }
 const annexShelters=renderM13AnnexShelters(T,root,mats,beam);
 for(const r of L.RAMPS){const w=r.x2-r.x1,d=r.z2-r.z1,x=(r.x1+r.x2)/2,z=(r.z1+r.z2)/2,mid=(r.y0+r.y1)/2;
  const g=new T.BoxGeometry(w,.64,d,Math.ceil(w/2),1,Math.ceil(d/2)),p=g.attributes.position;for(let i=0;i<p.count;i++){const gx=x+p.getX(i),gz=z+p.getZ(i);p.setY(i,p.getY(i)+L.rampHeight(r,gx,gz)-mid);}const uv=g.attributes.uv,slope=Math.hypot(r.to-r.from,r.y1-r.y0)/Math.abs(r.to-r.from);for(let i=0;i<uv.count;i++){if(g.attributes.normal.getY(i)<.9)continue;uv.setXY(i,p.getX(i)*(r.axis==='x'?slope:1)/1.8,-p.getZ(i)*(r.axis==='z'?slope:1)/1.8);}g.computeVertexNormals();const o=mesh(g,mats.grate,x,mid-.32,z);o.receiveShadow=true;o.name=r.id;
  for(let k=1;k<Math.abs(r.to-r.from);k+=4){const t=k/Math.abs(r.to-r.from),v=r.from+(r.to-r.from)*t,px=r.axis==='x'?v:x,pz=r.axis==='z'?v:z,y=L.rampHeight(r,px,pz);box(px,(y-24)/2-.7,pz,1.1,y+24-1.4,1.1,'dark');box(px,y-.9,pz,r.axis==='z'?w:.6,.45,r.axis==='x'?d:.6,'steel');}
 }
 for(const r of [...L.UPPER_RAILS,...L.SLOPE_RAILS])rail([r.x,r.y0,r.z],[r.b,r.y1,r.d]);
 // Real facade glazing: transparent window panels, recessed structural borders on the exterior.
 // Additional cliff massing & rock strata; long vertical drops beneath facilities.
 for(const f of [...L.FLOORS,...L.ANNEXES]){for(const q of [-1,1])for(let k=0;k<5;k++){const xx=f.x+q*f.w*.38+(rnd()-.5)*5,zz=f.z-f.d*.38+k*f.d*.19;undercroftRock(xx,-16,zz,5+rnd()*5,15+rnd()*7,4+rnd()*6);}}
 // Environment details: distinct ORDRE floodlight housings and maintenance rail fasteners.
 for(const f of L.FLOORS){for(const q of [-1,1]){const x=f.x+q*(f.w/2-1.1),z=f.z-f.d/2+1.3;box(x,Y+.06,z,.55,.12,.55,'steel');cyl(x,Y+2.3,z,.09,4.6,'dark');box(x,Y+4.6,z,.55,.28,.6,'steel');box(x,Y+4.45,z+.12,.42,.07,.35,'warm');}}

 // M13 V4 — individually recognizable, functional industrial and medical equipment.
 geo.roundbox=new T.BoxGeometry(1,1,1,4,4,4);{const p=geo.roundbox.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const r=.08,cl=v=>Math.max(-.5+r,Math.min(.5-r,v)),a=cl(x),b=cl(y),c=cl(z),v=new T.Vector3(x-a,y-b,z-c).normalize().multiplyScalar(r);p.setXYZ(i,a+v.x,b+v.y,c+v.z);}geo.roundbox.computeVertexNormals();}
 const rb=(x,y,z,w,h,d,m='steel')=>inst('roundbox',m,x,y,z,w,h,d);
 function newProp(s){const {x,y,z,w,d,h}=s;const yb=y;if(s.material==='server'){dressServerRack(s,{box:rb,cyl,beam,compact});return;}if(dressServiceEquipment({...s,material:s.material==='electric'?'utility':s.material},{box:rb,cyl,beam,compact}))return;
 const B=(xx,yy,zz,ww,hh,dd,m='steel')=>rb(x+xx,yb+yy,z+zz,ww,hh,dd,m);
 const C=(xx,yy,zz,r,hh,m='steel')=>cyl(x+xx,yb+yy,z+zz,r,hh,m);
 const screw=(xx,yy,zz)=>B(xx,yy,zz,.055,.055,.035,'steel');
 const foot=(xx,zz)=>B(xx,.075,zz,.16,.15,.19,'rubber');
 for(const q of [-1,1])for(const k of [-1,1])foot(q*w*.38,k*d*.38);
 if(s.material==='watch'){B(0,.14,0,w,.28,d,'dark');for(const q of [-1,1])for(const k of [-1,1]){B(q*w*.40,h*.42,k*d*.40,.19,h*.83,.19,'steel');}for(let j=0;j<5;j++){const yy=.6+j*h*.15;for(const q of [-1,1]){beam([x+q*w*.4,yb+yy,z-d*.4],[x+q*w*.4,yb+yy+h*.14,z+d*.4],.085,'steel');}}B(0,h-.75,0,w*.95,.25,d*.95,'dark');B(0,h-.5,0,.85,.35,.65,'dark');B(0,h-.29,.31,.55,.2,.08,'red');for(const q of [-1,1]){B(q*w*.38,h-.34,0,.15,.26,d*.65,'dark');B(q*w*.38,h-.21,0,.14,.08,d*.65,'warm');}light(x,yb+h-.4,z,0xff2340,26,12);}
 else if(s.material==='cargo'){B(0,h/2,0,w*.94,h*.88,d*.92,'dark');for(const q of [-1,1]){B(q*w*.39,h/2,0,.16,h*.98,d,'steel');B(0,h*.76,q*d*.48,w*.98,.13,.06,'yellowPaint');for(let j=0;j<6;j++)B(-w*.35+j*w*.14,h*.48,q*d*.47,.08,h*.45,.07,'steel');}B(0,h*.91,0,w*.95,.12,d*.94,'steel');for(const q of [-1,1])B(q*w*.22,h*.92,0,.16,.08,d*.55,'rubber');}
 else if(s.material==='electric'||s.material==='server'){B(0,h/2,0,w*.94,h*.93,d*.90,'dark');B(0,h*.52,d*.47,w*.83,h*.83,.05,'steel');for(let j=0;j<9;j++){const yy=h*.12+j*h*.073;B(0,yy,d*.49,w*.66,.055,.04,'rubber');if(s.material==='server'){B(-w*.28,yy+.03,d*.497,.09,.04,.018,j%3?'blue':'green');B(w*.12,yy+.025,d*.497,w*.35,.024,.018,'dark');}}B(0,h*.86,d*.49,w*.55,.12,.035,'blue');B(w*.30,h*.59,d*.49,.055,.26,.05,'rubber');for(const q of [-1,1])for(const k of [.12,.88])screw(q*w*.39,h*k,d*.499);}
 else if(s.material==='coolant'){C(0,h*.49,0,w*.40,h*.70,'steel');C(0,h*.15,0,w*.44,.22,'dark');C(0,h*.81,0,w*.44,.20,'dark');for(const q of [-1,1]){C(q*w*.33,h*.51,0,.13,h*.73,'copper');B(q*w*.41,h*.52,0,.14,h*.75,.20,'dark');}C(0,h*.91,0,.32,.25,'steel');B(0,h*.6,d*.40,w*.27,.15,.11,'blue');for(let j=0;j<5;j++)B(0,h*.28+j*.12,d*.45,w*.58,.045,.07,'rubber');}
 else if(s.material==='sample'){C(0,.21,0,w*.45,.32,'dark');C(0,h-.19,0,w*.45,.31,'steel');const o=mesh(new T.CylinderGeometry(w*.35,w*.35,h-.66,24,1,true),sampleGlass,x,yb+h/2,z);o.name=s.id+'-vitrage';C(0,h*.48,0,.17,h*.54,'blue');for(let j=0;j<4;j++){const a=j*Math.PI/2;C(Math.sin(a)*w*.42,h*.50,Math.cos(a)*w*.42,.055,h*.78,'steel');}light(x,yb+h*.65,z,0x56dfff,15,5);}
 else if(s.material==='cart'){for(const q of [-1,1])for(const k of [-1,1])inst('cyl','rubber',x+q*w*.36,yb+.11,z+k*d*.35,.095,.08,.095,0,0,Math.PI/2);for(const q of [-1,1])for(const k of [-1,1])B(q*w*.40,h*.52,k*d*.40,.07,h*.83,.07,'steel');for(const yy of [.30,.65,h-.08])B(0,yy,0,w*.91,.07,d*.89,'steel');B(-w*.19,h-.02,0,w*.22,.12,d*.32,'ceramic');B(w*.19,h-.02,0,w*.22,.12,d*.32,'polymer');}
 else if(s.material==='med'){B(0,.26,0,w*.70,.15,d*.8,'steel');B(0,.57,0,w*.34,.49,d*.57,'dark');B(0,.92,0,w*.94,.13,d*.92,'steel');B(0,1.02,0,w*.87,.12,d*.82,'ceramic');B(-w*.35,1.10,0,w*.19,.12,d*.72,'polymer');for(const q of [-1,1]){B(0,1.16,q*d*.45,w*.65,.055,.05,'steel');B(-w*.28,1.09,q*d*.45,.06,.16,.05,'steel');B(w*.28,1.09,q*d*.45,.06,.16,.05,'steel');}}
 else {B(0,.49,0,w*.78,.75,d*.74,'dark');B(0,.92,0,w,.12,d,'steel');B(0,1.04,-d*.20,w*.55,.13,d*.28,'polymer');B(0,1.115,-d*.20,w*.48,.025,d*.22,'blue');for(let j=0;j<8;j++)B(-w*.34+j*w*.085,1.00,d*.25,w*.052,.021,.085,'rubber');if(s.material==='console'){B(0,1.22,-d*.35,w*.60,.31,.10,'dark');B(0,1.22,-d*.29,w*.54,.25,.025,'blue');}else{for(const q of [-1,1])B(q*w*.36,.99,0,.10,.10,.10,'yellowPaint');}}
 }
 const activeMasts=new Set(WATCH_POSTS.map(p=>p.id));
 const watchPosts=createM13WatchPosts(T,root,mats);
 L.DRESS_PROPS.filter(p=>!replaced.has(p.id)&&!activeMasts.has(p.id)).forEach(newProp);
 // Portal gantry, distinctive roof profiles and bright neon strips with physical hardware.
 for(const r of L.ROOMS){const {x,z,w,d,h}=r;for(const q of [-1,1]){const zz=z+q*(d/2+.57);for(let k=-w/2+1;k<w/2;k+=5){const xx=x+k;if(Math.abs(k)<(r.id==='bio'&&q===1?5.7:5))continue;box(xx,Y+h*.5,zz,.18,h,.23,'dark');box(xx,Y+h*.82,zz,.70,.14,.30,'steel');}beam([x-w/2,Y+h+.6,zz],[x+w/2,Y+h+.6,zz],.22,'steel');for(let k=-w/2+2;k<w/2-2;k+=6)tube([x+k,Y+h+.75,zz],[x+k+3.5,Y+h+.75,zz],'pink');}}
 for(const f of [...L.FLOORS,...L.ANNEXES]){const y=f.height;for(const q of [-1,1]){const x=f.x+q*(f.w/2+.25);for(let k=-f.d/2+2;k<f.d/2-2;k+=5){box(x,y-2.6,f.z+k,.36,4.6,1.1,'dark');box(x,y-.85,f.z+k,.42,.18,.58,'warm');}pipe([x,y-1.8,f.z-f.d/2],[x,y-1.8,f.z+f.d/2],.27);}}
 for(const [x,z,a,b] of L.RAILS)renderInfrastructure(m13BaseRailFixtures([x,Y,z],[a,Y,b]).filter(p=>p.kind==='beam'),{box,beam});
 // Wet road patches: flat irregular geometry, not rectangular floating overlays.
 const wetMat=new T.MeshPhysicalMaterial({color:0x6d8498,metalness:.15,roughness:.24,transparent:true,opacity:.21,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 for(const f of [...L.FLOORS,...L.ANNEXES])for(let k=0;k<(compact?2:4);k++){const x=f.x+(rnd()-.5)*(f.w-5),z=f.z+(rnd()-.5)*(f.d-5),sh=new T.Shape(),r=.5+rnd()*1.7;for(let j=0;j<16;j++){const a=j*Math.PI/8,rr=r*(.6+rnd()*.55);j?sh.lineTo(Math.cos(a)*rr,Math.sin(a)*rr*.6):sh.moveTo(Math.cos(a)*rr,Math.sin(a)*rr*.6);}sh.closePath();const o=mesh(new T.ShapeGeometry(sh),wetMat,x,f.height+.017,z);o.rotation.x=-Math.PI/2;}
 // Mountain wall, stratified cliffs, misty valley and cascading water.
 const terrain=new T.PlaneGeometry(650,260,compact?48:100,compact?24:48);terrain.rotateX(-Math.PI/2);{const p=terrain.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,distantMassifHeight(x,z));}terrain.computeVertexNormals();const uv=terrain.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/90,-p.getZ(i)/90);const o=mesh(terrain,mats.terrainRock,0,-28,-320);o.name='massif Vesper / Poly Haven Rocky Terrain';}
 for(const f of [...L.FLOORS,...L.ANNEXES])for(const side of [-1,1]){for(let j=0;j<4;j++){const x=f.x+side*(f.w*.42),z=f.z-f.d*.35+j*f.d*.23;undercroftRock(x,-20+rnd()*4,z,7+rnd()*6,13+rnd()*8,6+rnd()*5);}}
 // Animated roof ventilation rotors & distant patrol craft.
 const rotors=[],roofExhaustSites=[],roofMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 // True open ventilator casing, a curved blade impeller and fixed guard.
 const bladeShape=new T.Shape();bladeShape.moveTo(-.055,.16);bladeShape.quadraticCurveTo(-.23,.46,-.10,.75);bladeShape.quadraticCurveTo(.23,.72,.19,.43);bladeShape.lineTo(.055,.16);bladeShape.closePath();
 const rotorBlade=new T.ExtrudeGeometry(bladeShape,{depth:.045,steps:1,bevelEnabled:false,curveSegments:compact?4:8});rotorBlade.rotateX(-Math.PI/2);
 const ductGeo=new T.CylinderGeometry(.90,.90,.19,compact?16:28,1,true);
 const rimGeo=new T.TorusGeometry(.86,.047,6,compact?16:28);rimGeo.rotateX(-Math.PI/2);
 const hubGeo=new T.CylinderGeometry(.16,.21,.17,12);
 const cageGeo=new T.TorusGeometry(.72,.018,5,compact?16:24);cageGeo.rotateX(-Math.PI/2);
 for(const r of L.ROOMS)for(const q of [-1,1]){
  const x=r.x+q*r.w*.29,z=r.z,y=Y+r.h+1.83;
  mesh(ductGeo,mats.dark,x,y,z);mesh(rimGeo,mats.steel,x,y+.10,z);
  const gr=new T.Group();gr.position.set(x,y+.005,z);root.add(gr);
  const hub=new T.Mesh(hubGeo,mats.steel);gr.add(hub);
  for(let j=0;j<5;j++){const b=new T.Mesh(rotorBlade,mats.steel);b.rotation.y=j*Math.PI*2/5;gr.add(b);}
  rotors.push(gr);
  if(q===1)roofExhaustSites.push({point:new T.Vector3(x,y+.24,z),dx:.83,dz:.69});
  mesh(cageGeo,mats.steel,x,y+.18,z);
  for(let j=0;j<(compact?4:6);j++){const a=j*Math.PI/(compact?4:6);beam([x+Math.cos(a)*.80,y+.18,z+Math.sin(a)*.80],[x-Math.cos(a)*.80,y+.18,z-Math.sin(a)*.80],.024,'steel','cyl');}
  for(let j=0;j<4;j++){const a=j*Math.PI/2;cyl(x+Math.cos(a)*.87,y+.13,z+Math.sin(a)*.87,.045,.045,'dark');}
 }
 const roofExhaust=attachExhaust(T,root,roofExhaustSites,{low:compact});
 const patrols=[];
 // Patrol drone: tapered wing silhouette, central sensor, ducted propulsion and guards.
 const wingShape=new T.Shape();wingShape.moveTo(.42,-.22);wingShape.lineTo(1.59,-.34);wingShape.lineTo(1.66,.08);wingShape.lineTo(.92,.29);wingShape.lineTo(.42,.24);wingShape.closePath();
 const wingGeometry=new T.ExtrudeGeometry(wingShape,{depth:.085,bevelEnabled:false});wingGeometry.rotateX(-Math.PI/2);
 const fuselageGeo=new T.SphereGeometry(.85,compact?12:20,10),ductGeoPatrol=new T.CylinderGeometry(.24,.22,.16,compact?10:16,1,true),motorGeo=new T.CylinderGeometry(.105,.115,.15,10),guardGeo=new T.TorusGeometry(.24,.026,5,16);guardGeo.rotateX(-Math.PI/2);
 for(let i=0;i<4;i++){
  const g=new T.Group();g.name='ORDRE / drone de patrouille';
  const body=new T.Mesh(fuselageGeo,mats.dark);body.scale.set(.86,.43,1.10);g.add(body);
  const lens=new T.Mesh(new T.SphereGeometry(.115,10,8),mats.red);lens.position.set(0,-.04,.89);g.add(lens);
  for(const q of [-1,1]){
   const wing=new T.Mesh(wingGeometry,mats.steel);wing.scale.x=q;g.add(wing);
   const duct=new T.Mesh(ductGeoPatrol,mats.dark);duct.position.set(q*1.35,.03,.03);g.add(duct);
   const motor=new T.Mesh(motorGeo,mats.steel);motor.position.copy(duct.position);g.add(motor);
   const guard=new T.Mesh(guardGeo,mats.steel);guard.position.set(q*1.35,.11,.03);g.add(guard);
   const lamp=new T.Mesh(new T.SphereGeometry(.055,8,6),mats.red);lamp.position.set(q*1.61,.045,.02);g.add(lamp);
   const p=new T.Mesh(new T.CylinderGeometry(.032,.032,.46,6),mats.steel);p.rotation.z=Math.PI/2;p.position.set(q*1.35,.075,.03);g.add(p);
  }
  mountMapProbe(T,g);root.add(g);patrols.push(g);
 }
 // Preserve the clear interior volumes; suspend technical runs from the room roofs.
 for(const r of L.ROOMS){
  const parts=labCeilingFixtures(r,Y).filter(p=>r.id!=='archives'||p.x!==r.x);ceilingFixtureCount+=parts.length;
  for(const p of parts){
   box(p.x,p.y,p.z,p.w,p.h,p.d,p.m);
   if(p.m==='blue'||p.m==='warm'){light(p.x,p.y-.18,p.z,p.m==='warm'?0xffb56a:0x74c9ff,26,14);registerCampaignFixture(root,{position:[p.x,p.y,p.z],color:p.m==='warm'?0xffb56a:0x74c9ff,size:[p.w,p.h,p.d],kind:'ceiling'});}
  }
 }
 const massifDepth=paintMassifDepth({box,beam,inst},{compact});
 // Reuse material/geometry for impact foam and water; stable static transforms after batching.
 let total=0,spatialParts=0;
 for(const [key,matrices] of batch){
  const [g,m]=key.split('|'),geoRef=geo[g],mat=mats[m];
  // Fill and glass overdraw go through their original ordering.
  const chunks=spatialBudget&&mat&&!mat.transparent?campaignInstanceSectors(matrices):[matrices];
  if(chunks.length>1)spatialParts+=chunks.length;
  for(const list of chunks){
   const o=new T.InstancedMesh(geoRef,mat,list.length);list.forEach((v,i)=>o.setMatrixAt(i,v));
   o.instanceMatrix.needsUpdate=true;o.receiveShadow=true;o.castShadow=!compact;
   o.computeBoundingSphere();o.updateMatrix();o.matrixAutoUpdate=false;o.name=key;root.add(o);

  }
  total+=matrices.length;
 }const batchCount=batch.size;
 const partner=createHeroPartnerActor(T,scene,{characterId,low:compact,loadHeroTexture,showcase:{x:-104,y:Y,z:78}});
 function markDone(id,val=true){const p=markers.get(id);if(p){p.done=val;if(p.station)p.station.setState(val,p.active,{palette:{done:0x74ffb7,active:0x50cfff,idle:0x384c62}});else p.r.material.color.setHex(val?0x74ffb7:p.active?0x50cfff:0x384c62);}if(id==='quarantine-data')containment.liberate(val);if(id==='shutdown')controlCore.setStopped(val);}
 return {root,sun,auditArchitecture:auditRooms,partner,ready:Promise.all([partner.ready,civic.ready,checkpoint.ready,watchPosts.ready,bioPortal.ready,bioEquipment.ready,bioService.ready,containment.ready,transfer.ready,archives.ready,archivePost.ready,serverLooms.ready,motorDoors.ready,archiveControls.ready,staseCare.ready,quarantineEquipment.ready,truthEquipment.ready,truthChamber.ready,truthShelter.ready,controlCore.ready,skyTask,...scanReadiness]).then(async()=>{const kit=await attachM13FitoutsBlender(T,root,authoredSpaces,{compact,fallback:roomObjects});roomObjects=kit.roomObjects;blenderLabFitouts=kit.report;blenderResidual=await prepareN13Residual(T,scene,{low:compact});if(blenderResidual&&!blenderResidual.apply())blenderResidual.dispose();}),build(){},setDoor(){},setLine(){},openPortal(){},adapt(){},markDone,setResonance(){},setAvailable(ids){availableObjectives=ids;for(const [id,p] of markers){p.active=ids.includes(id);markDone(id,p.done);}},update(t,dt,camera,player,presentation){tickObjectiveStations(markers,dt);if(!doors)doorController.update(dt,[player]);motorDoors.sync();archiveControls.update(t,dt,{done:presentation?.done,active:availableObjectives,hold:presentation?.hold,stageId:presentation?.stageId});staseCare.update(presentation?.done);quarantineEquipment.update(presentation?.done);truthEquipment.update(presentation?.done);truthChamber.update(presentation?.done);civic.update(t,player,presentation?.done);checkpoint.update(presentation?.done);transfer.update(presentation?.done);archives.update(presentation?.done);roofExhaust.update(t,camera);if(skyDome&&camera)camera.getWorldPosition(skyDome.position);wt.offset.y=t*.45;flowNormal.offset.y=t*.31;neritic.update(t);for(const m of mist){m.o.position.set(m.x+Math.sin(t*.12+m.phase)*2.4,m.y+Math.sin(t*.2+m.phase)*.7,m.z); }for(let i=0;i<foams.length;i++)foams[i].scale.setScalar(1+.05*Math.sin(t*1.8+i));updateLights(t,player);for(const o of rotors){const quarantine=presentation?.hold?.name==='quarantine';const purged=presentation?.done?.includes('quarantine');if(!roofMotion?.matches)o.rotation.y=(o.rotation.y+Math.max(0,Math.min(dt,.1))*(quarantine?12:purged?5:1.75))%(2*Math.PI);}for(let i=0;i<patrols.length;i++){const a=t*.19+i*Math.PI/2;patrols[i].position.set(Math.cos(a)*(85+i*8),26+i*3+Math.sin(t*.6+i)*1.3,Math.sin(a)*63-10);patrols[i].rotation.y=-a;animateMapProbe(patrols[i],t);}partner.update(t,dt,camera,{pulse:0});},stats:()=>({blenderResidual:blenderResidual?.report,blenderLabFitouts,hf:{...photoKit.stats(),skippedRockTexels},technicalFloor:technical.stats(),spatialParts,serverCables:serverLooms.stats(),roomObjects:{sites:roomObjects.sites,drawCalls:roomObjects.drawCalls,triangles:roomObjects.triangles},roofExhaust:roofExhaust.stats(),vaultPortal,annexPlinths:annexPlinths.stats,annexShelters:annexShelters.stats,labEnvelopes:labEnvelopes.stats,revision:'m13-architecture-v2',civic:civic.stats(),checkpoint:checkpoint.stats(),watchPosts:watchPosts.stats(),bioPortal:bioPortal.stats(),bioEquipment:bioEquipment.stats(),bioService:bioService.stats(),bioShadows:bioShadows.stats(),transfer:transfer.stats(),archives:archives.stats(),archivePost:archivePost.stats(),motorDoors:motorDoors.stats(),archiveControls:archiveControls.stats(),staseCare:staseCare.stats(),quarantineEquipment:quarantineEquipment.stats(),truthEquipment:truthEquipment.stats(),truthChamber:truthChamber.stats(),truthShelter:truthShelter.stats(),controlCore:controlCore.stats(),photoSky,skyRenderer:skyDome?'dome':photoSky?'equirectangular':'colour',massifDepth,relief:ridge.geometry.userData.relief,mountedSignCount,ceilingFixtureCount,roomsAdded:authoredSpaces.rooms.length,sheltersAdded:authoredSpaces.shelters.length,doorsAdded:authoredSpaces.doors.length,unresolvedSpaces:authoredSpaces.omitted,batchCount,instances:total,deckCells:cells,originalCells,floorMaterials:floorBatches.size,objectiveStations:markers.size+Object.keys(archiveControls.stations).filter(isM13ArchiveControl).length,scanLoaded,scanFailed,mistSprites:mist.length,foamPatches:foams.length,rails:L.RAILS.length,colliders:L.buildCollisions().length,dressProps:L.DRESS_PROPS.length,annexes:L.ANNEXES.length,ramps:L.RAMPS.length,waterfalls:water.length,pods:containment.stats().pods,containmentRows:containment.stats().rows,containment:containment.stats(),localLights:lightPool.length}),dispose(){blenderResidual?.dispose();technical.dispose();if(disposed)return;disposed=true;neritic.dispose();serverLooms.dispose();if(scene.background===skyMap)scene.background=null;if(skyDome){skyDome.removeFromParent();skyDome.geometry.dispose();skyDome.material.dispose();}skyMap?.dispose();ridge.geometry.dispose();ridge.material.dispose();roofExhaust.dispose();roomObjects.dispose();checkpoint.dispose();watchPosts.dispose();bioPortal.dispose();bioEquipment.dispose();bioService.dispose();bioShadows.dispose();transfer.dispose();archives.dispose();archivePost.dispose();motorDoors.dispose();archiveControls.dispose();staseCare.dispose();quarantineEquipment.dispose();truthEquipment.dispose();truthChamber.dispose();truthShelter.dispose();controlCore.dispose();containment.dispose();civic.dispose();photoKit.dispose();labEnvelopes.dispose();annexShelters.dispose();annexPlinths.dispose();partner.dispose();root.removeFromParent();sun.removeFromParent();}};
}

