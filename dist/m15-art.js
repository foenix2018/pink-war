import {campaignInstanceSectors} from './campaign-render-sectors.js';
import {automaticStage} from './campaign-zone-progression.js';
import {renderFurnitureList} from './m14-room-props.js';
import {planLateRooms} from './m15-m20-room-program.js';
import {createM15Source} from './m15-local-atmosphere.js?v=1';
import {attachM15GlacierDome} from './m15-glacier-observatory.js';
import {attachM15EntryPortals} from './m15-entry-portals.js';
import {isM15ServiceFacade,attachM15ServiceFacades} from './m15-service-facades.js';
import {applyExteriorAtmosphere,gradeExteriorRock,createBeddingGrade,CAMPAIGN_EXTERIORS} from './campaign-exterior-profiles.js?v=1';
import {createC01Facade} from './m15-facade-c01.js?v=ciel';
import {createBlueLab} from './m15-blue-lab.js?v=1';
import {buildAlpineStation,alpineActualHeight} from './m15-alpine-station.js';
import {Assembly,matrix} from './geo.js';
import {createFamilyMemory} from './m15-family-memory.js';
import {createTranscendance} from './m15-transcendance.js';
import {PINK_MASSIF_SKY,paintMountainTrailDepth,trailScreeTintPlan} from './m15-mountain-trail-depth.js';
import {mountainRoomDoor,mountainCeiling,trailWayfinding} from './m15-fixed-plaques.js';
import {renderTrailStops} from './m15-trail-shelters.js';
import {M15_DRIVEWAYS,M15_GRAVEL_TILE,M15_ROOM_FLOORS,m15TrailSamples} from './m15-floor-spec.js';
import {auditRenderedArchitecture} from './campaign-architecture-audit.js';
import {spacePlan,renderM15Spaces} from './m15-spaces.js';
import {galleryPlan,renderGallery} from './m15-gallery.js';
import {facadePlan,renderFacadeBay} from './m15-facades.js';
import {M15_WATER,createCascadeGeometry,poolOutline} from './m15-cascade.js';
import {renderExtractionDetail} from './m15-extraction-detail.js';
import {interiorPlan,renderInteriorBay,resonanceFrame} from './m15-interior.js';
import {loadM15Scans} from './m15-scan-materials.js';
import {m15RockPlan,mountainTint,distantRelief,m15AlpineSnow,coniferGeometry,m15WorldCollisions} from './m15-environment.js';
import {fillWorldRadiance} from './world-material-response.js';
import {createPatrolFleet,animatePatrolRotors} from './patrol-fleet.js';
import {railDetail,pipeDetail,renderInfrastructure} from './infrastructure-detail.js';
import {createMapInfoPanel} from './world-info-panel.js';
import {dressScientific} from './scientific-props.js';
import {dressMechanical} from './mechanical-props.js';
import {dressServiceEquipment,dressServerRack} from './late-service-equipment.js';
import {coverGeometry,coverDetail,facadeTrim} from './late-chapter-architecture.js';
import {createObjectiveStation} from './physical-objectives.js';
import {createHeroPartnerActor} from './hero-partner-actor.js';
import * as L from './m15-layout.js';
import {createIndustrialDoor} from './industrial-door.js';
// AEGIS nocturnal siege — authored mobile art kit, instanced solids and texture atlases.
export function createM15Art(T,scene,{quality='normal',webgpu=false,characterId='ghju',mobile=false,spatialBudget=false,loadHeroTexture}={}){
 const low=quality==='low',compact=low||(mobile&&quality!=='high'),root=new T.Group();root.name='M15 — Les quatre enfants / massif PINK';scene.add(root);
 scene.background=new T.Color(0x151c33);scene.fog=new T.FogExp2(0x627690,.0029);applyExteriorAtmosphere(T,scene,15);
 const radiance=fillWorldRadiance(T,root,{cool:0xb0ccf4,warm:0xffac78,low:compact});
 const sun=new T.DirectionalLight(0xffe6d0,1.90);sun.position.set(-145,95,-160);scene.add(sun,new T.HemisphereLight(0xb9d7ff,0x3c4656,1.32));
 let seed=213;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const mats={},geo={},batch=new Map(),textures=[],markers=new Map(),gens=new Map(),falls=[],fires=[],beacons=[],civil=[];let shieldDome=null,orbA=null,orbB=null,radio=null;
 // Tileable authored surface maps: independent albedo, roughness and tangent-space normal.
 const surfaceSets={};
 function surface(kind){const N=['road','concrete'].includes(kind)?256:compact?512:1024,H=new Float32Array(N*N),R=new Float32Array(N*N),base=new Float32Array(N*N),pi=Math.PI*2;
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
 mat('concrete',0xb1b8c4,.83,.04,concrete);mat('rock',0x66717e,.98,.02,rock);mat('rockDark',0x46525b,.98,.02,rock);mat('steel',0xaab9ca,.42,.67,steel);mat('dark',0x536272,.66,.3,steel);mat('road',0xadb3be,.58,.025,asphalt);mat('grate',0x99a9ba,.65,.65,grate);mat('rust',0x835542,.84,.2,steel);mat('gold',0xc49a4e,.49,.45);mat('white',0xd2d9e1,.64);mat('paint',0xb1c6d2,.62,.05);mat('fabric',0xaaa99c,.9);mat('leaf',0x2c493e,.94);mat('leaf2',0x203e34,.95);mat('rubber',0x191c23,.9);mat('glass',0x33687e,.18,.025);mat('water',0x265575,.22,.015);mat('ceramic',0xd4e3e7,.66,0);mat('redPaint',0x7d2539,.54,.48,steel);mat('yellowPaint',0xd7a23e,.52,.30,steel);mat('copper',0x89694a,.38,.78,steel);mat('polymer',0x293d4b,.75,.07);mat('snow',0xd8e3ec,.93,0);mat('ice',0x8fb6d0,.24,.12);mat('puddle',0x435365,.18,.015);
 mat('labFloor',0xadc2d0,.86,.025,concrete);mat('archiveFloor',0xb6aaa0,.95,.01,concrete);
 mat('stasisFloor',0x6f879c,.9,.025,concrete);mat('reactorFloor',0x8795a1,.87,.2,steel);
 for(const [n,c] of [['pink',0xff278c],['blue',0x50cfff],['red',0xff423e],['warm',0xffb56a],['green',0x74ffb7],['violet',0xb880ff]])mats[n]=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.65,roughness:.24,metalness:0,toneMapped:false});
 gradeExteriorRock(T,15,mats.rock,mats.rockDark,mats.wetRock);
 geo.box=new T.BoxGeometry(1,1,1);geo.cyl=new T.CylinderGeometry(1,1,1,compact?10:12);geo.rock=new T.IcosahedronGeometry(1,compact?1:2);{const p=geo.rock.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.17*Math.sin(x*12.7+y*8.9+z*5.4)+.09*Math.cos(x*23.2-y*17.1+z*13.7);p.setXYZ(i,x*f,y*f,z*f);}geo.rock.computeVertexNormals();}geo.leaf=new T.IcosahedronGeometry(1,0);geo.needles=coniferGeometry(T,{compact});geo.snowBough=coniferGeometry(T,{compact,snow:true});geo.sphere=new T.SphereGeometry(1,12,8);
 const tmp=new T.Object3D();function push(g,m){const key=g+'|'+m+'|'+Math.floor(tmp.position.x/64)+'|'+Math.floor(tmp.position.z/64)+'|'+Math.floor(tmp.position.y/32);if(!batch.has(key))batch.set(key,[]);tmp.updateMatrix();batch.get(key).push(tmp.matrix.clone());}
 function inst(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);push(g,m);}
 const box=(x,y,z,w,h,d,m='steel',ry=0)=>{let g='box';if(['concrete','rock','road','grate','steel','dark'].includes(m)&&Math.max(w,h,d)>5){const bucket=n=>{const k=Math.max(1,Math.round(n/2.5));return k<=4?k:Math.round(k/3)*3;};const W=bucket(w),H=bucket(h),D=bucket(d);g='boxUV-'+W+'-'+H+'-'+D;if(!geo[g]){const b=new T.BoxGeometry(1,1,1),uv=b.attributes.uv;for(let i=0;i<uv.count;i++){const f=Math.floor(i/4),u=f<2?D:W,v=f<2?H:f<4?D:H;uv.setXY(i,uv.getX(i)*u,uv.getY(i)*v);}geo[g]=b;}}inst(g,m,x,y,z,w,h,d,0,ry,0);};
 const cyl=(x,y,z,r,h,m='steel')=>inst('cyl',m,x,y,z,r,h,r);
 function beam(a,b,w=.12,m='steel',g='box'){let av=new T.Vector3(...a),bv=new T.Vector3(...b),d=bv.clone().sub(av);if(d.length()<.001)return;tmp.position.copy(av.add(bv).multiplyScalar(.5));tmp.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());tmp.scale.set(w,d.length(),w);push(g,m);}
 function mesh(g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);root.add(o);return o;}
 // Diegetic signs: distinct faction emblems, condensed readable labels, small technical metadata.

 // Actual signage: painted aluminium face, gasket, housing, fasteners and wall brackets.
 // Preserve authored wording, pose and scale; the common physical sign renderer owns the design.
 function sign(text,x,y,z,w=4,h=1,color='#a7e8ff',opts={}){
  const scope=opts.faction==='ordre'?'ORDRE / SECTEUR 15':opts.faction==='aegis'?'AEGIS / SECTEUR 15':/ORDRE|HELIX|JANUS/i.test(text)?'INFRASTRUCTURE / SECTEUR 15':'VESPER / SECTEUR 15';
  const board=createMapInfoPanel(T,{title:String(text),subtitle:opts.sub||'',sector:scope,width:w,height:h,low:compact,style:'physical',family:opts.family,wear:opts.wear??.58});
  board.position.set(x,y,z);board.rotation.y=opts.yaw||0;root.add(board);board.traverse(o=>{if(o.isMesh&&o.material?.map)textures.push(o.material.map);});return board;
 }

 let mountedSignCount=0,ceilingFixtureCount=0;
 function mounted(p){
  const g=createMapInfoPanel(T,{title:p.title,subtitle:p.sub,sector:'SITE PINK / M15',width:p.w,height:p.h,family:p.family,low:compact,style:'physical',wear:.31});
  g.position.set(p.x,p.y,p.z);g.rotation.y=p.yaw||0;root.add(g);mountedSignCount++;
  g.traverse(o=>{const m=o.material;if(!m?.map)return;m.side=T.FrontSide;m.emissiveMap=m.map;m.emissive.setHex(0xffffff);m.emissiveIntensity=.33;textures.push(m.map);});
 }
 const mount=(p)=>box(p.x,p.y,p.z,p.w,p.h,p.d,'steel',p.yaw||0);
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
 for(const r of L.ROOMS){
  const k=M15_ROOM_FLOORS[r.id],g=new T.PlaneGeometry(r.w,r.d),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*r.w/k.tile,uv.getY(i)*r.d/k.tile);
  const o=mesh(g,mats[k.material],r.x,r.height+.018,r.z);o.rotation.x=-Math.PI/2;o.name=r.id+' / dalle intérieure affleurante';
 }

 // Glass-walled offices, labs and data galleries. Doorways remain open.
 for(const r of L.ROOMS){
  const y=r.height;
  if(r.id!=='pods'){
   box(r.x,y+r.h+.18,r.z,r.w+.5,.36,r.d+.5,'dark');
   for(let k=-r.w/2+2;k<r.w/2;k+=5)box(r.x+k,y+r.h-.24,r.z,.23,.35,r.d,'steel');
  }
  const door=mountainRoomDoor(r);mount(door.housing);door.signs.forEach(mounted);
  const ceiling=mountainCeiling(r);ceilingFixtureCount+=ceiling.length;
  for(const c of ceiling){
   box(c.x,c.y,c.z,c.w,c.h,c.d,c.m);
   if(c.m==='blue'||c.m==='warm')light(c.x,c.y-.23,c.z,c.m==='blue'?0x71d2ff:0xffae6c,29,12);
  }
 }
 // Opaque structural walls match the original full-height collision volumes.
 for(const p of [...L.WALLS,...L.ACCESS_JAMBS]){const {x,z,y,w,d,h}=p;box(x,y+h/2,z,w,h,d,'concrete');
  box(x,y+.24,z,w+.035,.38,d+.035,'dark');box(x,y+h-.24,z,w+.04,.28,d+.04,'steel');
 }
 const accessDoor=createIndustrialDoor(T,root,L.ACCESS_DOOR,{low:compact,materials:{steel:mats.steel,dark:mats.dark,paint:mats.yellowPaint}});
 box(-110,11.96,90,4.74,.61,.54,'steel');
 for(const q of [-1,1])mounted({title:q===1?'SAS B2 / CONTRÔLE ORDRE':'SORTIE DU SAS',sub:'LABORATOIRE PINK',x:-110,y:11.96,z:90+q*.308,yaw:q===1?0:Math.PI,w:3.64,h:.44,family:q===1?'restricted':'escape'});
 const authoredSpaces=spacePlan(),roomPlans=planLateRooms(authoredSpaces,15),dressedIds=new Set(roomPlans.map(f=>f.id));
 renderM15Spaces({...authoredSpaces,furniture:authoredSpaces.furniture.filter(f=>!dressedIds.has(f.id))},{box,beam,sign,light,compact});
 const roomFurniture=renderFurnitureList(T,roomPlans,{geo,mats,mesh});
 // Functional equipment, no random objects in the path.
 geo.profiledCover=coverGeometry(T);
 for(const wall of L.WALLS)facadeTrim(box,wall,{compact});
 const exteriorBays=facadePlan();for(const p of exteriorBays){if(!isM15ServiceFacade(p))renderFacadeBay(p,{box,beam,compact});}
 const serviceFacades=attachM15ServiceFacades(T,exteriorBays,{mats,mesh});
 const entryPortals=attachM15EntryPortals(T,root,L.ROOMS,mats);
 // Local ventilation ducts, trays and service labels fixed to existing wall segments.
 for(const p of L.WALLS){
  const along=p.w>p.d,len=along?p.w:p.d,side=p.id.includes('-n')?1:-1,y=p.y+p.h-.85;
  const at=(t,h=0)=>[p.x+(along?t:side*.31),y+h,p.z+(along?side*.31:t)];
  beam(at(-len/2+.35),at(len/2-.35),.14,'steel','box');
  beam(at(-len/2+.35,-.34),at(len/2-.35,-.34),.085,'copper','cyl');
  for(let i=0;i<Math.floor(len/3.5);i++){const t=-len/2+1.5+i*3.5;beam(at(t,-.46),at(t,.22),.08,'dark');}
 }
 const interiorBays=interiorPlan();for(const p of interiorBays)renderInteriorBay(p,{box,beam,sign,light,compact});
 const alpine=buildAlpineStation(T,L.ROOMS,{root,mats,box,beam,compact});
 // Roof exhaust units stay seated on the new folded shells.
 for(const r of L.ROOMS.filter(r=>r.id!=='pods')){
  for(const q of [-1,1]){
   const x=r.x+q*r.w*.29,z=r.z-r.d*.25,y=alpineActualHeight(r,x,z);
   for(const dx of [-.65,.65])box(x+dx,y+.11,z,.16,.22,1.35,'dark');
   cyl(x,y+.48,z,.64,.65,'steel');cyl(x,y+.86,z,.72,.10,'dark');
   ring(x,y+.94,z,.56,.055,'steel',compact?16:28);
   for(let j=0;j<(compact?4:6);j++){const a=j*Math.PI/(compact?4:6);beam([x+.53*Math.cos(a),y+.95,z+.53*Math.sin(a)],[x-.53*Math.cos(a),y+.95,z-.53*Math.sin(a)],.027,'steel','cyl');}
   pipe([x,y+.39,z+.62],[x,y+.39,z+2.3],.22);
  }
 }

 for(const p of L.PROPS){const {x,y,z,w,d,h,material:k}=p;if(dressMechanical(p,{box,cyl,beam,compact}))continue;if(dressScientific(p,{box,cyl,beam,compact}))continue;
  if(k==='pod'){cyl(x,y+.25,z,1.35,.5,'dark');cyl(x,y+3.02,z,1.25,.45,'steel');mesh(new T.CylinderGeometry(1.12,1.12,2.5,24,1,true),glass,x,y+1.62,z);inst('sphere','blue',x,y+2.15,z,.30,.34,.30);cyl(x,y+1.2,z,.32,1.4,'blue');for(const q of [-1,1]){box(x+q*1.13,y+1.6,z,.14,2.8,.14,'steel');tube([x+q*1.0,y+.6,z+.28],[x+q*1.0,y+2.6,z+.28],'blue');}light(x,y+2,z,0x4accff,16,8);}
  else if(k==='rack'){dressServerRack(p,{box,cyl,beam,compact});}
  else if(k==='gate'){
   // Closed security checkpoint cabinet, physically assembled within authored solid.
   box(x,y+.13,z,w,.26,d,'concrete');
   for(const q of [-1,1]){
    box(x+q*(w/2-.14),y+1.65,z,.28,2.95,d*.94,'steel');
    box(x+q*(w/2-.25),y+1.62,z+d*.44,.10,2.84,.12,'gold');
    box(x+q*w*.36,y+1.40,z+d*.45,.45,.56,.14,'dark');
    box(x+q*w*.36,y+1.51,z+d*.48,.30,.22,.025,'red');
   }
   box(x,y+3.09,z,w,.36,d*.94,'dark');
   box(x,y+1.60,z-d*.32,w*.85,2.65,.18,'dark');
   for(let j=0;j<12;j++){box(x,y+.31+j*.225,z+d*.33,w*.84,.206,.11,'steel');box(x,y+.24+j*.225,z+d*.38,w*.80,.025,.025,'dark');}
   sign('CONTRÔLE ORDRE',x,y+2.92,z+d*.48,w*.65,.30,'#fff',{faction:'ordre',sub:'ACCÈS RESTREINT'});
  }
  else if(k==='cover'){const height=Math.min(h,1.56);inst('profiledCover','concrete',x,y,z,w,height,d);coverDetail(box,x,y,z,w,height,d,{compact});}
  else{for(const q of [-1,1])box(x+q*1.45,y+.48,z,.65,.95,d*.78,'dark');box(x,y+1.02,z,w,.16,d,'steel');box(x,y+1.65,z-.65,w*.63,1.05,.18,'dark');box(x,y+1.65,z-.53,w*.57,.88,.035,'blue');for(let j=0;j<9;j++)box(x-w*.34+j*w*.085,y+1.13,z+.35,.12,.03,.28,'rubber');sign(k==='terminal'?'TERMINAL / ORDRE':'CONTRÔLE INTERNE',x,y+1.68,z-.49,w*.57,.76,'#7cdbff');}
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
 // Only the data-block exterior exhaust emits; never the family or body rooms.
 const ventRoom=L.ROOMS.find(r=>r.id==='data');
 const ventX=ventRoom.x-ventRoom.w*.29,ventZ=ventRoom.z-ventRoom.d*.25,ventY=alpineActualHeight(ventRoom,ventX,ventZ)+.94;
 // Radiused brim and separate downward weather baffle around the existing grille.
 ring(ventX,ventY-.15,ventZ,.70,.043,'dark',compact?16:28);
 for(const q of [-1,1])box(ventX+q*.53,ventY-.20,ventZ,.10,.27,.15,'steel');
 const localAtmosphere=createM15Source(T,root,[ventX,ventY+.04,ventZ],{compact});
 const reducedAtmosphere=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 // The existing consoles and pods now have visible housings, cable connectors, fasteners and panel seams.
 for(const p of L.PROPS){const {x,y,z,w,d,material:k}=p;
  if(k==='pod'){for(const q of [-1,1]){pipe([x+q*1.32,y+.24,z-.55],[x+q*1.32,y+2.84,z-.55],.085);box(x+q*1.22,y+.48,z+.7,.27,.26,.20,'dark');}for(let i=0;i<8;i++){const a=i*Math.PI/4;box(x+Math.cos(a)*1.06,y+.51,z+Math.sin(a)*1.06,.16,.09,.16,'steel');}}
  else if(k==='rack'){for(const q of [-1,1]){box(x+q*.95,y+3.19,z,1.52,.13,2.35,'steel');for(let i=0;i<4;i++)box(x+q*.95,y+3.28,z-.65+i*.42,1.15,.04,.085,'rubber');for(let i=0;i<6;i++)box(x+q*.95+.48,y+.40+i*.42,z+1.38,.055,.10,.035,'rubber');}}
  else if(k==='desk'||k==='terminal'){rounded(x,y+1.18,z-.57,w*.67,.18,.28,'dark');for(const q of [-1,1]){box(x+q*w*.30,y+1.16,z+.40,.19,.08,.20,'dark');box(x+q*w*.30,y+1.22,z+.40,.12,.045,.13,'green');}pipe([x+w*.32,y+.14,z-.9],[x+w*.32,y+1.0,z-.9],.045);}
 }

 // Four individually identified caissons with physical support, valves, glazing and symbolic holograms.
 const archivePods=L.PODS.slice(0,2);
 const glacierDome=attachM15GlacierDome(T,root,mats,{compact});
 const blueLab=createBlueLab(T,{root,light,concrete:mats.concrete,floor:mats.steel,compact});
 const machine=createTranscendance(T,{root,pods:archivePods,compact}),children=new Map(blueLab.states),holographs=[];
 for(const p of archivePods){const {x,y,z}=p;
  const {container:shell,doors,indicatorMat,color}=machine.states.get(p.id);
  // One merged, pose-calibrated volume per scanned silhouette.
  const holoMat=new T.MeshBasicMaterial({color,transparent:true,opacity:.49,depthWrite:false,toneMapped:false});
  const figureParts=new Assembly();
  const figure=new T.Group();figure.position.set(x,y+.93,z+.57);figure.rotation.x=-.36;root.add(figure);
  const body=(xx,yy,zz,w,h,d)=>figureParts.add(geo.sphere,holoMat,matrix([xx,yy,zz],[0,0,0],[w,h,d]),false);
  const link=(a,b,r1,r2)=>figureParts.limb(holoMat,a,b,r1,r2,false);
  const scale=[1,.94,.86,.80][Number(p.id.slice(-1))];figure.scale.setScalar(scale);
  body(0,2.45,0,.27,.34,.25);link([0,2.02,0],[0,2.25,0],.14,.12);
  body(0,1.77,0,.37,.45,.21);body(0,1.17,0,.29,.26,.20);
  link([0,1.22,0],[0,1.64,0],.25,.28);
  for(const q of [-1,1]){
   link([q*.30,1.99,0],[q*.43,1.58,0],.115,.09);body(q*.43,1.58,0,.095,.095,.095);
   link([q*.43,1.58,0],[q*.48,1.18,.06],.09,.065);body(q*.48,1.12,.06,.085,.12,.065);
   link([q*.16,1.16,0],[q*.19,.68,0],.145,.105);body(q*.19,.67,0,.105,.105,.105);
   link([q*.19,.67,0],[q*.19,.19,.025],.105,.075);body(q*.19,.13,.10,.10,.075,.17);
  }
  figureParts.build(figure);for(const q of figureParts.items)q.geometry.dispose();holographs.push({material:holoMat,meshes:figureParts.meshes});
  box(x,y+4.54,z-.36,1.94,.37,.31,'steel');
  mounted({title:p.label,sub:'PHASE ENFANTS',x,y:y+4.54,z:z-.198,w:1.75,h:.29,family:'medical'});
  const podLight=light(x,y+3,z,color,16,7);children.set(p.id,{shell,doors,figure,indicatorMat,podLight,color,open:false});
 }
 // Shared upper manifold: all four individual circuits lead to the PINK archive.
 for(const h of [6.48,6.82])pipe([-46,26+h,-118.8],[-28,26+h,-118.8],.14);
 for(const [i,p] of archivePods.entries()){
  box(p.x,32.7,-118.8,.24,.62,.24,'dark');
  box(p.x,32.70,-118.66,1.17,.35,.17,'steel');
  mounted({title:'CIRCUIT 0'+(i+1),sub:'CONSCIENCE',x:p.x,y:32.70,z:-118.538,w:1.04,h:.26,family:'industrial'});
 }
 const px=-25,py=26,pz=-121.7;for(const q of [-1,1])box(px+q*25,py+8,pz,3.5,16,2.8,'dark');
 for(let i=0;i<16;i++){const a=i*Math.PI/16,b=(i+1)*Math.PI/16;beam([px+25*Math.cos(a),py+2+19*Math.sin(a),pz],[px+25*Math.cos(b),py+2+19*Math.sin(b),pz],.85,'dark');beam([px+23.9*Math.cos(a),py+2+18*Math.sin(a),pz+.55],[px+23.9*Math.cos(b),py+2+18*Math.sin(b),pz+.55],.085,'pink','cyl');}
 // The project sign is supported by a real crossbeam; animated status lights are attached to the arch.
 beam([px-21,py+13.6,pz],[px+21,py+13.6,pz],.35,'steel');
 box(px,py+13.6,pz+.24,6.51,.94,.46,'dark');
 mounted({title:'PROJET PINK',sub:'ARCHIVES DE CONSCIENCE',x:px,y:py+13.6,z:pz+.507,w:6.25,h:.73,family:'occupation'});
 const syncMaterial=mats.pink.clone(),syncNodes=[];
 for(let i=0;i<12;i++){
  const a=.27+(Math.PI-.54)*i/11,x=px+23.9*Math.cos(a),y=py+2+18*Math.sin(a);
  box(x,y,pz+.53,.30,.30,.22,'dark');
  const o=mesh(new T.SphereGeometry(.10,8,6),syncMaterial.clone(),x,y,pz+.70);syncNodes.push(o);
 }
 const syncLight=light(px,py+5,-104,0xff75b9,0,20);

 const rx=125,ry=26,rz=-112;const reactor=new T.Group();reactor.position.set(rx,ry,rz);root.add(reactor);
 cyl(rx,ry+.5,rz,3.4,1,'dark');cyl(rx,ry+9.2,rz,3.1,.65,'steel');for(let j=0;j<8;j++){let a=j*Math.PI/4,xx=rx+3*Math.cos(a),zz=rz+3*Math.sin(a);box(xx,ry+4.9,zz,.38,8.4,.38,'steel');tube([xx,ry+1.1,zz],[xx,ry+8.5,zz],'red');}for(const q of [-1,1]){
  const x=rx+q*3.6;
  pipe([x,ry+.55,rz],[x,ry+8.8,rz],.20);
  pipe([x,ry+8.8,rz],[rx+q*1.65,ry+8.8,rz],.20);
  box(x,ry+1.30,rz+.95,.68,1.5,.58,'dark');
  box(x,ry+1.75,rz+1.27,.45,.34,.06,'warm');
  for(let j=0;j<4;j++)box(x,ry+.73+j*.13,rz+1.27,.38,.04,.055,'steel');
 }
 box(rx,ry+1.32,rz+3.12,3.24,.62,.55,'steel');
 for(const q of [-1,1])beam([rx+q*2.12,ry+1.30,rz+2.12],[rx+q*1.29,ry+1.32,rz+3.18],.16,'dark');
 mounted({title:'DANGER / RÉACTEUR',sub:'EFFACEMENT DU PROGRAMME',x:rx,y:ry+1.32,z:rz+3.433,w:3.04,h:.45,family:'hazard'});
 const nucleus=new T.Mesh(new T.IcosahedronGeometry(1.8,2),mats.red);nucleus.position.y=5;reactor.add(nucleus);const reactorLight=light(rx,ry+5,rz,0xff4b45,22,10);
 const c01Facade=createC01Facade(T,{root,light,grade_metal:mats.steel,groundAt:L.groundSample,sign,compact});
 // AEGIS landing pad and engineered VTOL with distinct fuselage, wings, rotors and skid assemblies.
 // AEGIS landing-zone hardware: discrete protected edge lights, not a mission ring.
 for(const q of [-1,1])for(const u of [-10,-5,0,5,10]){
  box(125+u,8.065,79+q*11.8,.34,.13,.26,'dark');box(125+u,8.147,79+q*11.8,.18,.035,.14,'warm');
  box(125+q*11.8,8.065,79+u,.26,.13,.34,'dark');box(125+q*11.8,8.147,79+u,.14,.035,.18,'warm');
 }for(const q of [-1,1])box(125+q*2,8.03,79,.35,.05,4,'white');box(125,8.03,79,4,.05,.35,'white');
 const ax=139,az=91;const hull=(pts,y,depth,m)=>{const sh=new T.Shape();pts.forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z));sh.closePath();const o=mesh(new T.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelThickness:.09,bevelSize:.12,bevelSegments:2}),mats[m],ax,y,az);o.rotation.x=-Math.PI/2;};
 hull([[-1.5,-4],[-2,1],[-1,4],[1,4],[2,1],[1.5,-4]],8.8,1.2,'dark');inst('sphere','glass',ax,10.1,az+1.9,1.25,.55,1.55);
 for(const q of [-1,1]){hull([[q*1,-2],[q*6,-2.5],[q*6,0],[q*2,2]],9.1,.30,'steel');cyl(ax+q*4.8,9.55,az-.5,1.22,.65,'dark');cyl(ax+q*4.8,9.91,az-.5,.96,.12,'steel');for(let j=0;j<6;j++){const a=j*Math.PI/3;box(ax+q*4.8+Math.cos(a)*.48,10.01,az-.5+Math.sin(a)*.48,.15,.06,.64,'dark',a);}beam([ax+q*1.1,9,az-2],[ax+q*1.45,8.15,az-2],.18);box(ax+q*1.45,8.10,az,.28,.2,4.8,'rubber');}
  // Aircraft cockpit structure, propulsion guards, rescue access and navigation lights.
 for(const q of [-1,1]){
  ring(ax+q*4.8,10.06,az-.5,1.10,.075,'steel',compact?18:32);
  box(ax+q*4.8,9.20,az-.5,.82,.16,2.4,'dark');
  box(ax+q*5.92,9.50,az-.34,.17,.12,.19,q<0?'red':'green');
  beam([ax+q*1.45,8.25,az+1.7],[ax+q*1.12,9.0,az+1.7],.14,'steel','cyl');
  box(ax+q*1.6,8.68,az+.35,.22,.10,1.7,'rubber');
 }
 renderExtractionDetail({x:ax,y:8,z:az},{box,beam});
 sign('AEGIS',ax,9.85,az+3.8,1.9,.45,'#9edcff',{faction:'aegis',sub:'EXTRACTION'});
 for(const q of [-1,1]){sign('SECOURS / AEGIS',ax+q*2.06,9.88,az-.35,1.18,.27,'#fff',{yaw:q*Math.PI/2,faction:'aegis',wear:.18});}
 // The service apron has a physical windsock mast and paired lighting fixtures.
 const windX=150,windZ=98,windY=L.groundSample(windX,windZ);
 cyl(windX,windY+1.65,windZ,.09,3.3,'steel');box(windX,windY+.08,windZ,.38,.16,.38,'concrete');
 const windSock=new T.Group();windSock.position.set(windX,windY+3.18,windZ);root.add(windSock);
 for(let i=0;i<5;i++){const radius=.32-i*.045,g=new T.CylinderGeometry(radius-.045,radius,.25,compact?8:12,1,true),o=new T.Mesh(g,mats[i%2?'white':'redPaint']);o.rotation.z=-Math.PI/2;o.position.x=.125+i*.25;windSock.add(o);}
 for(const q of [-1,1]){const x=q<0?106:149,z=102,y=L.groundSample(x,z);cyl(x,y+1.45,z,.08,2.9,'steel');box(x,y+.10,z,.42,.20,.42,'concrete');box(x,y+2.90,z,.42,.17,.35,'dark');box(x,y+2.84,z,.30,.055,.27,'warm');light(x,y+2.8,z,0xffd5a5,18,14);}

 // AEGIS recovery point: anchored sign in service apron, not a plate below ground.
 const sx=145,sz=104.2,sy=L.groundSample(sx,sz);
 for(const q of [-1,1]){box(sx+q*1.39,sy+1.13,sz,.17,2.26,.17,'steel');box(sx+q*1.39,sy+.06,sz,.42,.12,.42,'dark');}
 box(sx,sy+1.96,sz,3.20,.60,.23,'steel');
 for(const q of [-1,1])mounted({title:'AEGIS / EXTRACTION',sub:'AIRE DE SERVICE',x:sx,y:sy+1.96,z:sz+q*.153,yaw:q===1?0:Math.PI,w:2.98,h:.43,family:'aegis'});
 // Mountain silhouettes and atmospheric sunset: soft haze rather than overtexturing.
 const skyCanvas=document.createElement('canvas');skyCanvas.width=1024;skyCanvas.height=512;const sc=skyCanvas.getContext('2d'),grad=sc.createLinearGradient(0,0,0,512);grad.addColorStop(0,'#11192f');grad.addColorStop(.42,'#29334d');grad.addColorStop(.62,'#76506c');grad.addColorStop(.75,'#ce805e');grad.addColorStop(1,'#343348');sc.fillStyle=grad;sc.fillRect(0,0,1024,512);const skyTex=new T.CanvasTexture(skyCanvas);skyTex.colorSpace=T.SRGBColorSpace;textures.push(skyTex);const sky=mesh(new T.SphereGeometry(800,32,16),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,fog:false,depthWrite:false}),0,30,0);

 let photoSky=false, disposed=false;
 const c01SkyTint=new T.Color(0x9f809b),clearSkyTint=new T.Color(CAMPAIGN_EXTERIORS[15].dome);
 const skyTask=new T.TextureLoader().loadAsync(new URL(PINK_MASSIF_SKY,import.meta.url).href).then(tex=>{
  if(disposed){tex.dispose();return;}
  tex.colorSpace=T.SRGBColorSpace;textures.push(tex);
  const uv=sky.geometry.getAttribute('uv');
  for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
  uv.needsUpdate=true;sky.material.map=tex;sky.material.toneMapped=false;sky.material.needsUpdate=true;
  sky.rotation.y=-.67;photoSky=true;
 }).catch(()=>{});
 applyExteriorAtmosphere(T,scene,15,{sky,photo:true});
 sky.userData.noWorldShadow=true;sky.frustumCulled=false;sky.renderOrder=-1000;
 // Ground is a contiguous sculpted mesh with mesa plateaux directly beneath registered walking surfaces.
 // Nonuniform mesh: exact 2 m gameplay grid, coarse distant mountains. Same triangle order as groundSample.
 const coords=(m)=>{const out=[];for(let v=-m;v< -190;v+=10)out.push(v);for(let v=-190;v<=190;v+=2)out.push(v);for(let v=200;v<=m;v+=10)out.push(v);return out;},xs=coords(340),zs=coords(330),verts=[],uvs=[],colors=[],indices=[],snowWeights=[];
 // Snow accumulation responds to height and slope; paths remain darker and readable.
 const screeTint=trailScreeTintPlan({compact}),bedding=createBeddingGrade(T,15),screeColor=new T.Color();
 for(const z of zs)for(const x of xs){const y=L.groundSample(x,z),mount=distantRelief(x,z);
  const relief=(u,v)=>L.groundSample(u,v)+distantRelief(u,v);
  const slope=Math.hypot(relief(x+1,z)-relief(x-1,z),relief(x,z+1)-relief(x,z-1))*.5;
  verts.push(x,y+mount,z);uvs.push(x/90,-z/90);const walk=L.inside(x,z);snowWeights.push(walk?0:Math.max(m15AlpineSnow(x,z,y+mount,slope),Math.max(0,Math.min(.46,(y-2)/30))*Math.max(0,1-slope*.78)*Math.pow(.5+.5*Math.sin(x*.15+z*.13+Math.sin(z*.09)*2.1),2)));const sample=screeTint(x,z,mountainTint(x,z,y+mount,walk,slope),walk);screeColor.setRGB(...sample);const exposed=!walk&&slope>.18&&snowWeights.at(-1)<.47;const c=bedding(screeColor,x,y+mount,z,exposed);colors.push(c.r,c.g,c.b);}

 for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++){const a=j*xs.length+i,b=a+xs.length,c=b+1,d=a+1;indices.push(a,b,d,b,c,d);}
 const terrain=new T.BufferGeometry();terrain.setAttribute('position',new T.Float32BufferAttribute(verts,3));terrain.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3));terrain.setIndex(indices);terrain.computeVertexNormals();const groundMat=mats.rock.clone();groundMat.color.setHex(0xffffff);groundMat.vertexColors=true;groundMat.normalScale.set(.42,.42);const ground=mesh(terrain,groundMat,0,0,0);ground.name='Massif / terrain continu';
 // Snow stays conformal to the distant rock. Per-vertex coverage keeps irregular edges, not white floating cards.
 const snowPos=[],snowNorm=[],snowColor=[],snowUV=[],normal=terrain.attributes.normal;
 for(let i=0;i<indices.length;i+=3){
  const tri=indices.slice(i,i+3);if(!tri.some(j=>snowWeights[j]>.025))continue;
  for(const j of tri){
   const x=verts[j*3],y=verts[j*3+1],z=verts[j*3+2],grey=.77+.14*Math.sin(y*.28+x*.21-z*.12)**2;
   snowPos.push(x,y+.13,z);snowNorm.push(normal.getX(j),normal.getY(j),normal.getZ(j));
   snowUV.push(x/22,-z/22);snowColor.push(grey*.83,grey*.93,grey,snowWeights[j]);
  }
 }
 const snowGeo=new T.BufferGeometry();snowGeo.setAttribute('position',new T.Float32BufferAttribute(snowPos,3));
 snowGeo.setAttribute('normal',new T.Float32BufferAttribute(snowNorm,3));snowGeo.setAttribute('uv',new T.Float32BufferAttribute(snowUV,2));
 snowGeo.setAttribute('color',new T.Float32BufferAttribute(snowColor,4));
 const snowMat=new T.MeshStandardMaterial({name:'neige compacte d’altitude',color:0xe6f3ff,roughness:.89,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,normalMap:mats.rock.normalMap,normalScale:new T.Vector2(.20,.20)});
 const snowField=mesh(snowGeo,snowMat,0,0,0);snowField.name='Massif / névés conformes à la roche';snowField.userData.noWorldShadow=true;

 // Winding road markings and compacted gravel follow the actual terrain triangles.
 function trail(points,width,mat,tile){
  const pos=[],uv=[],idx=[],ribbon=m15TrailSamples(points,L.groundSample);
  for(const [i,r] of ribbon.entries()){
   for(const q of [-1,1]){
    const x=r.x+q*width*.5*r.nx,z=r.z+q*width*.5*r.nz;
    pos.push(x,L.groundSample(x,z)+.045,z);uv.push(q*width*.5/tile,r.along/tile);
   }
   if(i){const v=i*2;idx.push(v-2,v-1,v,v-1,v+1,v);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  mat.side=T.DoubleSide;mat.polygonOffset=true;mat.polygonOffsetFactor=-1;
  const o=mesh(g,mat,0,0,0);o.name='Chemin / sol compacté';
 }

 const routeMat=mats.road.clone();routeMat.color.setHex(0xb4bdc4);routeMat.roughness=.92;routeMat.normalScale.set(.36,.36);
 const trailMat=mats.rock.clone();trailMat.color.setHex(0xb4a79a);trailMat.roughness=.96;
 const scanMaterials=loadM15Scans(T,{
  concrete:[mats.concrete,mats.archiveFloor],road:[mats.road,routeMat],rust:[mats.rust],
  steel:[mats.steel,mats.dark,mats.reactorFloor],grate:[mats.grate],
  ceramic:[mats.ceramic,mats.labFloor,mats.stasisFloor],paint:[mats.paint,mats.redPaint,mats.yellowPaint],
  mountain:[groundMat],gravel:[trailMat]
 },{compact});
 for(const r of L.EXPLORATION)trail(r.points,2.7,trailMat,M15_GRAVEL_TILE);
 for(const d of M15_DRIVEWAYS)trail(d.points,d.width,routeMat,2.8);

 // Rock vault over the four-child hall: faceted geological shell, open at the front and at side passages.
 const caveR=30,caveX=-25,caveY=26,caveZ=-111;const caveP=[],caveUV=[],caveI=[],rings=10,sides=28;
 for(let j=0;j<=rings;j++){const z=caveZ-18+j*3.9;for(let i=0;i<=sides;i++){const a=.36+(Math.PI-.72)*i/sides,rough=1+.06*Math.sin(i*2.7+j*1.8)+.035*Math.cos(i*5.1-j*.8),x=caveX+caveR*Math.cos(a)*rough,y=caveY+1+25*Math.sin(a)*rough;caveP.push(x,y,z);caveUV.push(i*.3,j*.5);}}
 for(let j=0;j<rings;j++)for(let i=0;i<sides;i++){const a=j*(sides+1)+i,b=a+sides+1;caveI.push(a,b,a+1,a+1,b,b+1);}const cg=new T.BufferGeometry();cg.setAttribute('position',new T.Float32BufferAttribute(caveP,3));cg.setAttribute('uv',new T.Float32BufferAttribute(caveUV,2));cg.setIndex(caveI);cg.computeVertexNormals();const cm=mats.rock.clone();cm.side=T.DoubleSide;mesh(cg,cm,0,0,0).name='Voûte rocheuse / chambre PINK';
 // Gallery roof arches: open walkable lanes between concrete portal jambs.
 const galleries=galleryPlan();const galleryRoofs=galleries.map(p=>renderGallery(p,{box,beam,rail,pipe,sign,light,roofPanel:(x,y,z,w,h,d,m,rx)=>inst('box',m,x,y,z,w,h,d,rx),compact}));

 const outcrops=m15RockPlan({compact});
 for(const r of outcrops){inst('rock',r.tint,r.x,r.y+r.h*.35,r.z,r.size,r.h,r.size*.78,.10,r.rot,-.15);if(r.snow)inst('rock','snow',r.x,r.y+r.h*.74,r.z,r.size*.72,r.h*.30,r.size*.57,.10,r.rot,-.15);}
 for(const {x,z,y,h} of L.TREES){
  const turn=Math.sin(x*.31+z*.27)*Math.PI,wide=h*(.9+.15*Math.sin(x*.41+z*.12));
  cyl(x,y+h*.34,z,.19,h*.68,'rust');inst('needles','leaf2',x,y+h*.08,z,wide,h*.87,wide,0,turn,0);
  if(!compact||Math.sin(x+z)>.1)inst('snowBough','snow',x,y+h*.08+.055,z,wide*.96,h*.87,wide*.96,0,turn,0);
 }
 // Archive terminals are rendered once at the authoritative collision position below.
 const wc=document.createElement('canvas');wc.width=128;wc.height=256;const wctx=wc.getContext('2d'),wi=wctx.createImageData(128,256);for(let j=0;j<256;j++)for(let i=0;i<128;i++){let k=(j*128+i)*4,v=.5+.26*Math.sin(i*.32+Math.sin(j*.08))+.15*Math.sin(i*.91-j*.09);wi.data[k]=80+v*110;wi.data[k+1]=125+v*120;wi.data[k+2]=170+v*85;wi.data[k+3]=110+v*140;}wctx.putImageData(wi,0,0);const flow=new T.CanvasTexture(wc);flow.wrapS=flow.wrapT=T.RepeatWrapping;flow.repeat.set(2,3);textures.push(flow);const fm=new T.MeshStandardMaterial({map:flow,color:0xb2d6ec,roughness:.27,transparent:true,opacity:.82,side:T.DoubleSide,depthWrite:false});for(const lane of [-1,0,1]){const f=mesh(createCascadeGeometry(T,{compact,lane}),fm,0,0,0);f.name='Cascade / ruissellement sur roche';}
 const poolShape=new T.Shape();poolOutline().forEach(([x,z],i)=>i?poolShape.lineTo(x,-z):poolShape.moveTo(x,-z));poolShape.closePath();
 const pool=mesh(new T.ShapeGeometry(poolShape),new T.MeshPhysicalMaterial({color:0x527a90,roughness:.22,metalness:.12,clearcoat:.4,side:T.DoubleSide}),0,M15_WATER.poolY,0);pool.rotation.x=-Math.PI/2;pool.name='Bassin naturel / ravin';
 // Fine foam streaks where the water enters the basin (no objective markers).
 const foamMat=new T.MeshBasicMaterial({color:0xd9f4f8,transparent:true,opacity:.38,depthWrite:false,side:T.DoubleSide});
 const foam=[];for(let i=0;i<(compact?7:13);i++){const o=mesh(new T.PlaneGeometry(.18+(i%3)*.10,.7+(i%5)*.11),foamMat,0,M15_WATER.poolY+.035,0);o.rotation.x=-Math.PI/2;foam.push(o);}


 // Sparse gravel and snow shoulder details, no continuous retaining boxes.
 for(const f of L.TERRACES)for(let i=0;i<(compact?8:16);i++){
  const x=f.x+(rnd()-.5)*f.w,z=f.z+(rnd()-.5)*f.d,r=.08+rnd()*.16;
  if(L.SOLIDS.some(p=>Math.abs(p.x-x)<p.w/2+.4&&Math.abs(p.z-z)<p.d/2+.4))continue;
  inst('rock',i%3?'rock':'rockDark',x,L.groundSample(x,z)+.035,z,r,.07+rnd()*.05,r*.7,0,rnd()*Math.PI,0);
 }
 // Small physical wayfinding plates, installed at trail junctions.
 // Signs face the incoming trail, mounted on the shoulder rather than the walking lane.
 for(const r of L.EXPLORATION){
  const m=trailWayfinding(r,L.groundSample),nx=Math.sin(m.yaw),nz=Math.cos(m.yaw);
  for(const f of m.feet){box(f.x,(f.y+m.y+.12)/2,f.z,.12,Math.max(.5,m.y+.12-f.y),.12,'steel');box(f.x,f.y+.06,f.z,.36,.12,.36,'concrete');}
  box(m.x,m.y,m.z,m.span,.56,.18,'dark',m.yaw);
  mounted({title:r.label,sub:r.id==='supply'?'AEGIS / PISTE LOGISTIQUE':'SITE PINK / ACCÈS LOCAL',x:m.x+nx*.127,y:m.y,z:m.z+nz*.127,yaw:m.yaw,w:2.52,h:.42,family:r.id==='supply'?'aegis':'resistance'});
 }
 // Authored route shoulders are dressed with low gravel clusters, not square blocks.
 for(const r of L.EXPLORATION)for(let k=1;k<r.points.length;k++){
  const a=r.points[k-1],b=r.points[k],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
  for(let u=3;u<len-2;u+=compact?6:3.5)for(const q of [-1,1]){
   const x=a[0]+dx*u/len-q*dz/len*(1.8+rnd()*.9),z=a[1]+dz*u/len+q*dx/len*(1.8+rnd()*.9);
   if(L.SOLIDS.some(p=>Math.abs(p.x-x)<p.w/2+.25&&Math.abs(p.z-z)<p.d/2+.25)||L.INTERACTIONS.some(p=>Math.hypot(x-p.x,z-p.z)<3))continue;
   const r=.07+rnd()*.14;inst('rock',q<0?'rock':'rockDark',x,L.groundSample(x,z)+.025,z,r,.05,r*.66,0,rnd()*Math.PI,0);
  }
 }

 const mistC=document.createElement('canvas');mistC.width=mistC.height=128;const mc=mistC.getContext('2d'),mg=mc.createRadialGradient(64,64,2,64,64,64);mg.addColorStop(0,'rgba(195,202,224,.58)');mg.addColorStop(1,'rgba(195,202,224,0)');mc.fillStyle=mg;mc.fillRect(0,0,128,128);const mt=new T.CanvasTexture(mistC);textures.push(mt);const mm=new T.SpriteMaterial({map:mt,transparent:true,opacity:.38,depthWrite:false});const mist=[];for(let j=0;j<(compact?18:32);j++){const o=new T.Sprite(mm),x=(rnd()-.5)*430,z=(rnd()-.5)*400,y=-22+rnd()*15;o.position.set(x,y,z);o.scale.set(80+rnd()*45,19+rnd()*10,1);root.add(o);mist.push({o,x,y,z});}
 // Distant surveillance drones; no collision with player path.
 const drones=createPatrolFleet(T,mats,{compact,count:6});drones.forEach(g=>root.add(g));
 for(const it of L.OBJECTIVE_STATIONS){if(automaticStage(15,it.id))continue;const station=createObjectiveStation(T,root,it,{chapter:15,low:compact,y:it.y});markers.set(it.id,{r:station.lamp,done:false,active:false});}
 const explorationStops=renderTrailStops(T,{ground:L.groundSample,mats,geo,inst,box,beam,sign,cyl,light,compact});
 for(const it of L.EXPLORATION_LOGS){const {x,z}=L.terminalPosition(it);const station=createObjectiveStation(T,root,{...it,x,z,log:true},{chapter:15,low:compact,y:L.groundSample(x,z),archive:true});markers.set(it.id,{r:station.lamp,done:false,active:false});}
 const trailDepth=paintMountainTrailDepth({box,beam,inst},{compact});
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
 const partner=createHeroPartnerActor(T,scene,{characterId,low:compact,loadHeroTexture,showcase:{x:-110,y:8,z:128}});let purged=false,resonating=false,resonanceAmount=0,truthKnown=false,familyElapsed=null;
 const familyMemory=createFamilyMemory(T,{root,light,compact});
 function markDone(id,val=true){const p=markers.get(id);if(p){p.done=val;p.r.material.color.setHex(val?0x74ffb7:p.active?0x50cfff:0x384c62);}if(id==='purge')purged=val;if(id==='truth')truthKnown=val;const pod={'pod-a':'child-0','pod-b':'child-1','pod-c':'child-2','pod-d':'child-3'}[id];if(pod){const v=children.get(pod);if(v){v.open=val;v.figure.visible=v.physical||!val;const status=val&&!v.physical?0x74ffb7:v.color;v.indicatorMat.color.setHex(status);v.indicatorMat.emissive.setHex(status);}}}
 return {root,sun,auditArchitecture:()=>auditRenderedArchitecture(T,root,[...L.WALLS,...authoredSpaces.walls],authoredSpaces.furniture),partner,ready:Promise.all([partner.ready,scanMaterials.ready,skyTask,machine.ready,blueLab.ready,familyMemory.ready]),setFamilyProgress(value){familyElapsed=value;},build(){},setDoor(id,open){if(id===L.ACCESS_DOOR.id)accessDoor.update(open?1:0,!open);},setLine(){},openPortal(){},adapt(){},markDone,setResonance(on){resonating=!!on;},setAvailable(ids){for(const [id,p] of markers){p.active=ids.includes(id);markDone(id,p.done);}},update(t,dt,camera,player){if(camera)camera.getWorldPosition(sky.position);localAtmosphere.update(t,camera,player,{reduced:!!reducedAtmosphere?.matches,powered:!purged&&!resonating});resonanceAmount+=(Number(resonating)-resonanceAmount)*Math.min(1,Math.max(0,dt)*2.1);
 familyMemory.update(dt,resonating,truthKnown,familyElapsed);c01Facade.update(player);
 const frontWeather=player?Math.max(0,Math.min(1,(player.z-74)/27))*Math.max(0,Math.min(1,(91-Math.abs(player.x+110))/18)):0;
 sky.material.color.copy(clearSkyTint).lerp(c01SkyTint,frontWeather);
 const rf=resonanceFrame(t,resonanceAmount);
 syncLight.intensity=rf.pulse*26;
 syncNodes.forEach((o,i)=>{const wave=Math.max(0,1-Math.abs(i/11-rf.travel)*4);o.material.emissiveIntensity=.20+rf.arch*(.9+wave*1.8);});
 for(const v of children.values()){
  for(const {leaf,q} of v.doors)leaf.rotation.y+=(q*(v.open?1.40:0)-leaf.rotation.y)*Math.min(1,Math.max(0,dt)*3.4);
  v.podLight.intensity=v.physical?(v.open?6:8)+rf.pulse*3:v.open?2+rf.pulse*9:16+rf.pulse*7;
 }
 reactorLight.intensity=purged?1.0:22;updateLights(t,player);nucleus.rotation.y=t*.5;nucleus.scale.setScalar(purged?.28:1+.05*Math.sin(t*3));flow.offset.y=t*.55;windSock.rotation.y=-.7+.23*Math.sin(t*.6);windSock.rotation.z=.08*Math.sin(t*2);for(let i=0;i<foam.length;i++){const q=(t*.36+i/foam.length)%1;foam[i].position.set(M15_WATER.x+Math.sin(i*5.8)*(.40+q*1.25),M15_WATER.poolY+.04,M15_WATER.z-1.10+q*2.3);foam[i].scale.setScalar(.6+.4*Math.sin(q*Math.PI));}for(let i=0;i<drones.length;i++){const a=t*.14+i*Math.PI/3;drones[i].position.set(-20+Math.cos(a)*112,40+i*3,-65+Math.sin(a)*95);drones[i].rotation.y=-a;animatePatrolRotors(drones[i],t);}mist.forEach((m,i)=>m.o.position.set(m.x+Math.sin(t*.08+i)*9,m.y,m.z));partner.update(t,dt,camera,{pulse:rf.pulse});},stats:()=>({spatialParts,roomFurniture,localAtmosphere:localAtmosphere.stats(),glacierDome:glacierDome.stats,blueLab:blueLab.stats(),c01Facade:c01Facade.stats(),transcendance:{...machine.stats(),instances:L.PODS.length,archiveInstances:archivePods.length},familyMemory:familyMemory.stats(),photoSky,alpine:{...alpine,snowTriangles:snowPos.length/9},trailDepth,mountedSignCount,ceilingFixtureCount,revision:'m15-architecture-v2',explorationStops,rooms:authoredSpaces.rooms.length,doors:authoredSpaces.doors.length,partitions:authoredSpaces.walls.length,furniture:authoredSpaces.furniture.filter(p=>p.kind!=='cover').length,tacticalCover:authoredSpaces.cover.length,shelters:authoredSpaces.shelters.length,galleries:galleries.length,galleryRoofs,entryPortals:entryPortals.stats,serviceFacades:serviceFacades.stats,facadeBays:exteriorBays.length,cascade:'terrain-following',extractionHardware:true,interiorBays:interiorBays.length,resonating,resonanceAmount,outcrops:outcrops.length,scans:scanMaterials.stats(),objectiveStations:L.OBJECTIVE_STATIONS.length,instances:total,batchCount:batch.size,colliders:m15WorldCollisions().length,zones:L.FLOORS.length,platforms:0,exploration:L.EXPLORATION.length,ramps:L.RAMPS.length,props:L.PROPS.length+L.EQUIPMENT.length+L.PODS.length,grounded:L.GROUNDED.length,terraces:L.TERRACES.length}),dispose(){if(disposed)return;disposed=true;roomFurniture.dispose();localAtmosphere.dispose();machine.dispose();blueLab.dispose();glacierDome.dispose();serviceFacades.dispose();entryPortals.dispose();c01Facade.dispose();familyMemory.dispose();for(const h of holographs){h.material.dispose();for(const o of h.meshes)o.geometry.dispose();}sky.geometry.dispose();sky.material.dispose();partner.dispose();scanMaterials.dispose();radiance?.dispose();for(const t of new Set(textures))t.dispose();root.removeFromParent();sun.removeFromParent();}};
}
