import {prepareN18Residual} from './m18-residual-authored.js?v=1';
import {registerCampaignFixture} from './campaign-optics.js?v=1';
import {createTechnicalFloorKit} from './campaign-technical-floor.js?v=1';
import {attachLabPortal} from './m18-lab-portal.js';
import {researchAnnex,attachResearchAnnexes} from './m18-research-annexes.js';
import {bunkerFurniture,renderBunkerInteriors} from './m18-bunker-interiors.js';
import {campaignInstanceSectors} from './campaign-render-sectors.js';
import {attachServerCableLooms} from './server-cable-looms.js';
import {renderFurnitureList} from './m14-room-props.js';
import {planLateRooms} from './m15-m20-room-program.js';
import {createLocalAtmosphere} from './local-atmosphere-fx.js';
import {attachM18LabObservatory} from './m18-lab-observatory.js';
import {attachM18HelixLintels} from './m18-helix-lintels.js';
import {attachM18ShedRoofs} from './m18-shed-roofs.js';
import {renderM18ThresholdCovers} from './m18-threshold-covers.js';
import {bunkerEastWall,renderBunkerApproach} from './m18-bunker-approach.js';
import {archiveFurniture,renderArchiveFurniture} from './m18-archive-interiors.js';
import {archiveFrontWall,renderArchiveApproach} from './m18-archives-approach.js';
import {renderJanusLabEnvelopes} from './m18-janus-lab-envelope.js';
import {attachJanusBenches,JANUS_BENCHES} from './m18-janus-benches.js';
import {renderJanusConcept} from './m18-janus-concept.js';
import {JANUS_ORDERS} from './m18-janus-orders-plan.js';
import {renderJanusOrders} from './m18-janus-orders-art.js';
import {JANUS_LINK} from './m18-janus-link-plan.js';
import {renderJanusLink} from './m18-janus-link-art.js';
import {HELIX_ACCESS} from './m18-helix-entry-plan.js';
import {buildHelixAccess} from './m18-helix-entry-art.js';
import {attachHelixSectorRoofs} from './m18-helix-roofs.js';
import {applyExteriorAtmosphere,gradeExteriorRock,createBeddingGrade} from './campaign-exterior-profiles.js?v=1';
import {createHelixNeuralStack} from './m18-neural-stack.js';
import {createHelixTestimony} from './m18-helix-testimony.js?v=blender-synoptic-1';
import {HELIX_DAWN,paintHelixDepth} from './m18-helix-depth.js';
import {helixRoomDoor,helixCeiling,helixTrailPlaque} from './m18-helix-fixtures.js';
import {renderAnchorBank} from './m18-anchor-bank.js';
import {INSIDE,OUTSIDE,ROAD_WIDTH,ROAD_TILE,SERVICE_WIDTH,SERVICE_TILE,trailSamples} from './m18-floor-spec.js';
import {loadM15Scans} from './m15-scan-materials.js';
import {createVesperSurfaces} from './vesper-surfaces.js';
import {auditRenderedArchitecture} from './campaign-architecture-audit.js';
import {renderCampaignSpaces} from './campaign-space-render.js';
import {createPatrolFleet,animatePatrolRotors} from './patrol-fleet.js';
import {railDetail,pipeDetail,renderInfrastructure} from './infrastructure-detail.js';
import {createMapInfoPanel} from './world-info-panel.js';
import {dressScientific} from './scientific-props.js';
import {dressMechanical} from './mechanical-props.js';
import {dressServiceEquipment,dressServerRack} from './late-service-equipment.js';
import {coverGeometry,coverDetail,facadeTrim} from './late-chapter-architecture.js';
import {createObjectiveStation,tickObjectiveStations} from './physical-objectives.js';
import {createHeroPartnerActor} from './hero-partner-actor.js';
import * as L from './m18-layout.js';
// AEGIS nocturnal siege — authored mobile art kit, instanced solids and texture atlases.
export function createM18Art(T,scene,{quality='normal',webgpu=false,characterId='ghju',mobile=false,spatialBudget=false,loadHeroTexture}={}){
 const low=quality==='low',compact=low||(mobile&&quality!=='high'),root=new T.Group();root.name='M18 — Le prix de la liberté';scene.add(root);
 const separationVapour=createLocalAtmosphere(T,root,[
  {kind:'steam',label:'Soupape du circuit froid du laboratoire',at:[-44.5,15.41,-62.38],wind:[1.24,2.24],life:5.8,rise:.69,spread:1.10,size:1.64,count:5,opacity:.58,range:33}
 ],{low:compact});
 scene.background=new T.Color(0x182939);scene.fog=new T.FogExp2(0x35485b,.0035);applyExteriorAtmosphere(T,scene,18);
 const sun=new T.DirectionalLight(0x99b9e7,1.4);sun.position.set(-80,110,-75);scene.add(sun,new T.HemisphereLight(0x9bbde5,0x38332d,1.28));
 let seed=213;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const mats={},geo={},batch=new Map(),textures=[],markers=new Map(),gens=new Map(),falls=[],fires=[],beacons=[],civil=[];let shieldDome=null,orbA=null,orbB=null,radio=null;
 // Tileable authored surface maps: independent albedo, roughness and tangent-space normal.
 const surfaceSets={};
 function surface(kind){const N=compact?256:512,H=new Float32Array(N*N),R=new Float32Array(N*N),base=new Float32Array(N*N),pi=Math.PI*2;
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
   // Keep fractures in the final physical maps (not the preliminary values overwritten above).
   if(kind==='concrete'){const vein=Math.abs(Math.sin(pi*(2*u+2*v+(med-.5)*.35))),fracture=Math.max(0,1-vein/.028)*Math.max(0,Math.min(1,(macro-.48)*4));const spall=Math.max(0,(fine-.82)*3)*Math.max(0,(med-.54)*2);h-=fracture*.28+spall*.16;c-=fracture*43+spall*36;rough+=fracture*.08;}
   H[i]=h;R[i]=Math.max(.12,Math.min(.98,rough));base[i]=Math.max(22,Math.min(225,kind==='grate'?c:(c*.76+({road:85,concrete:124,steel:145,rock:99}[kind]||130)*.24)));
  }
  function map(mode){const c=document.createElement('canvas');c.width=c.height=N;const ctx=c.getContext('2d'),im=ctx.createImageData(N,N);
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,k=i*4;let red,green,blue;if(mode==='normal'){const dx=(sample(x+1,y)-sample(x-1,y))*.9,dy=(sample(x,y+1)-sample(x,y-1))*.9,len=Math.hypot(dx,dy,1);red=128-dx/len*127;green=128+dy/len*127;blue=128+127/len;}else if(mode==='rough'){red=green=blue=R[i]*255;}else{red=base[i];green=base[i]*(kind==='rock'?.99:1);blue=base[i]*(kind==='steel'?1.055:1.02);}im.data[k]=red;im.data[k+1]=green;im.data[k+2]=blue;im.data[k+3]=255;}ctx.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=compact?2:4;if(mode==='color')t.colorSpace=T.SRGBColorSpace;textures.push(t);return t;}
  return surfaceSets[kind]={map:map('color'),normalMap:map('normal'),roughnessMap:map('rough')};
 }
 const concrete=surface('concrete'),steel=surface('steel'),asphalt=surface('road'),rock=surface('rock'),grate=surface('grate');
 function mat(n,c,r=.75,m=.1,t=null){return mats[n]=new T.MeshStandardMaterial({color:c,roughness:t?1:r,metalness:m,...(t||{}),normalScale:new T.Vector2(m>.45?.42:n==='rock'?.72:.58,m>.45?.42:n==='rock'?.72:.58)});}
 mat('concrete',0xb1b8c4,.83,.04,concrete);mat('rock',0x66717e,.98,.02,rock);mat('steel',0xaab9ca,.42,.67,steel);mat('dark',0x536272,.66,.3,steel);mat('road',0xadb3be,.58,.025,asphalt);mat('grate',0x99a9ba,.65,.65,grate);mat('rust',0x835542,.84,.2,steel);mat('gold',0xc49a4e,.49,.45);mat('white',0xd2d9e1,.64);mat('paint',0xb1c6d2,.62,.05);mat('fabric',0xaaa99c,.9);mat('leaf',0x2c493e,.94);mat('leaf2',0x203e34,.95);mat('rubber',0x191c23,.9);mat('glass',0x33687e,.18,.025);mat('water',0x265575,.22,.015);mat('ceramic',0xd4e3e7,.66,0);mat('redPaint',0x7d2539,.54,.48,steel);mat('yellowPaint',0xd7a23e,.52,.30,steel);mat('copper',0x89694a,.38,.78,steel);mat('polymer',0x293d4b,.75,.07);mat('snow',0xd8e3ec,.93,0);mat('ice',0x8fb6d0,.24,.12);mat('puddle',0x435365,.18,.015);
 const textile=createVesperSurfaces(T,{low:compact});textile.apply(mats.fabric,'fabric');
 const metric=(id,base,tint,metal=.025)=>{const m=mats[id]=mats[base].clone();m.color.setHex(tint);m.metalness=metal;return m;};
 const groundMat=metric('ground','rock',0xffffff);groundMat.vertexColors=true;
 metric('janusFloor','concrete',0x8c9290);metric('archiveFloor','ceramic',0xb4afa3);
 metric('bunkerFloor','concrete',0x6c777b);metric('researchFloor','concrete',0x9c9294);
 metric('labFloor','ceramic',0xb4c4c1);metric('shaftFloor','grate',0x9ca6b0,.53);
 metric('controlFloor','steel',0x75868f,.43);metric('apronFloor','concrete',0x747a80);
 metric('roadRibbon','road',0xa4aab3);metric('serviceRibbon','rock',0xb7aa9c);
 const scanMaterials=loadM15Scans(T,{
  concrete:[mats.concrete,mats.janusFloor,mats.bunkerFloor,mats.researchFloor,mats.apronFloor],
  road:[mats.road,mats.roadRibbon],rust:[mats.rust],steel:[mats.steel,mats.dark,mats.controlFloor],grate:[mats.grate,mats.shaftFloor],
  ceramic:[mats.ceramic,mats.archiveFloor,mats.labFloor],paint:[mats.paint,mats.redPaint,mats.yellowPaint],mountain:[groundMat],gravel:[mats.serviceRibbon]
 },{compact});
 mats.concrete.color.setHex(0xa6aeb6);mats.ceramic.color.setHex(0xd0dce1);mats.paint.color.setHex(0x94a9b5);

 for(const [n,c] of [['pink',0xff278c],['blue',0x50cfff],['red',0xff423e],['warm',0xffb56a],['green',0x74ffb7],['violet',0xb880ff]])mats[n]=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.65,roughness:.24,metalness:0,toneMapped:false});
 gradeExteriorRock(T,18,mats.rock,mats.rockDark,mats.wetRock);
 geo.box=new T.BoxGeometry(1,1,1);geo.cyl=new T.CylinderGeometry(1,1,1,compact?10:12);geo.rock=new T.IcosahedronGeometry(1,compact?1:2);{const p=geo.rock.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.17*Math.sin(x*12.7+y*8.9+z*5.4)+.09*Math.cos(x*23.2-y*17.1+z*13.7);p.setXYZ(i,x*f,y*f,z*f);}geo.rock.computeVertexNormals();}geo.leaf=new T.IcosahedronGeometry(1,0);geo.needles=new T.ConeGeometry(1,1,7);geo.sphere=new T.SphereGeometry(1,12,8);
 const tmp=new T.Object3D();function push(g,m){const key=g+'|'+m+'|'+Math.floor(tmp.position.x/64)+'|'+Math.floor(tmp.position.z/64)+'|'+Math.floor(tmp.position.y/32);if(!batch.has(key))batch.set(key,[]);tmp.updateMatrix();batch.get(key).push(tmp.matrix.clone());}
 function inst(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);push(g,m);}
 const box=(x,y,z,w,h,d,m='steel',ry=0)=>{let g='box';if(['concrete','rock','road','grate','steel','dark'].includes(m)&&Math.max(w,h,d)>5){const bucket=n=>{const k=Math.max(1,Math.round(n/2.5));return k<=4?k:Math.round(k/3)*3;};const W=bucket(w),H=bucket(h),D=bucket(d);g='boxUV-'+W+'-'+H+'-'+D;if(!geo[g]){const b=new T.BoxGeometry(1,1,1),uv=b.attributes.uv;for(let i=0;i<uv.count;i++){const f=Math.floor(i/4),u=f<2?D:W,v=f<2?H:f<4?D:H;uv.setXY(i,uv.getX(i)*u,uv.getY(i)*v);}geo[g]=b;}}inst(g,m,x,y,z,w,h,d,0,ry,0);};
 const cyl=(x,y,z,r,h,m='steel')=>inst('cyl',m,x,y,z,r,h,r);
 function beam(a,b,w=.12,m='steel',g='box'){let av=new T.Vector3(...a),bv=new T.Vector3(...b),d=bv.clone().sub(av);if(d.length()<.001)return;tmp.position.copy(av.add(bv).multiplyScalar(.5));tmp.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());tmp.scale.set(w,d.length(),w);push(g,m);}
 function mesh(g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);root.add(o);return o;}
 // Diegetic signs: distinct faction emblems, condensed readable labels, small technical metadata.

 // Actual signage: painted aluminium face, gasket, housing, fasteners and wall brackets.
 // Preserve authored wording, pose and scale; the common physical sign renderer owns the design.
 let mountedSignCount=0,ceilingFixtureCount=0;
 function sign(text,x,y,z,w=4,h=1,color='#a7e8ff',opts={}){
  const scope=opts.faction==='ordre'?'ORDRE / SECTEUR 18':opts.faction==='aegis'?'AEGIS / SECTEUR 18':/ORDRE|HELIX|JANUS/i.test(text)?'INFRASTRUCTURE / SECTEUR 18':'VESPER / SECTEUR 18';
  const board=createMapInfoPanel(T,{title:String(text),subtitle:opts.sub||'',sector:scope,width:w,height:h,family:opts.family,low:compact,style:'physical',wear:opts.mounted ? .33 : .58});
  board.position.set(x,y,z);board.rotation.y=opts.yaw||0;root.add(board);
  board.traverse(o=>{
   const m=o.material;if(!m?.map)return;textures.push(m.map);
   if(opts.mounted){m.side=T.FrontSide;m.emissiveMap=m.map;m.emissive.setHex(0xffffff);m.emissiveIntensity=.33;}
  });
  if(opts.mounted)mountedSignCount++;
  return board;
 }
 const mounted=(p)=>sign(p.title,p.x,p.y,p.z,p.w,p.h,undefined,{yaw:p.yaw,sub:p.sub,family:p.family,mounted:true});
 const mount=(p)=>box(p.x,p.y,p.z,p.w,p.h,p.d,'steel',p.yaw||0);

 const testimony=createHelixTestimony(T,root,{compact});
 const noTestimonyMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 const lightSources=[],lightPool=Array.from({length:compact?3:5},()=>{const l=new T.PointLight(0xffffff,0,20,2);root.add(l);return l;});function light(x,y,z,color,energy=18,range=18){const l={position:new T.Vector3(x,y,z),color,intensity:energy,distance:range};lightSources.push(l);return l;}let lastLight=-10;function updateLights(t,p){if(t-lastLight>.18||t<lastLight){lastLight=t;const x=p?.x??-103,y=(p?.elevation??4)+1.5,z=p?.z??76;const selected=lightSources.map(l=>({l,d:Math.hypot(l.position.x-x,l.position.y-y,l.position.z-z)})).filter(a=>a.d<a.l.distance+12).sort((a,b)=>a.d-b.d).slice(0,lightPool.length);lightPool.forEach((l,i)=>{const a=selected[i]?.l;l.userData.source=a||null;if(a){l.position.copy(a.position);l.color.setHex(a.color);l.distance=a.distance;}});}lightPool.forEach(l=>{l.intensity=l.userData.source?.intensity||0;});}
 function rail(a,b){renderInfrastructure(railDetail(a,b,{compact}),{box,beam});}

 const Y=L.Y,pods=[],water=[],coreParts=[];
 // Physical neon tube, support profile, electrical endcaps and metal clips.
 function tube(a,b,col='pink'){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A).normalize();if(A.distanceTo(B)<.35)return;
 beam([a[0],a[1]-.15,a[2]],[b[0],b[1]-.15,b[2]],.13,'dark','cyl');beam(A.clone().addScaledVector(v,.12).toArray(),B.clone().addScaledVector(v,-.12).toArray(),.055,col,'cyl');
 for(const t of [0,.5,1]){const x=A.clone().lerp(B,t);beam(x.clone().addScaledVector(v,-.075).toArray(),x.clone().addScaledVector(v,.075).toArray(),.10,'steel','cyl');}const m=A.clone().lerp(B,.5);light(m.x,m.y,m.z,col==='blue'?0x49cfff:col==='warm'?0xffb56a:0xff278c,22,12);}
 function pipe(a,b,r=.3){renderInfrastructure(pipeDetail(a,b,r,{compact}),{box,beam});}

 // Vertical complex: every playable deck and ramp is built from authoritative layout.
 const glass=new T.MeshPhysicalMaterial({color:0x6eb9db,roughness:.19,metalness:.10,transparent:true,opacity:.30,depthWrite:false,side:T.DoubleSide});
 const ring=(x,y,z,r,t,m='steel',n=64)=>{const o=mesh(new T.TorusGeometry(r,t,6,n),mats[m],x,y,z);o.rotation.x=Math.PI/2;return o;};
 // All exterior walking surfaces are the mountain heightfield itself. No platform meshes.
 // Thin, flush interior floors only, with physical walls, equipment and overhead architecture.
 function applyFloor(r,profile,bias){
  const g=new T.PlaneGeometry(r.w,r.d),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*r.w/profile.tile,uv.getY(i)*r.d/profile.tile);
  const o=mesh(g,mats[profile.mat],r.x,r.height+bias,r.z);o.rotation.x=-Math.PI/2;o.name=r.label+' / sol';
 }
 for(const r of L.FLOORS)if(OUTSIDE[r.id])applyFloor(r,OUTSIDE[r.id],.040);
 const technical=createTechnicalFloorKit(T,root,{low:compact});
 for(const r of L.ROOMS){
  if(['sector-1','sector-2','sector-3','sector-5','sector-6','sector-7'].includes(r.id))
   technical.add(r.id,r,{y:r.height+.061,details:['sector-3','sector-5','sector-7'].includes(r.id)});
  else applyFloor(r,INSIDE[r.id],.058);
 }
 // Glass-walled offices, labs and data galleries. Doorways remain open.
 const vent=new T.Mesh(new T.CylinderGeometry(.202,.28,.46,compact?10:16),mats.steel);
 vent.position.set(-44.5,15.41,-62.69);vent.rotation.x=Math.PI/2;root.add(vent);
 const ventLip=new T.Mesh(new T.TorusGeometry(.197,.037,5,compact?10:16),mats.paint);
 ventLip.position.set(-44.5,15.41,-62.45);root.add(ventLip);
 vent.name='M18 / bouche de détente du laboratoire';ventLip.name='M18 / collerette de détente';
 const labObservatory=attachM18LabObservatory(T,root,L.ROOMS.find(r=>r.id==='sector-5'),mats);
 const helixLintels=attachM18HelixLintels(T,root,L.ROOMS,mats,{omit:new Set(['sector-3'])});
 const roomDoors=[],helixRoofs=attachHelixSectorRoofs(T,root,L.ROOMS,mats,{compact,omit:new Set(['sector-1'])});
 const janusConcept=renderJanusConcept(T,root,L.ROOMS.find(r=>r.id==='sector-1'),mats,{compact});
 for(const r of L.ROOMS){
  const y=r.height;box(r.x,y+r.h+.18,r.z,r.w+.5,.36,r.d+.5,'dark');
  for(let k=-r.w/2+2;k<r.w/2;k+=5)box(r.x+k,y+r.h-.24,r.z,.23,.35,r.d,'steel');
  const door=helixRoomDoor(r);roomDoors.push(door.housing);mount(door.housing);door.signs.forEach(mounted);
  const ceiling=helixCeiling(r);ceilingFixtureCount+=ceiling.length;
  for(const c of ceiling){
   box(c.x,c.y,c.z,c.w,c.h,c.d,c.m);
   if(c.m==='blue'||c.m==='warm'){light(c.x,c.y-.23,c.z,c.m==='blue'?0x71d2ff:0xffae6c,29,12);registerCampaignFixture(root,{position:[c.x,c.y,c.z],color:c.m==='blue'?0x71d2ff:0xffae6c,size:[c.w,c.h,c.d],kind:'ceiling'});}
  }
 }
 // Render actual solid walls rather than near-invisible glass shells.
 for(const p of L.WALLS){if(archiveFrontWall(p))continue;const {x,z,y,w,d,h}=p;box(x,y+h/2,z,w,h,d,'concrete');box(x,y+.24,z,w+.035,.38,d+.035,'dark');box(x,y+h-.24,z,w+.04,.28,d+.04,'steel');}
 // Functional equipment, no random objects in the path.
 geo.profiledCover=coverGeometry(T);
 for(const wall of L.WALLS)if(!archiveFrontWall(wall)&&!bunkerEastWall(wall))facadeTrim(box,wall,{compact});
 const bunkerApproach=renderBunkerApproach(T,root,L.WALLS,mats,L.groundSample,{compact,light});
 const labPortal=attachLabPortal(T,root,L.ROOMS.find(r=>r.id==='sector-5'),L.WALLS,mats,{compact,light});
 const archiveApproach=renderArchiveApproach(T,root,L.WALLS,mats,L.groundSample,{compact,light});
 const authoredSpaces=L.chapterSpaces(),roomPlans=planLateRooms(authoredSpaces,18),dressedIds=new Set(roomPlans.map(f=>f.id));
 renderCampaignSpaces({...authoredSpaces,furniture:authoredSpaces.furniture.filter(f=>!dressedIds.has(f.id))},{box,beam,sign,light,compact,floors:L.FLOORS});
 const serverLooms=attachServerCableLooms(T,root,18,L,{compact:compact});
 const roomFurniture=renderFurnitureList(T,roomPlans.filter(p=>!Object.hasOwn(JANUS_BENCHES,p.id)&&!archiveFurniture(p)&&!bunkerFurniture(p)&&!researchAnnex(p)),{geo,mats,mesh});
 const bunkerInteriors=renderBunkerInteriors(T,root,roomPlans,mats,{compact,light});
 const researchBenches=attachResearchAnnexes(T,root,roomPlans,mats,{compact,light,fallback:list=>renderFurnitureList(T,list,{geo,mats,mesh})});
 const archiveInteriors=renderArchiveFurniture(T,root,roomPlans,mats,{compact,light});
 const janusLabEnvelopes=renderJanusLabEnvelopes(T,root,authoredSpaces.rooms,mats,{compact,light});
 const janusBenches=attachJanusBenches(T,root,roomPlans,{compact,light,fallback:list=>renderFurnitureList(T,list,{geo,mats,mesh})});
 for(const p of L.PROPS){const {x,y,z,w,d,h,material:k}=p;if(dressMechanical(p,{box,cyl,beam,compact}))continue;if(dressScientific(p,{box,cyl,beam,compact}))continue;
  if(k==='medbed'){box(x,y+.22,z,3.0,.3,2.2,'dark');box(x,y+.56,z,2.1,.42,1.25,'steel');box(x,y+.87,z,3.35,.18,1.62,'steel');box(x,y+1.02,z,3.18,.18,1.52,'ceramic');box(x-1.15,y+1.17,z,.62,.18,1.42,'ceramic');for(const q of [-1,1]){beam([x-1.05,y+1.28,z+q*.81],[x+1.05,y+1.28,z+q*.81],.055,'steel','cyl');}box(x+1.35,y+1.4,z-.5,.40,.6,.35,'dark');box(x+1.35,y+1.4,z-.30,.31,.43,.035,'blue');}else if(k==='pod'){cyl(x,y+.25,z,1.35,.5,'dark');cyl(x,y+3.02,z,1.25,.45,'steel');mesh(new T.CylinderGeometry(1.12,1.12,2.5,24,1,true),glass,x,y+1.62,z);inst('sphere','blue',x,y+2.15,z,.30,.34,.30);cyl(x,y+1.2,z,.32,1.4,'blue');for(const q of [-1,1]){box(x+q*1.13,y+1.6,z,.14,2.8,.14,'steel');tube([x+q*1.0,y+.6,z+.28],[x+q*1.0,y+2.6,z+.28],'blue');}light(x,y+2,z,0x4accff,16,8);}
  else if(k==='rack'){dressServerRack(p,{box,cyl,beam,compact});}
  else if(k==='gate'){box(x,y+1.65,z,w,3.3,d,'dark');for(const q of [-1,1]){box(x+q*1.6,y+1.7,z+.8,.25,3.2,.3,'steel');tube([x+q*1.6,y+.3,z+1],[x+q*1.6,y+3,z+1],'pink');}}
  else if(k==='cover'){const height=Math.min(h,1.56);inst('profiledCover','concrete',x,y,z,w,height,d);coverDetail(box,x,y,z,w,height,d,{compact});}
  else{for(const q of [-1,1])box(x+q*1.45,y+.48,z,.65,.95,d*.78,'dark');box(x,y+1.02,z,w,.16,d,'steel');box(x,y+1.65,z-.65,w*.63,1.05,.18,'dark');box(x,y+1.65,z-.53,w*.57,.88,.035,'blue');for(let j=0;j<9;j++)box(x-w*.34+j*w*.085,y+1.13,z+.35,.12,.03,.28,'rubber');}
 }

 // Detailed industrial families with bounded dimensions and physical subcomponents.
 geo.chamfer=new T.BoxGeometry(1,1,1,4,4,4);{const p=geo.chamfer.attributes.position;for(let i=0;i<p.count;i++){const v=new T.Vector3(p.getX(i),p.getY(i),p.getZ(i)),c=v.clone().clampScalar(-.42,.42),a=v.sub(c).normalize().multiplyScalar(.08).add(c);p.setXYZ(i,a.x,a.y,a.z);}geo.chamfer.computeVertexNormals();}
 const rounded=(x,y,z,w,h,d,m)=>inst('chamfer',m,x,y,z,w,h,d);
 for(const p of L.EQUIPMENT){const {x,y,z,w,d,h,material:k}=p;if(dressServiceEquipment(p,{box:rounded,cyl,beam,compact}))continue;if(dressMechanical(p,{box:rounded,cyl,beam,compact}))continue;if(dressScientific(p,{box:rounded,cyl,beam,compact}))continue;const B=(a,b,c,ww,hh,dd,m='steel')=>rounded(x+a,y+b,z+c,ww,hh,dd,m);
  const C=(a,b,c,r,hh,m='steel')=>cyl(x+a,y+b,z+c,r,hh,m);for(const q of [-1,1])for(const v of [-1,1])B(q*w*.36,.12,v*d*.34,.30,.24,.34,'rubber');
  if(k==='coolant'){C(0,1.1,0,.95,1.9,'steel');C(0,.24,0,1.03,.25,'dark');C(0,2.06,0,1.03,.18,'dark');C(0,2.3,0,.27,.30,'steel');for(const q of [-1,1]){C(q*1.28,1.0,0,.19,1.65,'copper');B(q*1.28,1.95,0,.44,.16,.38,'steel');}B(0,1.1,1.0,.85,.43,.10,'dark');B(0,1.1,1.07,.71,.32,.035,'blue');}
  else if(k==='generator'||k==='transformer'){B(0,.82,0,3.05,1.35,2.4,'dark');B(0,1.6,0,2.8,.30,2.2,'steel');for(let i=0;i<9;i++){B(-1.2+i*.30,.85,1.23,.12,1.12,.11,'steel');}for(const q of [-1,1]){C(q*.82,1.97,0,.20,.60,'ceramic');for(let i=0;i<5;i++)C(q*.82,1.74+i*.11,0,.28,.06,'ceramic');C(q*.82,2.27,0,.08,.16,'copper');}B(0,.72,1.29,.61,.34,.07,'yellowPaint');}
  else if(k==='antenna'){C(0,.26,0,1.0,.36,'dark');C(0,1.0,0,.20,1.65,'steel');const dish=mesh(new T.SphereGeometry(1.05,24,12,0,Math.PI*2,0,Math.PI*.36),mats.steel,x,y+1.65,z);dish.rotation.x=Math.PI*.26;dish.scale.set(1, .50,1);for(const q of [-1,1])beam([x+q*.71,y+1.82,z],[x,y+2.28,z+.32],.07,'steel','cyl');B(0,2.27,.32,.24,.24,.29,'dark');}
  else if(k==='barrier'){B(0,.18,0,3.1,.3,1.9,'concrete');for(const q of [-1,1]){B(q*1.22,.81,0,.44,1.22,.46,'steel');B(q*1.22,1.48,0,.31,.12,.31,'warm');}for(let i=0;i<5;i++)B(-1.1+i*.55,.76,0,.50,.24,.16,i%2?'dark':'yellowPaint');}
  else if(k==='utility'){B(0,1.05,0,2.7,1.85,1.65,'dark');B(0,1.06,.84,2.45,1.63,.08,'steel');B(0,1.1,.90,.035,1.60,.04,'dark');for(const q of [-1,1]){B(q*.18,1.05,.95,.06,.25,.05,'rubber');for(let i=0;i<6;i++)B(q*.68,.54+i*.085,.91,.68,.035,.035,'dark');}}
  else{B(0,.83,0,3.05,1.4,2.35,'dark');for(const q of [-1,1]){B(q*1.30,.82,0,.17,1.5,2.4,'steel');B(0,1.29,q*1.19,2.95,.13,.055,'yellowPaint');for(let j=0;j<6;j++)B(-1.1+j*.44,.80,q*1.20,.075,.86,.065,'steel');}B(0,1.53,0,3.05,.16,2.35,'steel');}
 }
 // The existing consoles and pods now have visible housings, cable connectors, fasteners and panel seams.
 for(const p of L.PROPS){const {x,y,z,w,d,material:k}=p;
  if(k==='pod'){for(const q of [-1,1]){pipe([x+q*1.32,y+.24,z-.55],[x+q*1.32,y+2.84,z-.55],.085);box(x+q*1.22,y+.48,z+.7,.27,.26,.20,'dark');}for(let i=0;i<8;i++){const a=i*Math.PI/4;box(x+Math.cos(a)*1.06,y+.51,z+Math.sin(a)*1.06,.16,.09,.16,'steel');}}
  else if(k==='rack'){for(const q of [-1,1]){box(x+q*.95,y+3.19,z,1.52,.13,2.35,'steel');for(let i=0;i<4;i++)box(x+q*.95,y+3.28,z-.65+i*.42,1.15,.04,.085,'rubber');for(let i=0;i<6;i++)box(x+q*.95+.48,y+.40+i*.42,z+1.38,.055,.10,.035,'rubber');}}
  else if(k==='desk'||k==='terminal'){rounded(x,y+1.18,z-.57,w*.67,.18,.28,'dark');for(const q of [-1,1]){box(x+q*w*.30,y+1.16,z+.40,.19,.08,.20,'dark');box(x+q*w*.30,y+1.22,z+.40,.12,.045,.13,'green');}pipe([x+w*.32,y+.14,z-.9],[x+w*.32,y+1.0,z-.9],.045);}
 }


const memoryOrbs=[],alarmLamps=[];const feature=L.MACHINES[0],lastFeature=L.MACHINES[1];
 for(const p of L.MACHINES){
  const {x,y,z}=p,isShaft=p.id==='feature';
  const B=(a,b,c,w,h,d,m)=>rounded(x+a,y+b,z+c,w,h,d,m);
  B(0,.12,0,5.9,.24,4.82,'dark');
  cyl(x,y+.43,z,2.14,.56,'steel');
  cyl(x,y+.82,z,1.78,.25,'dark');
  for(const q of [-1,1]){
   for(const f of [-1,1]){
    B(q*2.55,1.93,f*1.87,.48,3.73,.48,'steel');
    B(q*2.55,1.09,f*1.87,.55,.43,.55,'dark');
    beam([x+q*2.55,y+2.90,z+f*1.87],[x+q*1.74,y+4.65,z+f*1.39],.19,'steel');
   }
   pipe([x+q*2.17,y+.37,z-2],[x+q*2.17,y+3.52,z-2],.13);
   B(q*2.64,.38,0,.41,.75,2.45,'dark');
   B(q*2.61,2.57,0,.41,.19,3.62,'steel');
   B(q*2.54,2.63,0,.32,.075,3.20,isShaft?'blue':'warm');
  }
  B(0,4.72,-1.3,3.5,.27,.43,'steel');
  B(0,4.72,1.3,3.5,.27,.43,'steel');
  if(!isShaft){
   B(0,1.72,.15,2.87,1.6,1.12,'dark');
   B(0,2.13,.73,2.54,.27,.095,'warm');
   for(let i=0;i<6;i++)B(-.95+i*.38,1.58,.74,.19,.19,.095,'steel');
  }
 }
 const fx=feature.x,fy=feature.y,fz=feature.z;
 // Mounted optical layers replace the duplicated loose wireframes.
 const neuralStack=createHelixNeuralStack(T,root,mats,feature,{compact});
 const cooling=light(fx,fy+3.85,fz,0x66bfff,29,13);let isolated=false;
 box(fx,fy+4.74,fz+1.56,3.54,.56,.45,'steel');
 mounted({title:'HELIX / JANUS',sub:'MODÈLE NEURONAL',x:fx,y:fy+4.74,z:fz+1.823,w:3.26,h:.39,family:'industrial'});
 for(const p of roomDoors){
  const nx=Math.sin(p.yaw),nz=Math.cos(p.yaw),x=p.x+nz*3.48+nx*.40,z=p.z-nx*3.48+nz*.40,y=p.y+.21;
  box(x,y,z,.27,.25,.23,'dark',p.yaw);
  const o=mesh(new T.SphereGeometry(.072,9,6),new T.MeshBasicMaterial({color:0x382122}),x+nx*.12,y,z+nz*.12);alarmLamps.push(o);
 }
 const exit=lastFeature;
 box(exit.x-2.78,exit.y+2.71,exit.z,.223,.62,3.60,'steel');
 mounted({title:'ACCÈS AU CŒUR',sub:'ACCÈS TECHNIQUE',x:exit.x-2.929,y:exit.y+2.71,z:exit.z,yaw:-Math.PI/2,w:3.37,h:.44,family:'restricted'});
 const {x:ex,z:ez}=HELIX_ACCESS,ey=L.groundSample(ex,ez);
 const entry=buildHelixAccess(T,root,mats,L.groundSample,{compact});
 for(const q of [-1,1])mounted({title:q===1?'ENTRÉE HELIX':'SORTIE HELIX',sub:'ACCÈS DE SERVICE',x:ex,y:ey+3.084,z:ez+q*2.047,yaw:q===1?0:Math.PI,w:2.36,h:.259,family:'industrial'});
 light(ex,ey+2.60,ez+2.34,0xffddb5,18,8);
 light(ex,ey+2.54,ez-.74,0xcfe8ff,16,8);
 const janusLink=renderJanusLink(T,root,mats,L.groundSample,{compact});
 for(const [i,p] of JANUS_LINK.enclosures.entries())light(p.x,L.groundSample(p.x,JANUS_LINK.serviceZ)+2.73,JANUS_LINK.serviceZ-.78,i===1?0xffd6a9:0xc2e2ff,43,16);
 for(const d of [-1,1])light(-68.87,L.groundSample(-68.87,130)+3.21,130+d*3.13,0xffe6c6,41,12);
 const thresholdCovers=renderM18ThresholdCovers(T,root,mats,{entry:false});
 // Mountain silhouettes and atmospheric sunset: soft haze rather than overtexturing.
 const skyCanvas=document.createElement('canvas');skyCanvas.width=1024;skyCanvas.height=512;const sc=skyCanvas.getContext('2d'),grad=sc.createLinearGradient(0,0,0,512);grad.addColorStop(0,'#11192f');grad.addColorStop(.42,'#29334d');grad.addColorStop(.62,'#76506c');grad.addColorStop(.75,'#ce805e');grad.addColorStop(1,'#343348');sc.fillStyle=grad;sc.fillRect(0,0,1024,512);const skyTex=new T.CanvasTexture(skyCanvas);skyTex.colorSpace=T.SRGBColorSpace;textures.push(skyTex);const sky=mesh(new T.SphereGeometry(800,32,16),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,fog:false,depthWrite:false}),0,30,0);

 // Ground is a contiguous sculpted mesh with mesa plateaux directly beneath registered walking surfaces.
 let photoSky=false, disposed=false;
 const skyTask=new T.TextureLoader().loadAsync(new URL(HELIX_DAWN,import.meta.url).href).then(tex=>{
  if(disposed){tex.dispose();return;}
  tex.colorSpace=T.SRGBColorSpace;textures.push(tex);
  const uv=sky.geometry.getAttribute('uv');
  for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
  uv.needsUpdate=true;sky.material.map=tex;sky.material.toneMapped=false;sky.material.needsUpdate=true;
  sky.rotation.y=.51;photoSky=true;
 }).catch(()=>{});
 applyExteriorAtmosphere(T,scene,18,{sky,photo:true});
 sky.userData.noWorldShadow=true;sky.frustumCulled=false;sky.renderOrder=-1000;
 // Nonuniform mesh: exact 2 m gameplay grid, coarse distant mountains. Same triangle order as groundSample.
 const coords=(m)=>{const out=[];for(let v=-m;v< -190;v+=10)out.push(v);for(let v=-190;v<=190;v+=2)out.push(v);for(let v=200;v<=m;v+=10)out.push(v);return out;},xs=coords(340),zs=coords(330),verts=[],uvs=[],colors=[],indices=[];
 const compacted=new T.Color(0x8e8880),outer=new T.Color(0x696761);
 const bedding=createBeddingGrade(T,18);
 for(const z of zs)for(const x of xs){const y=L.groundSample(x,z),t=L.inside(x,z)?compacted:outer;verts.push(x,y,z);uvs.push(x/90,-z/90);const tone=bedding(t,x,y,z,!L.inside(x,z));colors.push(tone.r,tone.g,tone.b);}
 for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++){const a=j*xs.length+i,b=a+xs.length,c=b+1,d=a+1;indices.push(a,b,d,b,c,d);}
 const terrain=new T.BufferGeometry();terrain.setAttribute('position',new T.Float32BufferAttribute(verts,3));terrain.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3));terrain.setIndex(indices);terrain.computeVertexNormals();const ground=mesh(terrain,groundMat,0,0,0);ground.name='Massif / terrain continu';
 // Winding road markings and compacted gravel follow the actual terrain triangles.
 function trace(points,width,mat,tile,bias){
  const p=[],u=[],ix=[],samples=trailSamples(points,L.groundSample);
  for(const [j,s] of samples.entries()){
   for(const q of [-1,1]){
    const x=s.x+q*width*.5*s.nx,z=s.z+q*width*.5*s.nz;
    p.push(x,L.groundSample(x,z)+bias,z);u.push((q+1)*.5*width/tile,s.along/tile);
   }
   if(j){const v=j*2;ix.push(v-2,v,v-1,v-1,v,v+1);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();
  const o=mesh(g,mat,0,0,0);o.name='Voie HELIX / sol continu';
 }
 for(const [i,r] of L.EXPLORATION.entries())trace(r.points,SERVICE_WIDTH,mats.serviceRibbon,SERVICE_TILE,.012+i*.004);
 trace(L.STREET,ROAD_WIDTH,mats.roadRibbon,ROAD_TILE,.032);
 // Archive terminals are rendered once at the authoritative collision position below.
 // Sparse gravel and snow shoulder details, no continuous retaining boxes.
 for(const f of L.TERRACES)for(let i=0;i<12;i++){const x=f.x+(rnd()-.5)*f.w,z=f.z+(rnd()-.5)*f.d;box(x,L.groundSample(x,z)+.012,z,.28,.024,.22,'dark');}
 // Small physical wayfinding plates, installed at trail junctions.
 for(const r of L.EXPLORATION){
  const m=helixTrailPlaque(r,L.groundSample),nx=Math.sin(m.yaw),nz=Math.cos(m.yaw);
  for(const f of m.feet){box(f.x,(f.y+m.y+.12)/2,f.z,.12,Math.max(.5,m.y+.12-f.y),.12,'steel');box(f.x,f.y+.06,f.z,.36,.12,.36,'concrete');}
  box(m.x,m.y,m.z,m.span,.56,.18,'dark',m.yaw);
  mounted({title:r.label,sub:'PASSAGE / ACCÈS LOCAL',x:m.x+nx*.127,y:m.y,z:m.z+nz*.127,yaw:m.yaw,w:2.52,h:.42,family:r.id==='supply'?'aegis':'resistance'});
 }
 const mistC=document.createElement('canvas');mistC.width=mistC.height=128;const mc=mistC.getContext('2d'),mg=mc.createRadialGradient(64,64,2,64,64,64);mg.addColorStop(0,'rgba(195,202,224,.58)');mg.addColorStop(1,'rgba(195,202,224,0)');mc.fillStyle=mg;mc.fillRect(0,0,128,128);const mt=new T.CanvasTexture(mistC);textures.push(mt);const mm=new T.SpriteMaterial({map:mt,transparent:true,opacity:.38,depthWrite:false});const mist=[];for(let j=0;j<(compact?18:32);j++){const o=new T.Sprite(mm),x=(rnd()-.5)*430,z=(rnd()-.5)*400,y=-22+rnd()*15;o.position.set(x,y,z);o.scale.set(80+rnd()*45,19+rnd()*10,1);root.add(o);mist.push({o,x,y,z});}
 // Distant surveillance drones; no collision with player path.
 const drones=createPatrolFleet(T,mats,{compact,count:6});drones.forEach(g=>root.add(g));
 let janusOrders=null;
 for(const it of L.objectiveStations()){
  if(it.automatic)continue;
  if(it.id===JANUS_ORDERS.id){
    janusOrders=renderJanusOrders(T,root,mats,it,{compact});
    markers.set(it.id,{r:janusOrders.lamp,done:false,active:false});
    light(it.x,it.y+2.55,it.z+.66,0xffe6be,27,9);
    continue;
  }
  const station=createObjectiveStation(T,root,it,{chapter:18,low:compact,y:it.y??L.groundSample(it.x,it.z)});markers.set(it.id,{station,r:station.lamp,done:false,active:false});}
 for(const it of L.EXPLORATION_LOGS){const {x,z}=L.terminalPosition(it);const station=createObjectiveStation(T,root,{...it,x,z,log:true},{chapter:18,low:compact,y:L.groundSample(x,z),archive:true});markers.set(it.id,{station,r:station.lamp,done:false,active:false});}
 const anchorBank=renderAnchorBank(T,{geo,mats,box,cyl,inst,beam,sign,light,compact});
 const helixDepth=paintHelixDepth({box,beam,inst,cyl},{compact,omitOldShedRoofs:true,omitExterior:p=>archiveFrontWall(p)||bunkerEastWall(p)});
 const shedRoofs=attachM18ShedRoofs(T,{mats,mesh});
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
 }
 const partner=createHeroPartnerActor(T,scene,{characterId,low:compact,loadHeroTexture,showcase:{x:-130,y:12,z:140}});let alert=false;
 function markDone(id,val=true){const p=markers.get(id);if(p){p.done=val;if(p.station)p.station.setState(val,p.active,{palette:{done:0x74ffb7,active:0x50cfff,idle:0x384c62}});else p.r.material.color.setHex(val?0x74ffb7:p.active?0x50cfff:0x384c62);}if(id==='s3-0'||id==='s3-1')bunkerApproach.update(markers.get('s3-0')?.done,markers.get('s3-1')?.done);if(id==='s3-0')bunkerInteriors.update(val);if(id==='truth')anchorBank.setCalibrated(val);if(id==='arena')alert=val;if(id==='wave-b'){isolated=val;serverLooms.setCircuitPower('helix-forge-donnees',!val);neuralStack.setIsolated(val);cooling.intensity=val?4:29;}}
 let blenderResidual=null;const ready=Promise.all([partner.ready,scanMaterials.ready,skyTask,testimony.ready,janusBenches.ready,researchBenches.ready]).then(()=>{janusLabEnvelopes.fitMaps();archiveApproach.fitMaps?.();bunkerApproach.fitMaps?.();}).then(async()=>{blenderResidual=await prepareN18Residual(T,scene,{low:compact});blenderResidual?.apply();});
 return {root,sun,auditArchitecture:()=>auditRenderedArchitecture(T,root,[...L.WALLS,...authoredSpaces.walls],authoredSpaces.furniture),partner,ready,build(){},setDoor(){},setLine(){},openPortal(){},adapt(){},markDone,setResonance(){},setAvailable(ids){for(const [id,p] of markers){p.active=ids.includes(id);markDone(id,p.done);}},update(t,dt,camera,player,{stage,hold,time=t}={}){tickObjectiveStations(markers,dt);separationVapour.update(t,camera,{enabled:!hold||hold.name!=='truth'});const orders=markers.get(JANUS_ORDERS.id);janusOrders?.update({done:orders?.done,available:orders?.active,hold});testimony.update({stage,hold,player,timestamp:time,reduced:!!noTestimonyMotion?.matches});if(camera)camera.getWorldPosition(sky.position);updateLights(t,player);for(const m of memoryOrbs){m.g.position.y=m.y+.08*Math.sin(t*1.4);m.g.rotation.y=t*.3;}for(const m of alarmLamps)m.material.color.setHex(alert&&Math.sin(t*5)>0?0xff3344:0x382122);for(let i=0;i<drones.length;i++){const a=t*.14+i*Math.PI/3;drones[i].position.set(-20+Math.cos(a)*112,40+i*3,-65+Math.sin(a)*95);drones[i].rotation.y=-a;animatePatrolRotors(drones[i],t);}mist.forEach((m,i)=>m.o.position.set(m.x+Math.sin(t*.08+i)*9,m.y,m.z));partner.update(t,dt,camera,{pulse:0});},stats:()=>({blenderResidual:blenderResidual?.report,technicalFloor:technical.stats(),entry:entry.stats,janusLink:janusLink.stats,janusOrders:janusOrders?.stats(),janusConcept:janusConcept.stats,spatialParts,serverCables:serverLooms.stats,roomFurniture,atmosphere:separationVapour.stats(),labObservatory:labObservatory.stats,helixLintels:helixLintels.stats,thresholdCovers:thresholdCovers.stats,helixRoofs:helixRoofs.stats,photoSky,janusBenches:janusBenches.stats(),janusLabEnvelopes:janusLabEnvelopes.stats,archiveApproach:archiveApproach.stats,archiveInteriors:archiveInteriors.stats,bunkerApproach:bunkerApproach.stats(),bunkerInteriors:bunkerInteriors.stats(),researchBenches:researchBenches.stats(),labPortal:labPortal.stats,helixDepth,shedRoofs:shedRoofs.stats,testimony:testimony.stats(),mountedSignCount,ceilingFixtureCount,anchorBank:anchorBank.stats(),scans:scanMaterials.stats(),objectiveStations:L.objectiveStations().length,shaftIsolated:isolated,neuralStack:neuralStack.stats(),revision:'m18-art-v2-seuil-separation',roomsAdded:authoredSpaces.rooms.length,sheltersAdded:authoredSpaces.shelters.length,doorsAdded:authoredSpaces.doors.length,unresolvedSpaces:authoredSpaces.omitted,instances:total,batchCount:batch.size,colliders:L.buildCollisions().length,zones:L.FLOORS.length,platforms:0,exploration:L.EXPLORATION.length,ramps:L.RAMPS.length,props:L.PROPS.length+L.EQUIPMENT.length+L.PODS.length,grounded:L.GROUNDED.length,terraces:L.TERRACES.length}),dispose(){technical.dispose();if(disposed)return;disposed=true;blenderResidual?.dispose();serverLooms.dispose();roomFurniture.dispose();helixRoofs.dispose();janusConcept.dispose();janusBenches.dispose();janusLabEnvelopes.dispose();archiveApproach.dispose();archiveInteriors.dispose();bunkerApproach.dispose();bunkerInteriors.dispose();researchBenches.dispose();labPortal.dispose();helixLintels.dispose();labObservatory.dispose();separationVapour.dispose();vent.geometry.dispose();ventLip.geometry.dispose();entry.dispose();janusLink.dispose();janusOrders?.dispose();thresholdCovers.dispose();shedRoofs.dispose();sky.geometry.dispose();sky.material.map?.dispose();sky.material.dispose();textile.dispose();scanMaterials.dispose();testimony.dispose();neuralStack.dispose();partner.dispose();root.removeFromParent();sun.removeFromParent();}};
}
