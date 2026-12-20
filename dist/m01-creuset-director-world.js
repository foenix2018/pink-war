import {fitControlThreshold} from './m01-creuset-control-threshold.js?v=1';
import {fitMagmaChambers} from './m01-creuset-magma-chambers.js?v=2';
import {fitFoundryStocks} from './m01-creuset-foundry-stocks.js?v=1';
import {fitFoundryCovers,FOUNDRY_COVER_SITES} from './m01-creuset-foundry-covers.js?v=1';
import {fitFoundryShields,FOUNDRY_SHIELD_SITES} from './m01-creuset-foundry-shields.js?v=uv-2';
import {fitFoundryJunction} from './m01-creuset-foundry-junction.js?v=uv-2';
import {ASSEMBLY_ARMS,ASSEMBLY_DECKS,fitAssemblyPlinths} from './m01-creuset-assembly-plinths.js?v=uv-2';
import {CREUSET_ASSEMBLY_CASES,fitAssemblyCases} from './m01-creuset-assembly-cases.js?v=uv-2';
import {finishCreusetKits} from './m01-creuset-fer-noir.js?v=2';
import {makeSatinSteel,applySatinSteel} from './m01-creuset-fer-satine.js?v=6';
import {fitBlackGrate} from './m01-creuset-black-grate.js?v=2';
import {descentLamps,fitDescentLamps} from './m01-creuset-descent-lamps.js?v=1';
import {materialLibrary,surveyDeck,fitSurfacePass,registerPillar} from './m01-creuset-patina.js?v=cloison-est-1';
import {mountCreusetMachine} from './m01-creuset-art.js?v=1';
import {mountReactor} from './m01-creuset-reacteur.js';
import {fitSecurityBooths,CREUSET_BOOTHS} from './m01-creuset-security-booth.js?v=continuite-1';
import {fitSecurityEntry} from './m01-creuset-security-entry.js?v=2';
import {fitWorkshopEntry} from './m01-creuset-workshop-entry.js?v=liaison-1';
import {fitWorkshopPipeRack} from './m01-creuset-workshop-rack.js?v=1';
import {fitWorkshopPipe} from './m01-creuset-workshop-pipe.js?v=traversees-1';
import {fitAuxBays} from './m01-creuset-security-aux.js?v=1';
import {fitAssemblyCell} from './m01-creuset-assembly-cell.js?v=maintenance-1';
import {fitFactoryCompletion} from './m01-creuset-completion-factory.js?v=controle-baies-1-rigole-1';
import {fitArenaCompletion} from './m01-creuset-completion-arena.js?v=remontee-1';
import {fitExitTread} from './m01-creuset-exit-tread.js?v=1';
import {fitArenaVestibule} from './m01-creuset-arena-vestibule.js?v=4';
import {fitCreusetEnclosure} from './m01-creuset-completion-enclosure.js?v=fonderie-cadre-1';
import {attachBridgePower} from './m01-creuset-bridge-power.js?v=1';
import {fitThermalVent} from './m01-creuset-thermal-vent.js?v=1';
import {fitIndustrialProps} from './m01-creuset-props-industrial.js?v=continuite-1';
import {fitTerminalProps} from './m01-creuset-props-terminal.js?v=caisses-3';
import {fitLavaPit} from './m01-creuset-lava-pit.js?v=3';
import {fitBridgeAtmosphere} from './m01-creuset-bridge-atmosphere.js?v=1';
import {bridgeGrating} from './m01-creuset-bridge-grating.js?v=1';
import {fitDescentRock} from './m01-creuset-descent-rock.js?v=1';
import {fitRavineRock} from './m01-creuset-ravine-rock.js?v=1';
import {fitDescentGate} from './m01-creuset-descent-gate.js?v=1';
import {fitTransferGate} from './m01-creuset-transfer-gates.js?v=3';
import {fitFoundryPour} from './m01-creuset-foundry-pour.js?v=rigole-1';
import {fitFoundryConduits} from './m01-creuset-foundry-conduits.js?v=cendres-attaches-1';
import {fitFoundryVessels} from './m01-creuset-foundry-vessels.js?v=1';
import {fitFoundryPivots} from './m01-creuset-foundry-pivots.js?v=1';
import {fitArenaConduits} from './m01-creuset-arena-conduits.js?v=1';
import {FOUNDRY_CHANNELS,FOUNDRY_CUTS,foundryFooting} from './m01-creuset-foundry-trench.js?v=1';
import {addFoundryEdging} from './m01-creuset-foundry-edging.js?v=1';
import {planWallDetails,fitCreusetWallDetails} from './m01-creuset-wall-details.js?v=fonderie-uv-2';
import {fitControlCabinets} from './m01-creuset-control-cabinets.js?v=cendres-attaches-1';
import {fitBridgeJoints} from './m01-creuset-bridge-joints.js?v=3';
import {bindCreusetStationReadouts} from './m01-creuset-station-readouts.js?v=6';
import {fitAssemblyConsoles} from './m01-creuset-console-assembly.js?v=1';
import {fitBridgeConsoles} from './m01-creuset-console-bridges.js?v=1';
import {fitPortiqueService} from './m01-creuset-portique-service.js?v=1';
import {fitArchiveLift} from './m01-creuset-archive-lift.js?v=2';
import {fitCheckpointModel} from './m01-creuset-checkpoint-model.js?v=fer-1';
import {railCollision} from './world-collision.js';
import {CREUSET_STAGES} from './m01-creuset-state.js';
const P=Math.PI,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),S=350/1505;
const wx=v=>(420-v)*S,wz=u=>(u-15)*S, pixel=(x,z)=>[z/S+15,420-x/S];
export const CREUSET_ZONE_NAMES=Object.freeze(['DESCENTE','SÉCURITÉ','ASSEMBLAGE','FONDERIE','CONTRÔLE','PASSERELLES','ARÈNE DU BOSS','SORTIE N2']);
// Source coordinates are in the original plan, excluding its legend. Each shell is
// independent, so the control room is a return branch, not the next hall on a rail.
const SHELL=[
 [[15,124],[61,86],[78,95],[93,129],[119,147],[130,174],[122,201],[144,228],[128,253],[131,297],[129,313],[91,313],[80,286],[65,261],[51,245],[34,208],[23,184]],
 [[74,311],[95,309],[127,309],[139,296],[160,296],[165,255],[188,245],[217,245],[237,263],[242,302],[242,489],[225,509],[145,509],[131,505],[110,513],[93,492],[76,485],[65,460],[65,340]],
 [[242,229],[247,174],[278,110],[299,97],[481,97],[500,118],[508,158],[518,159],[518,594],[486,611],[456,610],[430,631],[318,631],[290,609],[260,610],[242,585]],
 [[517,158],[559,158],[568,167],[604,167],[620,177],[652,181],[674,191],[687,206],[690,238],[732,238],[737,199],[754,191],[782,184],[811,169],[812,606],[786,629],[717,629],[708,649],[566,649],[546,630],[517,625]],
 [[614,87],[636,63],[783,63],[807,83],[812,101],[812,165],[789,190],[743,190],[730,203],[730,242],[690,242],[690,204],[680,194],[644,194],[616,171]],
 [[813,150],[838,137],[856,130],[979,130],[997,118],[1025,118],[1041,133],[1041,630],[1024,654],[1004,680],[857,680],[832,653],[813,651]],
 [[1039,299],[1054,259],[1082,214],[1113,181],[1150,159],[1190,142],[1204,130],[1205,102],[1234,89],[1327,99],[1344,125],[1348,151],[1379,178],[1405,205],[1425,254],[1443,304],[1449,352],[1448,455],[1433,492],[1405,532],[1369,564],[1334,582],[1284,598],[1218,600],[1177,591],[1134,573],[1103,550],[1073,515],[1054,479],[1039,432]],
 [[1445,372],[1462,361],[1462,283],[1507,283],[1520,305],[1520,447],[1505,463],[1461,463],[1461,430],[1445,430]]
];
const gatesUV=[[112,310,38,'u'],[242,433,24,'v'],[517,397,24,'v'],[708,229,35,'u'],[813,422,24,'v'],[1040,422,24,'v'],[1445,402,26,'v']];
const bands=[[0,28],[28,53],[53,117],[117,186],[137,186],[186,239],[239,333],[333,350]];
export const CREUSET_BOUNDS=Object.freeze({minX:wx(701),maxX:wx(55),minZ:0,maxZ:350});
export const CREUSET_SEGMENTS=Object.freeze(bands.map(([a,b],i)=>({name:CREUSET_ZONE_NAMES[i],a,b})));
const inside=(p,u,v)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if((b>v)!==(d>v)&&u<(c-a)*(v-b)/(d-b)+a)r=!r}return r};
export const CREUSET_WALL_PLANS=planWallDetails(SHELL,inside,gatesUV);
const D2=(u,v,a,b,c,d)=>{const dx=c-a,dy=d-b,t=clamp(((u-a)*dx+(v-b)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(u-(a+dx*t),v-(b+dy*t))};
const cross=[
 [[811,246],[830,246],[855,280],[968,280],[985,296],[1044,296]],
 [[811,422],[1044,422]],
 [[811,507],[847,507],[876,530],[976,530],[998,507],[1044,507]]
],levels=[6,0,-6];
const bridgeDeckHeight=(lane,u)=>levels[lane]*clamp(Math.min((u-813)/38,(1041-u)/38),0,1);
// Hot path shared by movement, floor height, and thermal triggers. Keep
// the same projection, radius and first-track tie break, without creating
// a slice and a temporary array on every step.
function pathDist(p,u,v){
 let best=Infinity;
 for(let j=1;j<p.length;j++){
  const a=p[j-1],b=p[j],d=D2(u,v,a[0],a[1],b[0],b[1]);
  if(d<best)best=d;
 }
 return best;
}
const bridgeBounds=cross.map(p=>p.reduce(([a,b,c,d],[x,z])=>[Math.min(a,x),Math.min(b,z),Math.max(c,x),Math.max(d,z)],[Infinity,Infinity,-Infinity,-Infinity]));
function bridgeAt(u,v){
 for(let j=0;j<cross.length;j++){
  const b=bridgeBounds[j];
  if(u>b[0]-8&&u<b[2]+8&&v>b[1]-8&&v<b[3]+8&&pathDist(cross[j],u,v)<8)return j;
 }
 return -1;
}
const onSpan=(u,v)=>u<835||u>1021||bridgeAt(u,v)!==-1;
// Whole sectors whose bounds exclude the point cannot contain it.
const shellBounds=SHELL.map(p=>p.reduce(([a,b,c,d],[x,z])=>[Math.min(a,x),Math.min(b,z),Math.max(c,x),Math.max(d,z)],[Infinity,Infinity,-Infinity,-Infinity]));
const shellContains=(i,u,v)=>{
 const b=shellBounds[i];
 return u>=b[0]&&u<=b[2]&&v>=b[1]&&v<=b[3]&&inside(SHELL[i],u,v);
};
const stageOf=(u,v)=>{
 for(let i=0;i<SHELL.length;i++)if(shellContains(i,u,v))return i;
 // exact openings only: those pads close tiny drafting seams at transitions.
 for(const [i,[a,b,w,ax]] of gatesUV.entries())if(Math.abs(u-a)<(ax==='u'?w/2:5)&&Math.abs(v-b)<(ax==='v'?w/2:6))return i;
 return -1
};
export const creusetStageContains=(i,x,z)=>{const [u,v]=pixel(x,z);return shellContains(i,u,v)||stageOf(u,v)===i};
export const creusetZoneAt=(z,x=0)=>stageOf(...pixel(x,z));
// Spatial lookup for the collision thickness of each visible shell wall. Rounded avatar
// clearance follows the same polygons as the art, including the shared wall of the return bay.
const edgeCells=new Map(),cell=32;
for(const poly of SHELL)for(let k=0;k<poly.length;k++){
 const [a,b]=poly[k],[c,d]=poly[(k+1)%poly.length],e=[a,b,c,d];
 for(let i=Math.floor((Math.min(a,c)-8)/cell);i<=Math.floor((Math.max(a,c)+8)/cell);i++)
  for(let j=Math.floor((Math.min(b,d)-8)/cell);j<=Math.floor((Math.max(b,d)+8)/cell);j++){
   const id=i*100+j;if(!edgeCells.has(id))edgeCells.set(id,[]);edgeCells.get(id).push(e)
  }
}
const openCut=(u,v)=>gatesUV.some(([a,b,w,ax],i)=>Math.abs(u-a)<(ax==='u'?w/2:(i===6?11:i===2?9:7))&&Math.abs(v-b)<(ax==='v'?w/2:(i===3?19:8)));
function nearShell(u,v,r){
 const edges=edgeCells.get(Math.floor(u/cell)*100+Math.floor(v/cell));
 if(!edges)return false;
 const clearance=(.52+Math.min(1.05,Math.max(0,r)))/S,limit=clearance*clearance;
 for(let j=0;j<edges.length;j++){
  const e=edges[j],du=e[2]-e[0],dv=e[3]-e[1];
  const t=clamp(((u-e[0])*du+(v-e[1])*dv)/(du*du+dv*dv||1),0,1);
  const x=u-(e[0]+du*t),z=v-(e[1]+dv*t);
  if(x*x+z*z<limit)return !openCut(u,v);
 }
 return false;
}
export function creusetCanWalk(x,z,r=.25){if(!Number.isFinite(x+z))return false;const [u,v]=pixel(x,z),i=stageOf(u,v);return i>=0&&!nearShell(u,v,r)&&(i!==5||onSpan(u,v))}
export function creusetHeight(x,z){
 const [u,v]=pixel(x,z);
 if(u<146&&v<313)return 13*clamp((311-v)/170,0,1);
 if(u>=565&&u<=650&&v>=290&&v<=620)return foundryFooting(u,v);
 if(u>1465)return 4*clamp((u-1465)/40,0,1);
 if(u>=812&&u<=1041){
 // The side landings feather from the nearest ramp. Determine both
 // the first matching bridge and the nearest edge in a single scan.
 if(u<835||u>1021){
  let nearest=Infinity,lane=0;
  for(let j=0;j<cross.length;j++){
   const d=pathDist(cross[j],u,v);
   if(d<8)return bridgeDeckHeight(j,u);
   if(d<nearest){nearest=d;lane=j;}
  }
  return bridgeDeckHeight(lane,u)*clamp((42-nearest)/30,0,1);
 }
 const j=bridgeAt(u,v);if(j>=0)return bridgeDeckHeight(j,u);
 }
 return 0
}
const sUV=(u,v)=>{const x=wx(v),z=wz(u);return {x,y:creusetHeight(x,z),z}};
const point=(u,v)=>({...sUV(u,v),yaw:P});
export const CREUSET_START=point(44,149),CREUSET_CHECKPOINT=point(57,175),CREUSET_EXIT=point(1497,402);
const station=(pts,pads)=>{const nodes=pts.map(p=>sUV(...p));return {...nodes[0],radius:2.25,nodes,controls:nodes,alternate:nodes[2],spawns:pads.map(p=>sUV(...p))}};
export const CREUSET_STATIONS=[
 station([[85,232],[59,169],[98,260]],[[68,197],[84,211],[90,246],[106,277]]),
 station([[146,352],[164,455],[202,390]],[[98,355],[128,384],[194,476],[205,450],[171,401]]),
 station([[375,284],[326,396],[426,502]],[[278,396],[320,448],[415,417],[438,460],[348,523],[383,371]]),
 station([[665,366],[704,444],[583,506]],[[555,353],[651,424],[668,490],[747,405],[746,503]]),
 station([[708,162],[656,154],[770,148]],[[646,121],[663,143],[742,157],[765,127]]),
 // Each height needs multiple legal arrival points. With only one on the
 // lower and upper spans, both scripted waves collapsed to a single unit.
 station([[962,421],[905,530],[913,280]],[[863,421],[934,421],[933,280],[965,530],[1014,421],
  [875,529],[986,520],[870,280],[975,287]]),
 station([[1284,462],[1161,390],[1346,394]],[[1197,368],[1156,439],[1303,437],[1267,309],[1205,481],[1364,394]]),
 station([[1474,396],[1485,379],[1497,401]],[[1475,316],[1486,339],[1504,414],[1478,442]])
];
const moltenPaths=FOUNDRY_CHANNELS;
export const creusetHazardAt=(x,z)=>{const [u,v]=pixel(x,z);return moltenPaths.some(p=>pathDist(p,u,v)<4.8)||Math.hypot((u-598)/10,(v-590)/6)<1};
function worn(T,kind){
 const n=64,data=new Uint8Array(n*n*4);let r=0x523029;
 for(let y=0;y<n;y++) for(let x=0;x<n;x++){
  r=(Math.imul(1664525,r)+1013904223)|0;
  let v=160+(r>>>26)-31+Math.sin(x*.17+Math.sin(y*.16)*3)*16+Math.cos(y*.28-x*.13)*8;
  if(kind==='rock')v+=23*Math.cos(.18*x)*Math.sin(.21*y+x*.13)-((x-y*2)%17===0?32:0);
  if(kind==='molten')v=40+Math.floor(183*(.51+.27*Math.sin(y*.52+Math.sin(x*.27)*2)+.18*Math.cos(y*.22+x*.4)));
  v=clamp(v,0,255);const k=(y*n+x)*4;
  data[k]=kind==='molten'?255:v;data[k+1]=kind==='molten'?v:v;data[k+2]=kind==='molten'?Math.max(3,(v-112)*.52):v;data[k+3]=255;
 }
 const t=new T.DataTexture(data,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
 if(kind==='molten')t.colorSpace=T.SRGBColorSpace;
 return t;
}

export function buildCreusetWorld(T,scene,opt={}){
 const low=!!opt.low,root=new T.Group();root.name='Le Creuset des Cendres · Plan directeur';scene.add(root);
 const rooms=CREUSET_ZONE_NAMES.map((n,i)=>{const a=new T.Group();a.name=String(i+1).padStart(2,'0')+' '+n;root.add(a);return a});
 const batches=new Map(),solids=[],fittedSolids=[],gateBoxes=[],gates=[],lights=[],arms=[],roofShots=[];
 const grain=worn(T,'metal'),rock=worn(T,'rock'),melt=worn(T,'molten');
 grain.name='Creuset · grain de préparation';
 const foundryGlow=[];
 const m={},mat=(color,roughness=.76,metalness=.1,map=grain)=>new T.MeshStandardMaterial({color,roughness,metalness,map});
 const glow=(color)=>new T.MeshBasicMaterial({color,toneMapped:false});
 Object.assign(m,{
  roof:mat(0x22242b,.96,.08), rock:mat(0x282425,.98,.01,rock), dark:mat(0x181b1f,.88,.15), coal:mat(0x30333b,.91,.17),
  steel:mat(0x64676e,.64,.47), trim:mat(0x90714c,.74,.33), frame:mat(0x626064,.74,.34),
  roseMetal:mat(0xbb426d,.49,.35), floor:mat(0x45454a,.85,.13), walk:mat(0x656166,.81,.21),
  glass:new T.MeshStandardMaterial({color:0x9caab5,transparent:true,opacity:.16,roughness:.20,metalness:.18,depthWrite:false,side:T.DoubleSide}),
  lowwhite:glow(0xa6a7a5), white:glow(0xf3e7d4), rose:glow(0xeb2475), hot:glow(0xff9644), signal:glow(0xe4a054), lava:new T.MeshBasicMaterial({map:melt,color:0xffb255,toneMapped:false}),
 });
 const maps=materialLibrary(T,low);
 const assign=(material,src,strength)=>{Object.assign(material,src);material.normalScale.setScalar(strength)};
 assign(m.floor,maps.deck,.19);m.floor.map=surveyDeck(T,low);m.floor.color.setHex(0xc5c8ca);m.floor.metalness=.13;m.floor.roughness=.98;
 assign(m.walk,maps.deck,.27);m.walk.color.setHex(0x847f7d);m.walk.metalness=.28;
 assign(m.rock,maps.rock,1.12);m.rock.color.setHex(0x686059);
 m.cutrock=m.rock.clone();m.cutrock.vertexColors=true;m.cutrock.flatShading=true;m.cutrock.side=T.DoubleSide;m.cutrock.color.setHex(0x696460);
 m.ochre=mat(0xb68b49,.86,.27);m.underseam=mat(0x28272b,.98,.17);
 m.foundryLava=m.lava.clone();
 m.foundryHot=m.hot.clone();
 // Blackened structural metal in all eight sectors; leave light, paint, stone and glass intact.
 const metalFinish={frame:[0x25282c,.74],trim:[0x1d2127,.81],steel:[0x292d32,.58],
   dark:[0x1e2025,.73],coal:[0x1a1d22,.78],ochre:[0x292b30,.73],underseam:[0x17191e,.78],
   panel:[0x24272b,.71],floor:[0x2a2e33,.82],walk:[0x272b30,.77],roseMetal:[0x23252a,.69]};
 const blackened=new Map();
 function roomMat(i,key,cylindrical=false){
  const tone=metalFinish[key];
  if(!tone)return m[key];
  const slot=(i===0?0:i===6&&key==='floor'?6:1)+':'+key+(cylindrical?':tube':'');
  if(!blackened.has(slot)){
   const finish=m[key].clone();finish.name=(i===0?'Descente':'Creuset')+' · fer noir / '+key+(cylindrical?' / tube':'');
   finish.color.setHex(tone[0]);
   if(!['floor','walk','underseam'].includes(key))finish.color.multiplyScalar(cylindrical?1.27:1.55);finish.roughness=tone[1];finish.metalness=key==='floor'?.43:key==='trim'?.31:.59;
   if(i===6&&key==='floor'){finish.roughness=.93;finish.metalness=.25;}
   blackened.set(slot,finish);
  }
  return blackened.get(slot);
 }
 const grateMap=bridgeGrating(T,low);
 // Flat landing pads keep their authored surface. The dedicated cutout
 // material applies only to the three spans, never other rooms.
 m.bridgegrate=new T.MeshStandardMaterial({name:'Passerelles · caillebotis',color:0x50545b,map:grateMap,
   roughness:.63,metalness:.71,alphaTest:.33,side:T.DoubleSide});
 m.bridgegrate.forceSinglePass=true;
 const bridgeGrate={spans:0,bolts:0,railSections:0,oldRailSections:0,atlasBytes:grateMap.image.data.byteLength};
 const cube=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,low?10:16),plate=new T.CylinderGeometry(1,1,1,low?30:48),beam=new T.Object3D();
 const A=new T.Vector3(),B=new T.Vector3(),Y=new T.Vector3(0,1,0);
 let triangles=0,drawBatches=0,instances=0;
 const surfaceBatches=new Map();
 function inst(i,key,g,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  beam.position.set(x,y,z);beam.scale.set(w,h,d);beam.rotation.set(rx,ry,rz);beam.updateMatrix();
  const id=i+':'+key+':'+g.id;
  if(!batches.has(id))batches.set(id,{i,key,g,items:[]});batches.get(id).items.push(beam.matrix.clone());
 }
 function box(i,key,x,y,z,w,h,d,col=false,ry=0){inst(i,key,cube,x,y,z,w,h,d,0,ry);if(col)solids.push({x,y:y-h*.5,z,hx:w*.5,hz:d*.5,height:h})}
 // Merge non-instanced floor strips into one indexed, textured mesh per material and sector.
 function meshRoom(i,key,g){const id=i+':'+key,k=surfaceBatches.get(id)||{i,key,p:[],t:[],idx:[]},off=k.p.length/3;
  k.p.push(...g.attributes.position.array);k.t.push(...g.attributes.uv.array);
  for(const n of g.index.array)k.idx.push(off+n);surfaceBatches.set(id,k);g.dispose();
 }
 function tube(i,key,a,b,r){
  A.fromArray(a);B.fromArray(b).sub(A);const h=B.length();if(h<.01)return;
  beam.quaternion.setFromUnitVectors(Y,B.multiplyScalar(1/h));
  inst(i,key,cyl,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,h,r,beam.rotation.x,beam.rotation.y,beam.rotation.z);
 }
 function column(i,key,x,y,z,r,h,round=false){inst(i,key,round?plate:cyl,x,y,z,r,h,r)}
 function here(i,key,x,z,plus,w,h,d,col=false){box(i,key,x,creusetHeight(x,z)+plus,z,w,h,d,col)}
 function slab(i,key,rects,yf){
  const pos=[],uv=[],idx=[];
  for(const [x,X,z,Z] of rects){
   const [l,r]=rects.outline?.(Z)||[x,X];const q=pos.length/3;
   for(const [a,b] of [[x,z],[X,z],[l,Z],[r,Z]]){pos.push(a,yf(a,b),b);uv.push(a*.27,b*.27)}
   idx.push(q,q+2,q+1,q+1,q+2,q+3);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return meshRoom(i,key,g);
 }
 function pathEdge(i,x,a,b,r=.04){
  for(let z=a;z<b;z+=2.4){
   const end=Math.min(b,z+2.4),y=creusetHeight(x,z),Y=creusetHeight(x,end);
   tube(i,'trim',[x,y+1.00,z],[x,Y+1.00,end],r);tube(i,'frame',[x,y+.56,z],[x,Y+.56,end],r*.72);
   here(i,'steel',x,z,.48,.12,.96,.12);
  }
 }
 function container(i,x,z,s=1,render=true){
  const y=creusetHeight(x,z);
  if(!render){
   // The Blender case meshes replace the old blocks, but not their cover volume.
   solids.push({x,y:(y+s*.47)-(s*.94)*.5,z,hx:(s*1.98)*.5,hz:(s*1.23)*.5,height:s*.94});
   return;
  }
  box(i,'coal',x,y+s*.47,z,s*1.98,s*.94,s*1.23,true);
  box(i,'steel',x,y+s*.96,z,s*2.00,s*.105,s*1.28);
  for(const xx of [-.752,.752])box(i,'frame',x+s*xx,y+s*.52,z,s*.15,s*.92,s*1.29);
  box(i,'trim',x,y+s*.62,z-s*.636,s*1.14,s*.14,s*.027);
 }
 function lamp(i,x,y,z,warm=false){
  box(i,'coal',x,y,z,1.43,.16,.51);
  box(i,warm?'signal':'white',x,y-.091,z,1.16,.037,.216);
 }
 function consoleAt(i,p){
  const x=p.x+(p.x>0?.30:p.x<0?-.30:0),z=p.z+.78,y=creusetHeight(x,z);
  if(i===0||i===1||i===2||i===4||i===5||i===7){
   // The sculpted housing replaces the proxy visually, not its authored footprint.
   solids.push({x,y:(y+.51)-1.02*.5,z,hx:.72*.5,hz:.58*.5,height:1.02});return;
  }
  box(i,'dark',x,y+.51,z,.72,1.02,.58,true);
  box(i,'frame',x,y+1.075,z,.9,.16,.65);
  box(i,'coal',x,y+1.39,z+.18,.93,.54,.17);
  if(i!==1&&i!==2&&i!==5&&i!==7)box(i,i===4?'rose':'lowwhite',x,y+1.43,z+.086,.71,.29,.022);
  for(const n of [-.22,0,.22])box(i,'dark',x+n,y+1.172,z-.164,.07,.045,.12);
  box(i,'signal',x+.31,y+1.184,z-.17,.073,.043,.09);
 }
 // All visible objects below are placed from the registered plan, not an image pasted onto the level.
 const saved=CREUSET_STATIONS;
 // Keep the authored node layout for saves, wave placement and navigation.
 // Only materialise furniture where the route actually accepts a command.
 const consoleStations=saved.map((spec,sector)=>({...spec,nodes:spec.nodes.slice(0,
  sector===1?3:CREUSET_STAGES[sector].commands.length)}));
 function meshDeck(i,uv,fn=creusetHeight,key='floor',holes=[]){
  const outer=uv;uv=outer.concat(...holes);
  const pos=[],tex=[];for(const [u,v] of uv){const x=wx(v),z=wz(u);pos.push(x,fn(x,z),z);tex.push(x*.21,z*.21)}
  const idx=T.ShapeUtils.triangulateShape(outer.map(([u,v])=>new T.Vector2(u,v)),holes.map(r=>r.map(([u,v])=>new T.Vector2(u,v)))).flatMap(([a,b,c])=>[a,c,b]);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));g.setIndex(idx);g.computeVertexNormals();
  // UV to XZ preserves handedness; triangulation libraries may normalize contour winding.
  if(g.attributes.normal.getY(0)<0){for(let j=0;j<idx.length;j+=3)[idx[j+1],idx[j+2]]=[idx[j+2],idx[j+1]];g.setIndex(idx);g.computeVertexNormals()}
  meshRoom(i,key,g)
 }
 const wh=(u,v)=>creusetHeight(wx(v),wz(u));
 const BUV=(i,key,u,v,y,du,h,dv,coll=false)=>box(i,key,wx(v),y,wz(u),dv*S,h,du*S,coll);
 const CUV=(i,key,u,v,y,r,h,round=true)=>column(i,key,wx(v),y,wz(u),r*S,h,round);
 const P3=(u,v,y)=>[wx(v),y,wz(u)];
 const line=(i,key,u,v,U,V,y,Y,gauge)=>tube(i,key,P3(u,v,y),P3(U,V,Y),gauge);
 const solid=(kind,x,y,z,w,h,d,collisionYaw=0)=>fittedSolids.push({kind,x,y,z,hx:w*.5,hz:d*.5,height:h,collisionYaw,mantle:false,surface:'metal'});
 const bar=(i,key,a,b,y,h,thick,kind)=>{
  const x=wx(a[1]),X=wx(b[1]),z=wz(a[0]),Z=wz(b[0]);
  const width=Math.hypot(X-x,Z-z)+.06,yaw=Math.atan2(X-x,Z-z);
  box(i,key,(x+X)*.5,y,(z+Z)*.5,thick,h,width,false,yaw);
  if(kind)solid(kind,(x+X)*.5,y-h*.5,(z+Z)*.5,thick,h,width,yaw);
 };
 // The ravine rails are tangent to the deck, not a row of short tubes.
 // Retain every support, but cut the tubes only at changes of grade.
 const descentGuard={before:0,after:0,feet:0};
 function railing(i,p,base=0,gradeBreaks){
  const descent=i===0&&!!gradeBreaks,bridge=i===5&&!!gradeBreaks;
  for(let j=1;j<p.length;j++){
   const [u,v]=p[j-1],[U,V]=p[j],d=Math.hypot(U-u,V-v),n=Math.ceil(d/19);
   const get=(t)=>{const a=u+(U-u)*t,b=v+(V-v)*t;return [a,b,(typeof base==='function'?base(a,b):base)]};
   const rail=(t,q)=>{const [a,b,y]=get(t),[A,B,Y]=get(q);
    // Keep the shared landings open sideways. Only the suspended spans need continuous rails.
    if(bridge&&(Math.max(a,A)<=835+.001||Math.min(a,A)>=1021-.001))return false;
    line(i,'trim',a,b,A,B,y+1.04,Y+1.04,.057);line(i,'steel',a,b,A,B,y+.47,Y+.47,.036);
    if(Math.hypot(a-A,b-B)>.01){
      const shape=railCollision(P3(a,b,y),P3(A,B,Y),1.10);
      fittedSolids.push({...shape,hx:.071,mantle:false});
    }
    return true;
   };
   if(gradeBreaks){
    const c=descent?v:u,C=descent?V:U;
    const cuts=[0,...(Math.abs(C-c)>.001?gradeBreaks.map(b=>(b-c)/(C-c)).filter(t=>t>0&&t<1):[]),1].sort((a,b)=>a-b);
    let segments=0;
    for(let k=1;k<cuts.length;k++)if(rail(cuts[k-1],cuts[k]))segments++;
    if(bridge){
     bridgeGrate.guardSegments=(bridgeGrate.guardSegments??0)+segments;
     bridgeGrate.oldGuardSegments=(bridgeGrate.oldGuardSegments??0)+n;
    }else if(descent){descentGuard.before+=n;descentGuard.after+=cuts.length-1;}
   }
   for(let k=0;k<n;k++){const [a,b,y]=get(k/n);
    if(!gradeBreaks)rail(k/n,(k+1)/n);
    const onBank=bridge&&(a<835||a>1021);
    const footing=gradeBreaks?(onBank?Math.min(y,wh(a,b)):y)-.065:y-.025;
    BUV(i,'frame',a,b,(footing+y+1.025)*.5,.63,y+1.025-footing,.63);
    if(descent){
     const floor=wh(a,b);
     // Keep each shoe seated; the bearing height follows even the steep side.
     BUV(i,'frame',a,b,floor-.031,.97,.111,.93);
     descentGuard.feet++;
    }
    if(onBank){
     const floor=wh(a,b);
     BUV(i,'frame',a,b,floor-.077,.96,.17,1.02);
     bridgeGrate.guardShoes=(bridgeGrate.guardShoes??0)+1;
    }
   }
   if(gradeBreaks&&j===p.length-1){
    const [a,b,y]=get(1),floor=Math.min(y,wh(a,b))-.065;
    BUV(i,'frame',a,b,(floor+y+1.065)*.5,.63,y+1.065-floor,.63);
    BUV(i,'frame',a,b,floor+.015,.99,.16,1.08);
    if(bridge)bridgeGrate.guardShoes=(bridgeGrate.guardShoes??0)+1;else if(descent)descentGuard.feet++;
   }
  }
 }
 const polyLine=(i,k,p,y,r)=>p.slice(1).forEach(([u,v],j)=>line(i,k,...p[j],u,v,y,y,r));
 // Step a continuous service run over a gate approach instead of leaving a
 // visually solid tube across its walking corridor. Other segments stay put.
 function raisedServiceRun(i,key,points,y,r,center,top){
  const level=v=>y+(top-y)*clamp((24-Math.abs(v-center))/9,0,1);
  for(let j=1;j<points.length;j++){
   const [u,v]=points[j-1],[U,V]=points[j],breaks=[0,1];
   if(Math.abs(V-v)>.001)for(const d of [-24,-15,15,24]){
    const t=(center+d-v)/(V-v);if(t>0&&t<1)breaks.push(t);
   }
   breaks.sort((a,b)=>a-b);
   for(let q=1;q<breaks.length;q++){
    const a=breaks[q-1],b=breaks[q],v1=v+(V-v)*a,v2=v+(V-v)*b;
    line(i,key,u+(U-u)*a,v1,u+(U-u)*b,v2,level(v1),level(v2),r);
   }
  }
 }

 function walkway(i,p,w,hgt,guard=true,deckType='walk'){
  // Connected mitered deck strips; the same centerline determines walkability over the void.
  let L=[],R=[];
  const vec=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],d=Math.hypot(x,y)||1;return [-y/d,x/d]};
  p.forEach(([u,v],j)=>{const l=vec(p[Math.max(0,j-1)],p[j===0?1:j]),r=vec(p[j],p[j===p.length-1?j-1:j+1]);
   if(j===p.length-1){r[0]=l[0];r[1]=l[1]}
   const sum=Math.hypot(l[0]+r[0],l[1]+r[1])||1,nx=(l[0]+r[0])/sum,ny=(l[1]+r[1])/sum,k=w/Math.max(.58,nx*l[0]+ny*l[1]);
   L.push([u+nx*k,v+ny*k]);R.push([u-nx*k,v-ny*k])
  });
  const val=(u,v)=>typeof hgt==='function'?hgt(u,v):hgt;
  for(let j=1;j<p.length;j++){
   // additional samples ensure terrain height and visible decks agree through ramp/level transition.
   const N=Math.max(1,Math.ceil(Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1])/8));
   for(let n=0;n<N;n++){
    const ler=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t),l=ler(L[j-1],L[j],n/N),r=ler(R[j-1],R[j],n/N),L1=ler(L[j-1],L[j],(n+1)/N),R1=ler(R[j-1],R[j],(n+1)/N);
    if(deckType==='walk')meshDeck(i,[l,L1,R1,r],(x,z)=>val(...pixel(x,z))+.028,'walk')
   }
  }
  if(guard){const breaks=deckType==='rails-only'?[813,835,851,1003,1021,1041]:i===0&&deckType==='grate'?[141,311]:undefined;railing(i,L,val,breaks);railing(i,R,val,breaks)}
  return [L,R]
 }
 m.panel=mat(0x838182,.78,.34);assign(m.panel,maps.deck,.33);
 // Cut openings into real walls instead of drawing a door on top of a solid facade.
 const physicalGates=gatesUV.map(([u,v,w,axis])=>({u,v,w,axis}));
 const notch=openCut;
 const overhead=[],descentSections=[],descentSeats=[],securityBulkhead=[];
 const thresholdInspection={foundryServicePiecesRemoved:0,bridgeWallFaces:0,raisedBanks:0,approachCabinetsRemoved:0};
 const finishInspection={arenaWallFaces:0,arenaRingSectionsCut:0,exitWallFaces:0,bridgeEdgeHardware:0,crownLights:0,exitEdgeHardware:0};
 function wall(i,outline){
  const n=outline.length;for(let j=0;j<n;j++){
   const [baseU,v]=outline[j],[endU,V]=outline[(j+1)%n];
   // In the exit the plain shell used to sit in front of the fitted cabin back.
   // Set only the retaining wall's visual face behind it; leave SHELL intact.
   const relief=i===7&&baseU===1520&&endU===1520?1.67:0;
   const u=baseU+relief,U=endU+relief,len=Math.hypot(U-u,V-v),N=Math.ceil(len/6);
   const point=t=>[u+(U-u)*t,v+(V-v)*t];
   const fittedSecurityFace=i===1&&u===242&&U===242;
   const fittedFoundryFace=(i===2&&u===518&&U===518||i===3&&u===517&&U===517);
   function span(from,to){
    const h=[5.7,7.3,9.0,9.3,6.6,14,9.5,8][i],base=i===5?-14:Math.min(wh(...from),wh(...to))-.47;
    const top=i===5?4.7:Math.max(wh(...from),wh(...to))+h;
    if(i===0||fittedSecurityFace){
      const x=wx(from[1]),X=wx(to[1]),z=wz(from[0]),Z=wz(to[0]);
      solid('creuset-shell', (x+X)*.5,base,(z+Z)*.5,1.04,top-base,Math.hypot(X-x,Z-z)+.04,Math.atan2(X-x,Z-z));
      if(i===0)descentSections.push({a:from,b:to,base,top});
      else securityBulkhead.push({u:from[0],v:from[1],V:to[1],base,top});
      return;
    }
    bar(i,'dark',from,to,(top+base)/2,top-base,1.22,'creuset-shell');
    bar(i,'steel',from,to,top+.02,.25,1.46);
    if(i!==0){bar(i,'frame',from,to,top-.58,.19,1.40);bar(i,'frame',from,to,Math.min(top-1.6,base+2.2),.23,1.4)}
   }
   // Both faces share the same exact surveyed throat. A midpoint mask used to
   // leave different overhanging jamb bands on the two overlapping shells.
   const bridgeMouth=(i===3||i===5)&&Math.abs(u-813)<=3&&Math.abs(U-813)<=3&&Math.min(v,V)<407&&Math.max(v,V)>437;
   const arenaMouth=(i===5&&Math.abs(u-1040)<=2&&Math.abs(U-1040)<=2||
    i===6&&Math.min(u,U)<1043&&Math.max(u,U)<1071)&&Math.min(v,V)<438&&Math.max(v,V)>406;
   if(fittedFoundryFace){
    // Both shell faces meet the same fixed jamb, rather than landing at
    // different points sampled along each shell's 6-pixel wall segments.
    const {v:C,w}=physicalGates[2], L=C-w*.5-.19/S,R=C+w*.5+.19/S;
    const min=Math.min(v,V),max=Math.max(v,V);
    if(L>min)span([u,min],[u,Math.min(L,max)]);
    if(R<max)span([u,Math.max(R,min)],[u,max]);
   }else if(fittedSecurityFace){
    // Use this leaf's real jambs, not a cut decided by the nearest
    // six-pixel edge sample. The sill and collider are unchanged.
    const {v:C,w}=physicalGates[1],L=C-w*.5-.24,R=C+w*.5+.24;
    const min=Math.min(v,V),max=Math.max(v,V);
    if(L>min)span([u,min],[u,Math.min(L,max)]);
    if(R<max)span([u,Math.max(R,min)],[u,max]);
   }else if(bridgeMouth||arenaMouth){
    const t0=((bridgeMouth?407:406)-v)/(V-v),t1=((bridgeMouth?437:438)-v)/(V-v);
    const first=clamp(Math.min(t0,t1),0,1),last=clamp(Math.max(t0,t1),0,1);
    if(first>.001)span(point(0),point(first));if(last<.999)span(point(last),point(1));
    if(bridgeMouth)thresholdInspection.bridgeWallFaces++;else finishInspection.arenaWallFaces++;
   }else{
    let start=-1;
    for(let k=0;k<=N;k++){const [A,B]=point((k+.5)/N),draw=k<N&&!notch(A,B);
     if(draw&&start<0)start=k;
     if(!draw&&start>=0){span(point(start/N),point(k/N));start=-1}
    }
   }
   for(let k=0;k<len;k+=19){const t=(k+4)/len;if(t>=1)break;const [a,b]=point(t);
    if(notch(a,b)||(fittedFoundryFace&&Math.abs(b-397)<15.8)||((bridgeMouth||arenaMouth)&&Math.abs(b-422)<17.2))continue;
    const g=wh(a,b),ht=i===5?6.6:i===0?5.3:6.95;
    if(i===0)descentSeats.push({u:a,v:b});
    if(!fittedSecurityFace)BUV(i,'frame',a,b,g+ht*.5,2.1,ht,2.4);
    if((j+Math.floor(k))%3===0)BUV(i,i===4||i===6?'rose':'lowwhite',a,b,g+ht*.67,2.3,.12,2.5);
   }
  }
 }
 let descentGate;const transferGates={},handoffPlates=[];
 function gateway(i){
  const {u,v,w,axis}=physicalGates[i],x=wx(v),z=wz(u),y=wh(u,v),dx=axis==='v',width=w*S;
  const g=new T.Group();g.position.set(x,y,z);rooms[i].add(g);
  if(!dx)g.rotation.y=P/2;
  if(i===0){
   descentGate=fitDescentGate(T,{group:g,width,metal:roomMat(i,'steel'),low});
   triangles+=descentGate.triangles;drawBatches+=descentGate.draw;
  }else{
   const leaf=fitTransferGate(T,{group:g,width,low,hot:i===2,style:[null,'duct','foundry','maintenance','bridge','arena','exit'][i],steel:roomMat(i,'steel'),dark:roomMat(i,'coal')});
   transferGates[i]=leaf;triangles+=leaf.triangles;drawBatches+=leaf.draw;
  }
  // The first and arena gates have their own fitted Blender surrounds.
  if(i===3){
   const frame=fitControlThreshold(T,rooms[i],{x,y,z,material:roomMat(i,'steel')});
   triangles+=frame.triangles;drawBatches+=frame.draw;
  }else if(i!==5&&i!==0&&i!==1&&i!==2){
  for(const s of [-1,1])box(i,'steel',x+(dx?s*width*.5:0),y+2.65,z+(dx?0:s*width*.5),dx?.30:.76,5.3,dx?.76:.30);
  box(i,'frame',x,y+5.20,z,dx?width+.70:.78,.40,dx?.78:width+.70);
  }
  const gate={kind:'creuset-gate',gate:true,mantle:false,x,y,z,hx:dx?width*.5:.34,hz:dx?.34:width*.5,height:4.7};
  if(i===3||i===4){
   // Cantilevered from the stationary jamb, not the top of the sliding leaf.
   const plate=i===3?{room:4,x:x+.55,y:y+2.86,z:z+width*.5-.53,width:1.55,turn:P/2}:
     {room:3,x:x-width*.5+.65,y:y+2.86,z:z-.55,width:2.55,turn:P};
   box(plate.room,'steel',plate.x,plate.y,plate.z,dx?plate.width+.13:.32,.52,dx?.32:plate.width+.13);
   if(dx)plate.z-=.164;else plate.x+=.164;
   handoffPlates[i]=plate;
  }
  gates.push(g);gateBoxes.push(gate)
 }
 scene.background=new T.Color(0x0b0c10);scene.fog=new T.FogExp2(0x0f1117,.0048);
 root.add(new T.HemisphereLight(0xc9d1df,0x59535a,1.10));
 const fill=new T.DirectionalLight(0xe4ded9,1.06);fill.position.set(-11,46,-12);root.add(fill);
 function addLight(i,u,v,h,c,w,r){const a=new T.PointLight(c,w,r,1.68);a.position.set(wx(v),wh(u,v)+h,wz(u));rooms[i].add(parkStatic(a));lights.push(a)}
 const lum=[[77,215,3.10,0xd7e3ef,122,34],[153,416,5,0xeae3e6,240,38],[380,311,7,0xf6b8bf,350,55],[590,343,3,0xff7c28,360,35],[714,129,5,0xffd5e0,205,33],[927,465,-6.5,0xff8231,335,61],[1192,403,9.3,0xffddd8,760,68],[1495,402,5,0xe7eaf0,160,20]];
 for(let i=0;i<8;i++){
  if(i!==5){
   if(i===0){
    // Banked entrance is triangulated on a dense local grid so collision height and stairs agree.
    for(let v=86;v<314;v+=3){const V=Math.min(314,v+3),bounds=(y)=>{const cuts=[];SHELL[0].forEach(([a,b],k)=>{const [c,d]=SHELL[0][(k+1)%SHELL[0].length];if((b<=y&&d>y)||(d<=y&&b>y))cuts.push(a+(c-a)*(y-b)/(d-b))});return cuts.sort((a,b)=>a-b)};
     const l=bounds(v+.001),r=bounds(V-.001);if(l.length>=2&&r.length>=2)meshDeck(0,[[l[0],v],[l.at(-1),v],[r.at(-1),V],[r[0],V]]);
    }
   }else if(i===7){
    const cuts=[1445,1461.1,1464.9,1470,1475,1480,1485,1490,1495,1500,1505,1507,1510,1519.99];
    const sides=u=>{const vs=[];SHELL[7].forEach(([a,b],n)=>{const[c,d]=SHELL[7][(n+1)%SHELL[7].length];if((a<=u&&c>u)||(c<=u&&a>u))vs.push(b+(d-b)*(u-a)/(c-a))});return vs.sort((a,b)=>a-b)};
    for(let j=1;j<cuts.length;j++){let a=cuts[j-1],b=cuts[j],l=sides(a+.001),r=sides(b-.001);if(l.length>=2&&r.length>=2)meshDeck(7,[[a,l[0]],[b,r[0]],[b,r.at(-1)],[a,l.at(-1)]])}
   }else if(i===3){
    meshDeck(i,SHELL[i],()=>0,'floor',FOUNDRY_CUTS.map(g=>g.top));
    const pos=[],uv=[],col=[],ix=[];
    for(const cut of FOUNDRY_CUTS)for(const tri of cut.tris){
     const n=pos.length/3,[[a,b],[c,d],[e,f]]=tri;
     for(const [u,v,y] of tri){pos.push(wx(v),y,wz(u));uv.push(u*.13,v*.13);const depth=.83+y*.22;col.push(depth,depth*.988,depth*.967);}
     if((c-a)*(f-b)-(d-b)*(e-a)<0)ix.push(n,n+1,n+2);else ix.push(n,n+2,n+1);
    }
    const start=ix.length,trim=addFoundryEdging(FOUNDRY_CUTS,wx,wz,{pos,uv,col,ix},low);
    const cut=new T.BufferGeometry();cut.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    cut.setAttribute('uv',new T.Float32BufferAttribute(uv,2));cut.setAttribute('color',new T.Float32BufferAttribute(col,3));cut.setIndex(ix);cut.computeVertexNormals();
    cut.computeBoundingSphere();
    const lining=roomMat(3,'coal').clone();lining.vertexColors=true;lining.side=T.DoubleSide;
    lining.color.setHex(0x33373f);lining.metalness=.035;lining.roughness=.92;
    const trench=new T.Mesh(cut,lining);trench.name='Fonderie · rigoles creusées';trench.userData.edging={start,...trim};
    rooms[3].add(parkStatic(trench));triangles+=ix.length/3;drawBatches++;
   }else meshDeck(i,SHELL[i]);
  }
  wall(i,SHELL[i]);addLight(i,...lum[i]);if(i<7)gateway(i);
  for(const g of consoleStations[i].nodes)consoleAt(i,g);
 }
 const descentRock=fitDescentRock(T,{low,room:rooms[0],material:m.rock,wx,wz,wh,inside,outline:SHELL[0],sections:descentSections,anchors:[...CREUSET_WALL_PLANS[0].anchors,...descentSeats]});
 triangles+=descentRock.triangles;drawBatches+=descentRock.draw;
 // Access and hazard lights integrated into surrounding structures. No guide or arrows on the floor.
 const ramp=[[35,135],[55,172],[78,215],[95,251],[105,287],[108,311]];
 const [rampLeft,rampRight]=walkway(0,ramp,7.5,wh,true,'grate');
 const grille={low,room:rooms[0],center:ramp,left:rampLeft,right:rampRight,wx,wz,height:wh};
 rooms[0].userData.descentGuard=descentGuard;
 const lampLayout=descentLamps(grille);
 const blackGrate=fitBlackGrate(T,{...grille,lampLayout});
 const lowLights=fitDescentLamps(T,{room:rooms[0],layout:lampLayout,metal:roomMat(0,'steel')});
 triangles+=lowLights.triangles;drawBatches+=lowLights.draw;
 triangles+=blackGrate.triangles;drawBatches+=blackGrate.draw;
 // Security bays, inward-facing booths and shuttered auxiliary equipment.
 for(const [u,v] of CREUSET_BOOTHS){
  // Place the clear panel inside the beveled opening, not behind the frame.
  BUV(1,'glass',u,v+4.05+.385/S,2.105,9.0,.76,.19);
  BUV(1,'trim',u,v-4.1,.56,10,.10,.65)
 }
 for(const v of [322,481])for(const u of [81,220])lamp(1,wx(v),4.4,wz(u));
 // Visible upper and lower ledges in the assembly hall. Intermittent brackets connect deck and shell.
 const ring=[[250,209],[282,206],[317,166],[433,166],[459,193],[501,193],[501,578],[451,578],[425,602],[316,602],[289,582],[255,582]];
 walkway(2,ring,6.6,4.4);
 // The section rising above the gate is a continuous Blender extrusion, fitted below.
 const pipe=[[253,197],[292,195],[314,140],[452,140],[482,167],[489,552],[458,561],[423,620],[318,620],[297,600],[257,595]];
 polyLine(2,'roseMetal',pipe.slice(0,5),1.9,.54);
 raisedServiceRun(2,'roseMetal',pipe.slice(4,6),1.9,.54,397,6.80);
 polyLine(2,'roseMetal',pipe.slice(5),1.9,.54);

 for(const [u,v,yaw,scale] of ASSEMBLY_ARMS){
  const x=wx(v),z=wz(u);
  solids.push({x,y:0,z,hx:13*S*.5,hz:13*S*.5,height:.8});
  const a=mountCreusetMachine(T,rooms[2],Object.fromEntries(Object.keys(m).map(key=>[key,roomMat(2,key)])),{x,y:.98,z,yaw,scale});arms.push(a);triangles+=a.triangles;drawBatches+=a.batches
 }
 for(const [u,v,U,V] of ASSEMBLY_DECKS)BUV(2,'frame',(u+U)/2,(v+V)/2,.12,U-u,.24,V-v);
 const assemblyPlinths=fitAssemblyPlinths(T,rooms[2],{wx,wz,scale:S,material:roomMat(2,'steel')});
 triangles+=assemblyPlinths.triangles;drawBatches+=assemblyPlinths.batches;
 // The static assembly cell is fitted as one Blender mesh below.
 for(const [u,v] of CREUSET_ASSEMBLY_CASES)container(2,wx(v),wz(u),1.25,false);
 const assemblyCases=fitAssemblyCases(T,rooms[2],{wx,wz,height:creusetHeight,material:roomMat(2,'steel')});
 triangles+=assemblyCases.triangles;drawBatches+=assemblyCases.batches;instances+=assemblyCases.mesh.count;
 const magmaChambers=fitMagmaChambers(T,{low,room:rooms[3],stone:m.rock});
 triangles+=magmaChambers.triangles;drawBatches+=magmaChambers.draw;
 // Foundry: tilted crucible, falling sheet of metal and two bright connected gutters in black masonry.
 const furnace=new T.Group();furnace.name="Fonderie · bascule et creuset";furnace.position.set(wx(279),5.12,wz(576));furnace.rotation.z=.51;rooms[3].add(furnace);
 function pot(top,base,h,y,k){const g=new T.CylinderGeometry(top,base,h,low?20:36,1,true),obj=new T.Mesh(g,m[k]);obj.position.y=y;furnace.add(obj);triangles+=g.index.count/3;drawBatches++}
 pot(4.4,3.54,8.0,0,'coal');pot(4.51,4.49,.62,3.86,'frame');pot(3.83,3.43,2.14,2.78,'foundryLava');pot(3.84,3.80,.42,3.78,'foundryHot');
 const cap=new T.Mesh(new T.CylinderGeometry(3.81,3.51,.64,low?20:36),m.foundryLava);cap.position.y=3.12;furnace.add(cap);drawBatches++;
 // The two aligned bearings and their offset feet are fitted with the rest of the scenery.
 CUV(3,'foundryLava',601,589,-.51,7.3,.09);
 // The two buffer vessels share a Blender instance; installed below with their link.
 for(const [u,v,s] of FOUNDRY_COVER_SITES)container(3,wx(v),wz(u),s,false);
 const foundryCovers=fitFoundryCovers(T,rooms[3],{wx,wz,height:creusetHeight,material:roomMat(3,'steel')});
 triangles+=foundryCovers.triangles;drawBatches+=foundryCovers.drawBatches;instances+=foundryCovers.mesh.count;
 // Single open shaft. Three east/west footbridges, the outer two with the elbows on the reference.
 // Only the two landings and those three surfaces have collision; no invisible fourth crossing.
 const mouths=cross.map(lane=>[835,1021].map((u,side)=>{
  const j=lane.findIndex(([U])=>U>=u),[a,b]=lane[j-1],[c,d]=lane[j];
  return {u,side,v:b+(d-b)*(u-a)/(c-a),heading:Math.atan2(d-b,c-a)};
 }));
 // The landings and spans now meet at a common section instead of
 // drawing two different slabs through each other on the sloping approaches.
 let landingVertices=0;
 const westSeam=835,eastSeam=1021;
 const bridgeRails=[],bridgeUtility=[],bridgeFoundations=[];
 // Continuous open tubes: no buried end caps and no duplicated rings at turns.
 const utilityMesh={i:5,key:'frame',p:[],t:[],idx:[]};
 const bridgeUtilityEnds=[];
 const sides=low?8:12;
 function sweepUtility(points,r){
  const first=utilityMesh.p.length/3,dirs=points.slice(1).map((p,i)=>p.clone().sub(points[i]).normalize());
  let s=0;
  for(const [i,p] of points.entries()){
   if(i)s+=p.distanceTo(points[i-1]);
   const prev=dirs[Math.max(0,i-1)],next=dirs[Math.min(i,dirs.length-1)];
   const d=prev.clone().add(next).normalize();
   const a=d.clone().cross(Y).normalize(), b=d.clone().cross(a).normalize();
   const scale=1/Math.max(.82,d.dot(next));
   for(let j=0;j<=sides;j++){
    const t=j%(sides)*Math.PI*2/sides,c=p.clone().addScaledVector(a,r*Math.cos(t)*scale).addScaledVector(b,r*Math.sin(t)*scale);
    utilityMesh.p.push(c.x,c.y,c.z);utilityMesh.t.push(j/sides,s*.43);
    if(i&&j){
     const n=first+i*(sides+1)+j,old=n-sides-1;
     utilityMesh.idx.push(old-1,old,n-1,old,n,n-1);
    }
   }
  }
 }
 const railingCuts=[813,835,851,1003,1021,1041];
 for(const [laneIndex,lane] of cross.entries()){
  // The railing and outer deck edge of the deck need the lane elevation, not
  // a generic height lookup outside the walkable band.
  const level=u=>bridgeDeckHeight(laneIndex,u);
  const rails=walkway(5,lane,8.48,level,true,'rails-only');
  bridgeRails.push(rails);
  // Follow the same real grade breaks and the same offsets as the console tees.
  const breaks=[835,851,1003,1021,...lane.map(([u])=>u).filter(u=>u>835&&u<1021)];
  const serviceU=[...new Set(breaks)].sort((a,b)=>a-b);
  const serviceAt=u=>{
   const n=lane.findIndex(([U])=>U>=u),[a,b]=lane[n-1],[c,d]=lane[n];
   return b+(d-b)*(u-a)/(c-a);
  };
  const lines=[[-2.55,.128,.53],[2.65,.084,.44]];
  const hanger=(u,v,y,du,h,dv)=>{
   const grade=(level(u+du*.5)-level(u-du*.5))/(S*du),tilt=-Math.atan(grade);
   inst(5,'frame',cube,wx(v),y,wz(u),dv*S,h,du*S/Math.cos(tilt),tilt);
  };
  const ends=[{u:825,side:-1,seam:835},{u:1031,side:1,seam:1021}];
  for(const [offset,r,drop] of lines){
   const point=u=>new T.Vector3(wx(serviceAt(u)+offset),level(u)-drop,wz(u));
   const run=[...new Set([825,1031,...serviceU,...lane.map(([u])=>u).filter(u=>u>825&&u<1031)])].sort((a,b)=>a-b);
   sweepUtility(run.map(point),r);
   for(let j=1;j<serviceU.length;j++){
    const a=serviceU[j-1],b=serviceU[j];
    bridgeUtility.push({lane:laneIndex,u:[a,b],offset,r,bottom:[level(a)-drop,level(b)-drop]});
   }
   for(const u of [840,890,960,1015]){
    // One retaining sleeve without hidden discs; the saddle extends to the deck.
    sweepUtility([point(u-.32),point(u+.32)],r+.035);
    hanger(u,serviceAt(u)+offset,level(u)-drop*.55-.009,.39,drop*1.10,1.30);
   }
   for(const {u,side,seam} of ends){
    const mouth=u-side*.86,join=u-side*2.35,v=serviceAt(u)+offset,y=level(u)-drop;
    sweepUtility([point(mouth-side*.33),point(mouth+side*.31)],r+.049);
    // Each line enters a flush gland on the bank, and is secured before it turns.
    const ey=level(join)-drop;
    BUV(5,'steel',join,serviceAt(join)+offset,ey+.11,.57,.23,1.43);
    BUV(5,'frame',u,v,y,.99,r*2+.16,1.70);
    bridgeUtilityEnds.push({lane:laneIndex,side,offset,seam,u,v,y,mouth,join,drop,r});
   }
  }
  for(const {u,side} of ends){
   const v=serviceAt(u),y=level(u);
   // One black-steel termination pan per bearing. The suspension rib is
   // integral to the backplate; the access lid faces the ravine technician.
   BUV(5,'frame',u+side*.67,v,y-.425,1.44,.47,7.36);
   BUV(5,'steel',u+side*1.45,v,y-.39,.22,.59,7.70);
   BUV(5,'steel',u+side*1.14,v,y-.68,.54,.092,7.36);
   for(const edge of [-3.35,3.35]){
    const boltU=u+side*1.11;
    hanger(boltU,v+edge,level(boltU)-.213,1.29,.40,.48);
    BUV(5,'steel',u+side*1.57,v+edge,y-.395,.24,.14,.30);
   }
  }
  for(const rail of rails)for(let k=1;k<rail.length;k++){
   const [u,v]=rail[k-1],[U,V]=rail[k],n=Math.ceil(Math.hypot(U-u,V-v)/10);
   bridgeGrate.oldRailSections+=n;
   if(Math.abs(U-u)<1e-6){line(5,'frame',u,v,U,V,level(u)-.11,level(U)-.11,.102);bridgeGrate.railSections++;continue;}
   // One rail extrusion per straight run. Split only where its slope
   // changes, using the start/end points and the actual deck heights.
   const breaks=[u,...railingCuts.filter(x=>x>Math.min(u,U)&&x<Math.max(u,U)),U].sort((a,b)=>(a-b)*Math.sign(U-u));
   for(let j=1;j<breaks.length;j++){
    const a=breaks[j-1],A=breaks[j],b=v+(V-v)*(a-u)/(U-u),B=v+(V-v)*(A-u)/(U-u);
    const bank=(a+A)*.5<westSeam||(a+A)*.5>eastSeam;
    if(bank)continue; // The solid landing already covers the lower flange.
    line(5,'frame',a,b,A,B,level(a)-.11,level(A)-.11,.102);
    bridgeGrate.railSections++;
   }
  }
  for(let n=1;n<lane.length;n++){const [a,b]=lane[n-1],[c,d]=lane[n],len=Math.hypot(c-a,d-b),nrm=[-(d-b)/len,(c-a)/len];for(let q=3;q<len;q+=12){
   const u=a+(c-a)*q/len,v=b+(d-b)*q/len,y=level(u);
   // Under-deck cross-members stop at the two banks. A horizontal flange
   // across a ramp needs the LOWEST deck height across its whole footprint.
   if(u<westSeam||u>eastSeam){bridgeGrate.hiddenJoists=(bridgeGrate.hiddenJoists??0)+1;continue;}
   const width=8.15,half=width*Math.abs(nrm[0])+.24/S;
   const soffit=Math.min(level(u-half),y,level(u+half));
   bar(5,'frame',[u+nrm[0]*width,v+nrm[1]*width],[u-nrm[0]*width,v-nrm[1]*width],soffit-.283,.49,.42);
   bridgeGrate.seatedJoists=(bridgeGrate.seatedJoists??0)+1;
   // End struts on the continuous bridge frame; the long stubs used to
   // stop in empty air. Short knees keep intermediate frame bays legible.
   if((q<5||q>len-11)&&u>846&&u<1010){
    for(const s of [-1,1])line(5,'frame',u+nrm[0]*7*s,v+nrm[1]*7*s,u+nrm[0]*3*s,v+nrm[1]*3*s,y-.35,y-1.42,.15);
    line(5,'frame',u-nrm[0]*3,v-nrm[1]*3,u+nrm[0]*3,v+nrm[1]*3,y-1.42,y-1.42,.12);
   }
  }}
  // Two real bearing lines per span, seated on the existing cold pit floor.
  // Both lie outside the molten river's 895–970 survey envelope.
  for(const [side,u] of [[-1,838],[1,1018]]){
   const v=serviceAt(u),y=level(u),base=-20.4,neck=base+.60;
   const seats=[];
   for(const sign of [-1,1]){
    const capV=v+sign*7.2,footU=u+side*2.7,footV=v+sign*8.15;
    BUV(5,'dark',footU,footV,base+.145,4.0,.29,5.1);
    BUV(5,'steel',footU,footV,base+.340,3.54,.12,4.65);
    BUV(5,'frame',footU,footV,base+.510,1.9,.25,2.1);
    BUV(5,'steel',u,capV,y-.33,2.86,.24,2.20);
    line(5,'frame',u,capV,footU,footV,y-.39,neck,.234);
    for(const dv of [-1.57,1.57]){
     BUV(5,'steel',footU-1.08,footV+dv,base+.426,.36,.15,.41);
     BUV(5,'steel',footU+1.08,footV+dv,base+.426,.36,.15,.41);
    }
    seats.push({footU,footV,capV,base,neck});
   }
   line(5,'frame',u,seats[0].capV,u,seats[1].capV,y-.54,y-.54,.152);
   line(5,'trim',u,v-6.3,seats[1].footU,v+6.6,y-.58,neck+.49,.122);
   line(5,'trim',u,v+6.3,seats[0].footU,v-6.6,y-.58,neck+.49,.122);
   bridgeFoundations.push({lane:laneIndex,u,v,deck:y,base,seats});
  }
 }
 // The cutaway shows lit end bearings and paired hanging markers.
 // Both are below deck or outside the surveyed walkways, never across them.
 for(const [u,v,y] of [[843,306,4.0],[1012,304,4.0],[845,481,-7.2],[1011,554,-7.1]]){
  BUV(5,'steel',u,v,y,3.8,.26,1.3);
  BUV(5,'signal',u,v,y-.147,2.85,.052,.57);
 }
 for(const [v,y] of [[303,4.7],[451,-1.45]]){
  line(5,'frame',997,v,997,v+10,y,y,.08);
  for(const [shift,width] of [[0,3.45],[4.9,3.45]]){
   const b=v+shift;
   // Narrow worn rose panels, not another light source or a floor arrow.
   BUV(5,'roseMetal',997,b+width*.5,y-1.42,.09,2.72,width);
   BUV(5,'rose',996.76,b+width*.5,y-1.83,.07,.07,width*.68);
  }
 }
 const bridgeAtmosphere=fitBridgeAtmosphere(T,{room:rooms[5],wx,wz,low});
 triangles+=bridgeAtmosphere.triangles;drawBatches+=bridgeAtmosphere.draw;
 // Three real take-offs from the existing service lines. The crossovers
 // run beneath the grating; both feedthroughs rise inside each console plinth.
 const bridgeServiceLinks=[];
 for(const station of consoleStations[5].nodes){
  const x=station.x+Math.sign(station.x)*.30,z=station.z+.78,y=creusetHeight(x,z);
  const [u,v]=pixel(x,z),lane=bridgeAt(u,v);
  for(const [offset,along,drop,diameter] of [[-2.55,-.12,.53,.105],[2.65,.12,.44,.078]]){
   const U=u+along/S;
   const source=bridgeUtility.find(a=>a.lane===lane&&a.offset===offset&&a.u[0]<=U&&U<=a.u[1]);
   if(!source)continue;
   const path=cross[lane],end=path.findIndex(([a])=>a>=U);
   const [u0,v0]=path[end-1],[u1,v1]=path[end];
   const trunk=v0+(v1-v0)*(U-u0)/(u1-u0)+offset;
   const port=v+Math.sign(trunk-v)*.14/S,depth=bridgeDeckHeight(lane,U)-drop;
   // Forged tee, two-piece protected crossover, collar and flush retaining plate.
   line(5,'steel',U-.45,trunk,U+.45,trunk,depth,depth,source.r+.06);
   line(5,'frame',U,trunk,U,port,depth,depth,diameter);
   CUV(5,'frame',U,port,depth,.36,.15,false);
   line(5,'frame',U,port,U,port,depth,y+.042,diameter);
   CUV(5,'steel',U,port,y-.095,.32,.13,false);
   BUV(5,'steel',U,port,y-.023,.45,.046,.68);
   bridgeServiceLinks.push({lane,offset,u:U,trunk,port,deck:y,depth,top:y+.042});
  }
 }
 rooms[5].userData.bridgeServiceLinks=bridgeServiceLinks;
 rooms[5].userData.bridgeUtility=bridgeUtility;
 rooms[5].userData.bridgeUtilityEnds=bridgeUtilityEnds;
 surfaceBatches.set('5:bridge-utility',utilityMesh);
 rooms[5].userData.bridgeFoundations=bridgeFoundations;
 const edgeAt=(rail,u)=>{
  for(let n=1;n<rail.length;n++){
   const [a,b]=rail[n-1],[c,d]=rail[n];
   if(u>=a-1e-6&&u<=c+1e-6)return b+(d-b)*(u-a)/(c-a);
  }
  return u<rail[0][0]?rail[0][1]:rail.at(-1)[1];
 };
 const laneWidths=(pair,u)=>pair.map(r=>edgeAt(r,u)).sort((a,b)=>a-b);
 function appendSection(data,vlist,u,vheight){
  const k=data.p.length/3,z=wz(u);
  for(const v of vlist){const x=wx(v);data.p.push(x,vheight(v),z);data.t.push(x*(data.key==='bridgegrate'?3: .21),z*(data.key==='bridgegrate'?2.4:.21));}
  return k;
 }
 function joinSections(data,a,b,n){
  for(let j=0;j<n-1;j++){
   const f=a+j,g=b+j;data.idx.push(f,f+1,g+1,f,g+1,g);
  }
 }
 // Cut the landing strips along the same profile changes as creusetHeight:
 // full lane grade to d=12, feather to a flat bank at d=42. The previous
 // uniform x-subdivisions triangulated across these corners and lifted the
 // visible floor as much as 45 cm above its physical height.
 const data={i:5,key:'walk',p:[],t:[],idx:[]};
 surfaceBatches.set('5:walk',data);
 const shoreOutline=SHELL[5];
 const bankExtent=u=>{
  const vs=[];
  shoreOutline.forEach(([a,b],j)=>{const [c,d]=shoreOutline[(j+1)%shoreOutline.length];
   if((a<=u&&c>u)||(c<=u&&a>u))vs.push(b+(d-b)*(u-a)/(c-a));
  });return vs.sort((a,b)=>a-b);
 };
 function profileEdge(lane,u,center,dir,radius){
  // The paths are ordered and their bank caps cannot overlap at d=42.
  // Solve the intersection of this bank row with the true path envelope.
  let lo=0,hi=radius+33;
  for(let n=0;n<16;n++){
   const x=(lo+hi)*.5;
   if(pathDist(cross[lane],u,center+x*dir)>radius)hi=x;
   else lo=x;
  }
  return center+dir*(lo+hi)*.5;
 }
 for(const [U,V] of [[813,westSeam],[eastSeam,1041]]){
  const features=[...bridgeRails.flat(1).flatMap(rail=>rail.map(([u])=>u)),
     ...shoreOutline.map(([u])=>u),...cross.flatMap(path=>path.map(([u])=>u))]
     .filter(u=>u>U+.001&&u<V-.001);
  // Only the curved west approach needs tight rows. The far bank is
  // straight, so coarser rows still reproduce its ruled triangles.
  const west=U===813,step=west?1.35:4;
  const rows=[...new Set([U,V,...features,...Array.from({length:Math.floor((V-U)/step)},(_,i)=>U+step*(i+1))])]
    .filter(u=>u>=U&&u<=V).sort((a,b)=>a-b);
  let prev=null;
  for(const u of rows){
   const inner=u===U?u+1e-5:u===V?u-1e-5:u,side=bankExtent(inner);
   if(side.length<2){prev=null;continue;}
   const vs=[side[0]];
   for(const [lane,pair] of bridgeRails.entries()){
    const [l,r]=laneWidths(pair,u),center=(l+r)*.5;
    // Include both actual grating edges so the bank and span share an
    // identical seam vertex height even when the upper bank turns.
    for(const d of [42,32,22,12])vs.push(profileEdge(lane,inner,center,-1,d));
    vs.push(l,r);
    for(const d of [12,22,32,42])vs.push(profileEdge(lane,inner,center,1,d));
   }
   vs.push(side.at(-1));
   // Clamp (only if an outer profile meets a solid rock edge). Sorted
   // homologous rows keep legitimate winding and do not cross each other.
   for(let j=1;j<vs.length;j++)vs[j]=Math.max(vs[j-1],Math.min(side.at(-1),vs[j]));
   const off=appendSection(data,vs,u,v=>creusetHeight(wx(v),wz(inner)));
   if(prev!==null)joinSections(data,prev,off,vs.length);
   prev=off;landingVertices+=vs.length;
  }
 }
 bridgeGrate.bankTriangles=data.idx.length/3;
 const lattice={i:5,key:'bridgegrate',p:[],t:[],idx:[]};
 surfaceBatches.set('5:bridgegrate',lattice);
 for(const [lane,pair] of bridgeRails.entries()){
  const breaks=[westSeam,eastSeam,851,1003,...pair.flatMap(r=>r.map(([u])=>u))].filter(u=>u>=westSeam&&u<=eastSeam);
  const rows=[...new Set(breaks)].sort((a,b)=>a-b);
  let prev=null,priorU=null;
  for(const u of rows){
   const [l,r]=laneWidths(pair,u);
   const off=appendSection(lattice,[l,r],u,()=>bridgeDeckHeight(lane,u));
   if(prev!==null){
    joinSections(lattice,prev,off,2);
    // Flat flange on the exposed steel edge, with the same segmented slope.
    const [pl,pr]=laneWidths(pair,priorU);
    for(const [a,b] of [[pl+.31,l+.31],[pr-.31,r-.31]])
     line(5,'frame',priorU,a,u,b,bridgeDeckHeight(lane,priorU)+.010,bridgeDeckHeight(lane,u)+.010,.061);
   }
   prev=off;priorU=u;
  }
  bridgeGrate.spans++;
  // Recessed anchor heads at the ends, outside the foot lane.
  for(const u of [westSeam+2.7,eastSeam-2.7]){
   const [l,r]=laneWidths(pair,u),y=bridgeDeckHeight(lane,u);
   for(const v of [l+.85,r-.85]){BUV(5,'steel',u,v,y+.018,.46,.033,.42);bridgeGrate.bolts++}
  }
  // Six expansion joints: thicker end plates, a recessed centre joint,
  // broad tread strips and short side returns that seat into the stringers.
  // All surfaces sit within 3 cm of the deck; never add a collision lip.
  for(const u of [westSeam,eastSeam]){
   const [l,r]=laneWidths(pair,u);
   const fn=(x,z)=>bridgeDeckHeight(lane,pixel(x,z)[0])+.013;
   meshDeck(5,[[u-.44,l+.62],[u+.44,l+.62],[u+.44,r-.62],[u-.44,r-.62]],fn,'walk');
   const grade=(bridgeDeckHeight(lane,u+.88)-bridgeDeckHeight(lane,u-.88))/(S*1.76);
   const tilt=-Math.atan(grade);
   // Wear strips are fittings on the existing cover, not an overlapping floor batch.
   for(const d of [-1,1]){
    const a=u+d*.25;
    inst(5,'steel',cube,wx((l+r)*.5),bridgeDeckHeight(lane,a)+.021,wz(a),(r-l-2.10)*S,.011,.25*S/Math.cos(tilt),tilt);
   }
   for(const v of [l+.72,r-.72]){
    line(5,'frame',u-.87,v,u+.87,v,bridgeDeckHeight(lane,u-.87)-.091,bridgeDeckHeight(lane,u+.87)-.091,.083);
    BUV(5,'steel',u-.49,v,bridgeDeckHeight(lane,u-.49)+.012,.29,.034,.22);
    BUV(5,'steel',u+.49,v,bridgeDeckHeight(lane,u+.49)+.012,.29,.034,.22);
   }
   bridgeGrate.joints=(bridgeGrate.joints??0)+1;
  }
 }
 meshDeck(5,SHELL[5],()=>-20.4,'dark');
 const ravineRock=fitRavineRock(T,{low,room:rooms[5],material:m.cutrock,wx,wz});
 triangles+=ravineRock.triangles;drawBatches+=ravineRock.draw;
 // Arena: the circular rail delineates the depression. The visibly higher annulus carries conduits.
 const arenaUV=[1236,378],ellipse=(a,ru,rv)=>[arenaUV[0]+ru*Math.cos(a),arenaUV[1]+rv*Math.sin(a)];
 for(let k=0;k<76;k++){
  const a=2*P*k/76,b=2*P*(k+1)/76,p=ellipse(a,186,202),q=ellipse(b,186,202);
  const near=(p[0]+q[0])*.5,lo=Math.min(p[1],q[1]),hi=Math.max(p[1],q[1]);
  // The gates are outside the ring; projecting only the door notch onto the
  // ring left its curb across the approach instead of breaking at the plan gaps.
  if((near<1092&&lo<439&&hi>405)||(near>1397&&lo<419&&hi>385)){
   finishInspection.arenaRingSectionsCut++;continue;
  }
  if(notch(...p)||notch(...q))continue;
  const pp=ellipse(a,175,190),qq=ellipse(b,175,190);
  meshDeck(6,[p,q,qq,pp],()=>.24,'walk');bar(6,'frame',p,q,.29,.58,.77);
  if(k%2===0)bar(6,'roseMetal',p,q,.86,.14,.31);
  if(k%4===0&&!notch(...pp)){const inner=ellipse(a,164,177);BUV(6,'frame',pp[0],pp[1],1.22,2.35,2.43,2.35);line(6,'steel',...pp,...inner,2.4,.14,.118)}
 }
 // The plan shows small framed lamps at the heights, not a painted line on
 // the walking surface. Bind the lights to the existing culade material batch.
 for(const [lane,u,v,h] of [[0,963,279,6],[1,958,422,0],[2,959,530,-6]]){
  for(const s of [-1,1]){
   const V=v+s*5.15,deck=h;
   BUV(5,'frame',u,V,deck+.11,3.2,.26,1.38);
   BUV(5,'steel',u-.22,V,deck+.232,2.4,.064,1.12);
   BUV(5,'lowwhite',u-.40,V,deck+.282,1.39,.031,.43);
   finishInspection.bridgeEdgeHardware++;
  }
 }
 // The four outer feeds are fused into one continuous static mesh below.
 // Peer-built Blender column, on the back arc of the arena, never the boss actor itself.
 const reactor=mountReactor(T,rooms[6],{x:wx(175),y:0,z:wz(1289),scale:1,yaw:-P/2});
 triangles+=registerPillar(T,reactor,grain);drawBatches++;
 solids.push({x:wx(175),y:0,z:wz(1289),hx:6.5,hz:6.5,height:24});
 drawBatches+=5;triangles+=7540;
 for(const [u,v] of [[1192,403],[1202,411],[1259,409],[1278,402],[1112,324],[1116,338],[1340,324],[1346,338],[1174,452],[1312,451]])container(6,wx(v),wz(u),1.35,false);
 // Guard the lateral edges, not the path into the cabin: a 4.65 m
 // passage is clear on both landings at the same authored exit center.
 for(const u of [1472,1504]){
  if(u===1504)for(const [a,b] of [[372,388.1],[416.1,440]])railing(7,[[u,a],[u,b]],wh);
  for(const v of [309,354,450])BUV(7,'frame',u,v,wh(u,v)+3.6,3.45,7.2,3.45);
 }
 // Welded lift returns with hooded warm-white lamps at both jambs,
 // outside the old width (not an extra door or activation point).
 for(const [s,v] of [[-1,385.0],[1,419.0]]){
  const u=1469.15,h=wh(u,v);
  BUV(7,'frame',u,v,h+1.57,2.55,3.25,2.2);
  BUV(7,'steel',u-.51,v,h+2.10,1.61,1.76,1.65);
  BUV(7,'dark',u-1.42,v,h+2.53,.39,.69,1.70);
  BUV(7,'white',u-1.64,v,h+2.53,.083,.50,1.09);
  finishInspection.exitEdgeHardware++;
 }
 BUV(7,'frame',1510,405,8.42,2.1,.42,36);BUV(7,'white',1509,405,8.53,.61,.13,18);
 // The exposed cutaway contains a coarse dark-rock envelope around a separate cast retaining wall.
 // No extra playable space: each foundation strip is on the outside of its traced shell.
 const stonePos=[],stoneCol=[],stoneUV=[],stoneIds=[];
 const noise=n=>{const f=Math.sin(n*127.1+311.7)*43758.5453;return f-Math.floor(f)};
 function stonePoint(x,y,z,c){const id=stonePos.length/3;stonePos.push(x,y,z);stoneUV.push(x*.33,z*.33+y*.16);stoneCol.push(c*.92,c*.94,c*.98);return id}
 for(let i=0;i<8;i++){
  const p=SHELL[i],cu=p.reduce((a,b)=>a+b[0],0)/p.length,cv=p.reduce((a,b)=>a+b[1],0)/p.length;
  for(let n=0;n<p.length;n++){
   const [u,v]=p[n],[U,V]=p[(n+1)%p.length],d=Math.hypot(U-u,V-v),N=Math.ceil(d/6.4),mu=(u+U)/2,mv=(v+V)/2;
   let nx=(V-v)/d,ny=(u-U)/d;if(nx*(mu-cu)+ny*(mv-cv)<0){nx=-nx;ny=-ny}
   if(SHELL.some((q,k)=>k!==i&&inside(q,mu+nx*8,mv+ny*8)))continue;
   let last=null;
   for(let j=0;j<=N;j++){
    const t=j/N,a=u+(U-u)*t,b=v+(V-v)*t,id=i*4267+n*143+j*3,base=wh(a,b),ridge=6+noise(id)*7,out=ridge+4+noise(id+7)*9;
    const verts=[
     stonePoint(wx(b),base+1.9+noise(id+1),wz(a),.40),
     stonePoint(wx(b+ny*ridge),base+1.0+noise(id+2)*2.1,wz(a+nx*ridge),.24+noise(id+5)*.24),
     stonePoint(wx(b+ny*out),base-3.1-noise(id+3)*1.8,wz(a+nx*out),.17+noise(id+9)*.26)
    ];if(last)stoneIds.push(last[0],last[1],verts[0],verts[0],last[1],verts[1],last[1],last[2],verts[1],verts[1],last[2],verts[2]);last=verts
   }
  }
 }
 {const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(stonePos,3));g.setAttribute('color',new T.Float32BufferAttribute(stoneCol,3));g.setAttribute('uv',new T.Float32BufferAttribute(stoneUV,2));g.setIndex(stoneIds);g.computeVertexNormals();
 const src=new T.MeshStandardMaterial({color:0x777171,roughness:.98,metalness:.015,map:rock,side:T.DoubleSide,vertexColors:true,flatShading:true});const obj=new T.Mesh(g,src);root.add(obj);triangles+=stoneIds.length/3;drawBatches++}
 // Lowered basements and return conduits visible around the building, registered from their original outlines.
 const backUpper=[[1047,124],[1064,112],[1064,54],[1104,10],[1175,10],[1189,26],[1205,34],[1210,125],[1164,151],[1101,196],[1054,238]],
       backRight=[[1330,13],[1404,13],[1436,38],[1447,207],[1437,268],[1398,207],[1360,171],[1325,135]],
       backSouth=[[1090,522],[1135,558],[1189,579],[1321,579],[1385,551],[1425,507],[1406,595],[1376,633],[1135,633],[1096,605]],
       boothBase=[[1470,285],[1508,285],[1515,301],[1515,454],[1468,454]];
 for(const p of [backUpper,backRight,backSouth,boothBase]){
  meshDeck(6,p,()=>-.18,'panel');for(let j=0;j<p.length;j++){
   const a=p[j],b=p[(j+1)%p.length];
   const band=(A,B)=>{bar(6,'coal',A,B,1.14,3.8,1.51);bar(6,'frame',A,B,3.03,.22,1.61);};
   if(p===boothBase&&j===p.length-1){
    const edge=v=>[a[0]+(b[0]-a[0])*(v-a[1])/(b[1]-a[1]),v];
    band(a,edge(418));band(edge(386),b);finishInspection.exitWallFaces++;
   }else band(a,b);
  }
 }
 const serviceRows=[
 [1,[[76,327],[76,461],[95,483],[120,498],[220,498]]],
 [2,[[246,229],[247,444],[249,568],[278,597],[311,597]]],
 [2,[[285,142],[306,121],[457,121],[481,148],[488,185]]],
 [2,[[499,203],[500,573],[473,595],[446,596]]],
 [3,[[530,192],[532,309],[532,472],[539,602],[562,617],[781,617]]],
 [3,[[793,206],[796,339],[795,465],[795,584],[778,597]]],
 [4,[[628,155],[628,100],[651,78],[782,78],[798,97],[798,159]]],
 [5,[[823,159],[853,145],[968,145],[990,151],[993,230],[1034,230]]],
 [5,[[826,652],[848,673],[993,671],[1020,647],[1034,570]]]
 ];
 for(const [i,p] of serviceRows){
  // The workshop service trunk passes directly behind the gate. Rise over its
  // clear opening and omit the old decorative support in the doorway.
  const gateRun=i===2&&p[0][0]===246;
  const raised=i===2&&p[0][0]===499?[397,6.98]:i===3&&p[0][0]===530?[397,5.87]:i===3&&p[0][0]===793?[422,5.95]:null;
  if(raised)thresholdInspection.raisedBanks++;
  const section=[[246.84,410],[246.91,418],[247.02,447],[247.16,455]];
  const y=i===3?1.77:i===2?3.24:i===5?1.4:1.04;
  for(const [off,k,r] of [[0,'frame',.56],[2.5,'steel',.28],[-2.2,i===2||i===4?'roseMetal':'trim',.24]]){
   if(!gateRun){
    const q=p.map(([u,v])=>[u+off,v+off*.15]);
    if(raised)raisedServiceRun(i,k,q,y,r,raised[0],raised[1]);else polyLine(i,k,q,y,r);
   }else{
    const knots=[p[0],...section,...p.slice(2)],H=[y,y,5.79,5.79,y,...p.slice(2).map(()=>y)];
    for(let n=1;n<knots.length;n++){
     const [a,b]=knots[n-1],[u,v]=knots[n];
     line(i,k,a+off,b+off*.15,u+off,v+off*.15,H[n-1],H[n],r);
    }
   }
  }
  for(let j=1;j<p.length;j++){
   const [a,b]=p[j-1],[c,d]=p[j],L=Math.hypot(c-a,d-b);for(let n=4;n<L;n+=10){
    const u=a+(c-a)*n/L,v=b+(d-b)*n/L;
    if(gateRun&&v>412&&v<453)continue;
    if(raised&&Math.abs(v-raised[0])<21){
     if(i===3&&n%4===0)thresholdInspection.foundryServicePiecesRemoved++;
     continue;
    }
    const dx=-(d-b)/L,dy=(c-a)/L;
    bar(i,'steel',[u-3.3*dx,v-3.3*dy],[u+3.3*dx,v+3.3*dy],y+.11,.36,.33);
    if(n%4===0){
     const su=u+dx*2.7,sv=v+dy*2.7;
     // This non-colliding leg overlapped the diagonal approach after the
     // Assembly doorway. The overhead strap stays on its supported run.
     BUV(i,'coal',su,sv,y*.5,3.3,y,3.3);
    }
   }
  }
 }
 // Wall service cabinets alternate ribs, removable panels and inset lamps; all are rooted on existing decks.
 for(const [i,p] of [[1,[[82,340],[82,450],[94,471],[144,486],[218,485]]],[2,[[286,183],[317,153],[439,153],[473,181]]],[2,[[255,548],[280,573],[317,584],[426,584],[463,570],[493,563]]],[3,[[537,201],[538,570],[566,604],[776,604],[786,581]]],[4,[[650,83],[773,83]]],[6,[[1114,84],[1117,141]]],[6,[[1382,45],[1405,55],[1418,142]]]]){
  for(let j=1;j<p.length;j++){
   const [a,b]=p[j-1],[c,d]=p[j],L=Math.hypot(c-a,d-b),ax=(c-a)/L,ay=(d-b)/L,nx=-ay,ny=ax;
   for(let n=3;n<L-3;n+=10.4){
    const u=a+n*ax,v=b+n*ay,pt=(t,s)=>[u+ax*t+nx*s,v+ay*t+ny*s];
    if(i===3&&p[0][0]===537&&Math.abs(u-517)<24&&Math.abs(v-397)<13.4){thresholdInspection.approachCabinetsRemoved++;continue;}
    // Replace six of the visual slots on either side, leaving the gate's clearance
    // filter, surrounding appliances and authored cover volumes unchanged.
    if(i===3&&p[0][0]===537&&j===1&&FOUNDRY_SHIELD_SITES.includes(Math.round((n-3)/10.4)))continue;
    bar(i,'dark',pt(-4,-.3),pt(4,-.3),1.03,2.1,1.19,'creuset-barrier');bar(i,'panel',pt(-3.6,.25),pt(3.6,.25),1.85,.51,1.23);
    for(const z of [-2.7,-1.7,-.7,.3,1.3,2.3])bar(i,'steel',pt(z,-2.36),pt(z,1.56),2.13,.08,.08);
    if((n|0)%3===0)bar(i,'signal',pt(-2,-2.42),pt(-.5,-2.42),1.17,.085,.12)
   }
  }
 }
 // Arena ring built as successive concrete/metal ribs, trapezoidal rising wall panels and magenta light bays.
 const pp=(a,ru,rv)=>[1236+ru*Math.cos(a),378+rv*Math.sin(a)];
 const arenaServiceSites=[];
 for(let k=0;k<88;k++){
  const a=2*P*k/88,b=2*P*(k+1)/88,p=pp(a,181,203),q=pp(b,181,203),mid=pp((a+b)/2,181,203);
  if((mid[0]<1082&&Math.abs(mid[1]-422)<20)||(mid[0]>1380&&Math.abs(mid[1]-402)<21))continue;
  const f=pp(a,188,211),g=pp(b,188,211),c=pp(a,165,179),d=pp(b,165,179);
  meshDeck(6,[p,q,g,f],()=>4.21,'panel');bar(6,'coal',f,g,2.1,4.2,1.1);bar(6,'frame',p,q,2.02,4.05,.60);
  bar(6,k%4===0?'rose':'roseMetal',p,q,3.42,k%4===0?.34:.24,.92);
  // Floor access panels are part of the continuous fitted rim, not stray strips.
  if(k%5===0){
   const heading=(a+b)*.5,[u,v]=pp(heading,152,163);
   if(!notch(u,v))arenaServiceSites.push({u,v,a:heading,y:wh(u,v),variant:k%10===0?'Distribution':'Jonction'});
  }
  if(k%2===0){bar(6,'steel',p,f,4.35,.27,.68);bar(6,'frame',c,p,.17,.22,.46)}

 }
 // Recessed segmented magenta strips on the outer crown, like the
 // original cutaway. Black steel remains the structural material.
 for(const k of [3,11,19,30,40,52,61,73,81]){
  const a=2*P*k/88,b=2*P*(k+.67)/88,p=pp(a,181.6,203.6),q=pp(b,181.6,203.6);
  bar(6,'frame',p,q,3.84,.185,.60);
  const c=pp(a+.004,180.7,202.7),d=pp(b-.004,180.7,202.7);
  bar(6,'rose',c,d,3.85,.045,.36);
  finishInspection.crownLights++;
 }
 // Dense modular maintenance equipment surrounding (not substituting for) the three robot arms and the hot gutters.
 for(const [i,rows] of [[2,[[307,452,4],[365,476,2],[383,491,3],[421,390,2],[306,521,2],[442,344,3],[363,260,3],[291,434,2]]]]){
  for(const [u,v,count] of rows)for(let k=0;k<count;k++){
   // The first east-stack proxy overlapped the real cover at u=290, v=435.
   if(i===2&&u===291&&v===434&&k===0)continue;
   const U=u+k*8.15,h=.82+.17*((k+v)%4);BUV(i,'coal',U,v,h/2,7.2,h,7.6);BUV(i,'panel',U,v,h+.04,7.28,.15,7.64);
   for(const a of [-2.65,2.65])BUV(i,'frame',U+a,v,h*.54,.76,h,7.82);
   BUV(i,'trim',U,v-3.89,h*.61,3.1,.19,.38);BUV(i,'signal',U+2.6,v-3.95,h*.8,.50,.10,.39);
  }
 }

 const stocks=fitFoundryStocks(T,rooms[3],{wx,wz,height:creusetHeight,material:roomMat(3,'steel')});
 triangles+=stocks.triangles;drawBatches+=stocks.drawBatches;instances+=stocks.mesh.count;

 // Batches have an immutable local transform. Freeze it once, while letting
 // Three keep calculating world transforms under the room hierarchy. Moving
 // gates, arms, animated effects and player/actors are never frozen here.
 function parkStatic(o){o.updateMatrix();o.matrixAutoUpdate=false;return o;}
 // Reuse only exact vertex duplicates in the hard-surface exports. Keeping
 // the full normal/colour/UV tuple in the key preserves the authored bevels
 // and material seams while reducing the buffers sent to the renderer.
 function indexDetail(o){
  const g=o.geometry;if(g.index)return;
  const keys=['position','normal','color','uv'],atts=keys.map(key=>g.attributes[key]);
  const count=atts[0].count,ids=new Uint16Array(count),dictionary=new Map(),values=keys.map(()=>[]);
  for(let n=0;n<count;n++){
   const tuples=atts.map(a=>a.array.subarray(n*a.itemSize,(n+1)*a.itemSize));
   const signature=tuples.map(a=>a.join(',')).join('|');
   let id=dictionary.get(signature);
   if(id===undefined){id=dictionary.size;dictionary.set(signature,id);tuples.forEach((v,i)=>values[i].push(...v));}
   ids[n]=id;
  }
  keys.forEach((key,i)=>g.setAttribute(key,new T.Float32BufferAttribute(values[i],atts[i].itemSize)));
  g.setIndex(new T.BufferAttribute(ids,1));
  g.computeBoundingSphere();o.userData.consoleVertices=[count,dictionary.size];
 }
 const winchFoot=(x,y,z,heading)=>{
  box(0,'coal',x,y-.058,z,.96,.37,.54,false,heading);
  box(0,'steel',x,y+.160,z,1.18,.19,.64,false,heading);
  solid('creuset-winch',x,y-.05,z,1.09,1.2,.65,heading);
 };
 rooms[6].userData.arenaServiceSites=arenaServiceSites;
 const artContext={securityBulkhead,arenaServiceSites,winchFoot,bridgeDeckHeight,bridgeMouths:mouths,low,root,rooms,roofShots,solids,solid,m,roomMat,wallPlans:CREUSET_WALL_PLANS,SHELL,physicalGates,inside,wx,wz,wh,BUV,CUV,bar,line,meshDeck,fittedBooths:true,stations:consoleStations,height:creusetHeight};
 const archiveLift=fitArchiveLift(T,artContext);
 const cabinRoot=archiveLift.leaves[0].parent;
 parkStatic(cabinRoot);
 for(const child of cabinRoot.children)if(!archiveLift.leaves.includes(child))parkStatic(child);
 triangles+=archiveLift.triangles;drawBatches+=archiveLift.draw;
 const boothSet=fitSecurityBooths(T,artContext);
 triangles+=boothSet.triangles;drawBatches+=boothSet.draw;
 const assemblyCell=fitAssemblyCell(T,artContext);
 triangles+=assemblyCell.triangles;drawBatches+=assemblyCell.draw;
 const stationReadouts=bindCreusetStationReadouts(T,rooms,consoleStations,creusetHeight,handoffPlates);
 triangles+=stationReadouts.triangles;drawBatches+=stationReadouts.draw;
 const bridgePower=attachBridgePower(T,{...artContext,bridgeRails,bridgeDeckHeight});
 triangles+=bridgePower.triangles;drawBatches+=bridgePower.draw;
 const thermalVent=fitThermalVent(T,artContext);
 triangles+=thermalVent.triangles;drawBatches+=thermalVent.draw;
 let setFoundryReadout,updateLavaPit,foundryPour,conveyor;
 for(const fit of [fitCreusetWallDetails,fitSurfacePass,fitFactoryCompletion,fitAuxBays,fitWorkshopEntry,fitWorkshopPipeRack,fitWorkshopPipe,fitSecurityEntry,fitArenaCompletion,fitExitTread,fitArenaVestibule,fitArenaConduits,fitCreusetEnclosure,fitIndustrialProps,fitTerminalProps,fitLavaPit,fitFoundryPour,fitFoundryConduits,fitFoundryVessels,fitFoundryPivots,fitControlCabinets,fitBridgeJoints,fitAssemblyConsoles,fitBridgeConsoles,fitPortiqueService,fitCheckpointModel]){
  const prior=rooms.map(room=>room.children.length);
  const detail=fit(T,artContext);triangles+=detail.triangles;drawBatches+=detail.draw;
  if(detail.setFoundryReadout)setFoundryReadout=detail.setFoundryReadout;
  if(fit===fitIndustrialProps)conveyor=detail;
  if(fit===fitLavaPit)updateLavaPit=detail.tick;
  if(fit===fitFoundryPour){
   foundryPour=detail;
   m.foundryLava.map=detail.flowMap;m.foundryLava.color.setHex(0xffffff);
   m.foundryLava.needsUpdate=true;
  }
  if(fit===fitArenaConduits||fit===fitCreusetEnclosure||fit===fitCreusetWallDetails||fit===fitFoundryPivots||fit===fitFoundryVessels||fit===fitWorkshopPipe||fit===fitWorkshopPipeRack||fit===fitWorkshopEntry||fit===fitAuxBays||fit===fitSecurityEntry||fit===fitExitTread||fit===fitArenaVestibule||fit===fitIndustrialProps||fit===fitTerminalProps||fit===fitLavaPit||fit===fitFoundryPour||fit===fitFoundryConduits||fit===fitControlCabinets||fit===fitBridgeJoints||fit===fitAssemblyConsoles||fit===fitBridgeConsoles||fit===fitPortiqueService||fit===fitCheckpointModel)
   rooms.forEach((room,i)=>room.children.slice(prior[i]).forEach(o=>{
    if(fit===fitAssemblyConsoles||fit===fitBridgeConsoles||fit===fitPortiqueService||fit===fitCheckpointModel)indexDetail(o);
    parkStatic(o);
   }));
 }
 // The side bearings and junction straps have the same finish. Bake them
 // together without changing vertices, normals, or the navigable bridge deck.
 const oldBearings=rooms[5].children.find(o=>o.name==='Passerelles • appuis à axes');
 const bridgeJoints=rooms[5].children.find(o=>o.name==='Passerelles · six jonctions de rive');
 if(oldBearings&&bridgeJoints){
  const first=oldBearings.geometry,second=bridgeJoints.geometry,na=first.attributes.position.count,nb=second.attributes.position.count;
  const merged=new T.BufferGeometry();
  for(const key of ['position','normal','color','uv']){
   const a=first.attributes[key],b=second.attributes[key],v=new Float32Array(a.array.length+b.array.length);
   v.set(a.array);v.set(b.array,a.array.length);merged.setAttribute(key,new T.BufferAttribute(v,a.itemSize));
  }
  const ai=first.index.array,bi=second.index.array,ix=na+nb<65536?new Uint16Array(ai.length+bi.length):new Uint32Array(ai.length+bi.length);
  ix.set(ai);for(let n=0;n<bi.length;n++)ix[ai.length+n]=bi[n]+na;
  merged.setIndex(new T.BufferAttribute(ix,1));merged.computeBoundingSphere();
  oldBearings.geometry=merged;oldBearings.userData.bridgeJoints={start:ai.length,count:bi.length};rooms[5].remove(bridgeJoints);
  first.dispose();second.dispose();bridgeJoints.material.dispose();drawBatches--;
 }
 for(const {i,key,p,t,idx} of surfaceBatches.values()){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(t,2));if(key==='floor'){const grid=[];for(let n=0;n<p.length;n+=3){const [u,v]=pixel(p[n],p[n+2]);grid.push(u/1536,v/768)}g.setAttribute('uv1',new T.Float32BufferAttribute(grid,2));}g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,roomMat(i,key,key==='frame'&&i===5));if(p===utilityMesh.p)o.name='Passerelles · deux conduites par travée';rooms[i].add(parkStatic(o));triangles+=idx.length/3;drawBatches++
 }
 for(const {i,key,g,items} of batches.values()){
  const a=new T.InstancedMesh(g,roomMat(i,key,g===cyl&&key!=='floor'&&key!=='walk'),items.length);a.name='Creuset / '+key;
  items.forEach((v,j)=>a.setMatrixAt(j,v));a.instanceMatrix.needsUpdate=true;a.computeBoundingSphere();rooms[i].add(parkStatic(a));if(key==='roof')roofShots.push(a);
  instances+=items.length;drawBatches++;triangles+=(g.index?.count??g.attributes.position.count)/3*items.length;
 }
 const foundryJunction=fitFoundryJunction(T,rooms[2],roomMat(2,'steel'));
 triangles+=foundryJunction.triangles;drawBatches+=foundryJunction.drawBatches;
 const foundryShields=fitFoundryShields(T,rooms[3],roomMat(3,'steel'));
 triangles+=foundryShields.triangles;drawBatches+=foundryShields.drawBatches;
 const metalKits=finishCreusetKits(T,rooms);
 const satinKit=makeSatinSteel(T,low);
 const satin=applySatinSteel(rooms,satinKit);
 foundryCovers.mesh.material.envMapIntensity=.50;
 foundryShields.mesh.material.envMapIntensity=.49;
 foundryJunction.mesh.material.envMapIntensity=.52;
 const plinthSteel=assemblyPlinths.mesh.material;
 plinthSteel.map=satinKit.finishes[0];plinthSteel.color.setHex(0x292d32);plinthSteel.envMapIntensity=.56;
 assemblyCases.mesh.material.envMap=satinKit.env;assemblyCases.mesh.material.envMapIntensity=.60;
 // Night shift rails in the Descent read as blackened tube rather than
 // polished chrome. Only its already local materials change.
 for(const key of ['trim','steel']){
  const tubeFinish=roomMat(0,key,true);
  tubeFinish.roughness=.72;tubeFinish.metalness=.73;tubeFinish.envMapIntensity=.71;
 }
 m.bridgegrate.envMap=satinKit.env;m.bridgegrate.envMapIntensity=.36;
 if(descentGate){descentGate.mesh.material.envMap=satinKit.env;descentGate.mesh.material.envMapIntensity=.52;}
 for(const leaf of Object.values(transferGates)){leaf.mesh.material.envMap=satinKit.env;leaf.mesh.material.envMapIntensity=.47;}
 m.glass.envMap=satinKit.env;m.glass.envMapIntensity=.32;
 const allGates=(1<<gates.length)-1;
 let done=-1,last=0,over=false,foundryActive=true,desiredOpen=0,moving=0,openMask=0;
 let armBrakingAt=null,renderedArmPhase=null;
 const motion={gates:0,arms:0,melt:0};
 const visibility=()=>rooms.forEach((r,i)=>r.visible=over||i<=done+1);
 function setGates(count,seal=-1){
  const next=clamp(count|0,0,gates.length+1),open=((1<<next)-1)&allGates&~(seal>=0&&seal<gates.length?1<<seal:0);
  moving|=desiredOpen^open;desiredOpen=open;
  if(done!==next){done=next;visibility();}
 }
 function setOverview(active=true){
  active=Boolean(active);if(over===active)return;
  over=active;visibility();gates.forEach(g=>g.visible=!over);roofShots.forEach(r=>r.visible=!over);
 }
 function update(t,stage,{foundryActive:active=foundryActive,bossLive=false,triActive=true,assemblyEnabled=true,conveyorEnabled=true,thermalVentOpen=false,bridgePowerSteps=0}={}){
  const dt=clamp(t-last,.016,.063);last=t;
  motion.gates=motion.arms=motion.melt=0;
  let todo=moving;
  while(todo){
   const b=todo&-todo,i=31-Math.clz32(b);todo^=b;
   const g=gates[i],base=gateBoxes[i].y,y=base+(desiredOpen&b?5:0);
   const more=y-g.position.y;
   g.position.y=Math.abs(more)<.00025?y:g.position.y+more*Math.min(1,dt*9);
   if(g.position.y===y)moving&=~b;
   if(g.position.y-base>2.42)openMask|=b;else openMask&=~b;
   motion.gates++;
  }
  // The actual portique command shuts the decorative manipulators down.
  // Continuous deceleration preserves their pose; settled arms cost no tick.
  const brakingDuration=.65;
  if(assemblyEnabled)armBrakingAt=null;else if(armBrakingAt===null)armBrakingAt=t;
  const p=armBrakingAt===null?0:clamp((t-armBrakingAt)/brakingDuration,0,1);
  const phase=armBrakingAt===null?t:armBrakingAt+brakingDuration*(p-.5*p*p);
  if(rooms[2].visible&&phase!==renderedArmPhase){
   arms.forEach((a,i)=>a.update(phase,.64*i,i!==1));renderedArmPhase=phase;motion.arms=arms.length;
  }
  conveyor?.setConveyorEnabled(conveyorEnabled,t);
  if(rooms[2].visible)conveyor?.tickConveyor(t);
  bridgePower.set(bridgePowerSteps);
  if(rooms[5].visible)updateLavaPit?.(t);
  if(rooms[7].visible)archiveLift.tick(dt);
  if(active!==foundryActive){
   foundryActive=active;setFoundryReadout?.(active);foundryPour?.setActive(active);
   if(foundryPour)m.foundryLava.map=active?foundryPour.flowMap:foundryPour.crustMap;
   m.foundryHot.color.setHex(active?0xff9644:0x3e2721);
  }
  thermalVent.setOpen(thermalVentOpen,!rooms[3].visible&&stage!==3);
  if(rooms[3].visible)thermalVent.tick(dt);
  if(rooms[3].visible&&active){foundryPour?.tick(t);motion.melt=1;}
  lights[3].intensity=active?360+12*Math.sin(t*5.2)+6*Math.sin(t*11.05):18;
  lights[6].intensity=bossLive?770+17*Math.sin(t*2.7):690;
  lights[1].intensity=triActive?168:111;
 }
 setGates(0);
 return {root,rooms,thresholdInspection,finishInspection,bridgeAtmosphere,bridgeGrate,descentRock,descentGate,transferGates,ravineRock,bounds:CREUSET_BOUNDS,start:CREUSET_START,checkpoint:CREUSET_CHECKPOINT,exit:CREUSET_EXIT,stations:CREUSET_STATIONS,stageContains:creusetStageContains,bossSpawn:point(1231,321),bridgeTracks:[sUV(927,530),sUV(927,422),sUV(927,280)],hazardSample:sUV(631,395),solids,collisionSolids:[...solids,...fittedSolids],gateBoxes,setGates,setOverview,overview:setOverview,
 gatePassable:i=>Boolean(gates[i]&&(openMask&(1<<i))),gateOpenMask:()=>openMask,motion,setStationState:state=>stationReadouts.update(state,openMask),
 conveyorAngle:conveyor.conveyorAngle,conveyorUploadVersion:conveyor.conveyorUploadVersion,
 bridgePowerMask:bridgePower.mask,bridgePowerUploads:bridgePower.uploads,bridgePowerLamps:bridgePower.lamps,
 thermalVentOpenness:thermalVent.openness,
 archiveLiftOpenness:archiveLift.openness,setArchiveLiftOpen:archiveLift.setOpen,
 height:creusetHeight,canWalk:creusetCanWalk,hazardAt:(x,z)=>foundryActive&&creusetHazardAt(x,z),update,
 stats:{rooms:rooms.length,instances,triangles,drawBatches,landingVertices,metalKitBytesSaved:metalKits.compactionBytes,metalKits:metalKits.painted,satinMaterials:satin.satin,turnedMaterials:satin.turned,castMaterials:satin.cast,satinBytes:satin.bytes,collisionBoxes:solids.length,pointLights:lights.length}};
}
