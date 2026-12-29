import {prepareN11Residual} from './m11-residual-authored.js?v=1';
import {attachN11FitoutsBlender} from './m11-fitouts-blender.js?v=1';
import {mountM11RescueInterior213} from './m11-interieurs-v213.js?v=213-hf-v2';
import {isM11RescueInteriorPart213} from './m11-interieurs-v213-spec.js?v=213';
import {mountM11RescueAccess212} from './m11-secours-v212.js?v=212';
import {isM11RescueAccessPart212} from './m11-secours-v212-spec.js?v=212';
import {createM11ValleyMist211} from './m11-valley-mist-v211.js?v=211';
import {mountM11Relief210} from './m11-relief-v210.js?v=210';
import {buildM11PlatformRails} from './m11-platform-rails-v209.js?v=209';
import {attachVigie199} from './m11-vigie-v199.js?v=200';
import {attachCivic198} from './m11-civic-v198.js?v=198';
import {createTechnicalFloorKit} from './campaign-technical-floor.js?v=1';
import {rockRib,strataNoise} from './campaign-massif-sculpt.js?v=cretes-1';
import {automaticStage} from './campaign-zone-progression.js';
import {attachM11RoomFitouts,createM11FitoutKit} from './m11-room-fitouts.js?v=199';
import {createLocalAtmosphere,createDistantStormTrace} from './local-atmosphere-fx.js';
import {mountEastDam204,M11_TAILRACE_WAKE_PLAN,m11TailraceGrid} from './m11-east-v204.js?v=210';
import {mountCrest202} from './m11-crest-v202.js?v=202';
import {attachM11CivicStonework} from './m11-civic-stonework.js';
import {attachM11ServiceFacets} from './m11-service-facets.js';
import {mountM11RescueRoofs215,isM11RescueRoofPart215} from './m11-toits-v215.js?v=215';
import {attachDistrictRoof} from './m11-district-roofs.js';
import {createProjectedShadows} from './projected-soft-shadows.js';
import {applyExteriorAtmosphere,gradeExteriorRock} from './campaign-exterior-profiles.js?v=1';
import {M11_RESCUE_BUILDINGS,drawCivilBuilding} from './rigid-civil-buildings.js';
import {buildM11RoadFurniture} from './m11-road-furniture.js';
import {buildM11CrestDrainage} from './m11-crest-damp.js?v=drainage-1';
import {exposedRampCaps} from './m11-walkway-seams.js';
import {buildM11GorgeStructure,buildM11BridgePiers,createM11SpillMist,M11_DAM_BOTTOM} from './m11-gorge-structure.js?v=211';
import {attachM11ReferenceArchitecture,attachM11Tailrace,m11StormSkyV} from './m11-reference-environment.js?v=204';
import {VESPER_CLEARING_SKY,paintCrossingDepth} from './m11-crossing-depth.js?v=209';
import {buildM11DamGantries,DAM_CREST_GANTRIES} from './m11-dam-gantries.js';
import {vesperDistrictSigns,VESPER_EDGE_SIGNS} from './m11-wayfinding.js?v=plaque-20261204';
import {renderMidChapter} from './mid-chapter-spaces.js';
import {createHeroPartnerActor} from './hero-partner-actor.js';
import {attachHelixQuai197,HELIX_QUAI_EDGES,HELIX_QUAI_BALISES} from './m11-quai-helix-v197.js?v=197';
import * as L from './m11-layout.js?v=209';
import {createM11Materials} from './m11-materials.js?v=210-hf-v2';
import {createM11Neon,m11TaskLamp} from './m11-lighting.js?v=neons-fluides-1';
import {buildDamValves, buildM11ObjectiveStation, buildRelayHardware} from './m11-hardware-v209.js?v=209';
import {mountRelayA205} from './m11-relais-v205.js?v=205';
import {mountRelayB206} from './m11-relais-v206.js?v=206';
import {mountM11Hydro209} from './m11-hydro-v209.js?v=209';
import {createM11Construction,districtBuilding,watchTower,reliefTree,railM11} from './m11-construction.js?v=198';
import {buildM11CrestLanding} from './m11-crest-landing.js';
import {mountDamStair203} from './m11-dam-stair-v203.js?v=203';
import {mountM11Extraction208} from './m11-extraction-v208.js?v=209';
import {buildM11Roads,buildM11Aircraft} from './m11-structures.js?v=209';
import {createWorldEffects} from './webgpu-world-fx.js?v=pw-water-2';
import {createCascadeWater,cascadeGeometry} from './water-detail.js';

export function createM11Art(T,scene,{quality='normal',webgpu=false,characterId='ghju',onStormFlash=null}={}){
 const low=quality==='low',root=new T.Group();root.name='Vesper · La Traversée';scene.add(root);
 const roomPlan=L.midChapterSpaces();
 const technical=createTechnicalFloorKit(T,root,{low});
 for(const r of roomPlan.walls.filter(r=>r.kind==='ceiling'&&['helix','barrage'].includes(r.room))){
  const p=roomPlan.furniture.find(o=>o.room===r.room);if(!p)continue;
  technical.add(r.room,{x:r.x,z:r.z,w:r.w-.48,d:r.d-.44},{y:p.y+.031,approach:{axis:'z',side:-1,centre:r.z,width:2.8}});
 }
 renderMidChapter(T,root,{...roomPlan,furniture:[]},{low});
 scene.background=new T.Color(0x423958);
 scene.fog=new T.FogExp2(0x6a587b,.0043);applyExteriorAtmosphere(T,scene,11);
 const sun=new T.DirectionalLight(0xffe6d6,2.18);
 sun.position.set(-94,68,-129);
 const facadeCasters=L.buildCollisions().filter(o=>['building','tower','cover','relay'].includes(o.kind));
 const sunlight=createProjectedShadows(T,root,L.FLOORS.map(f=>({...f,y:f.height})),facadeCasters,
  {direction:sun.position.clone(),size:160,opacity:.21,maxReach:13,feather:.68});
 const sky=new T.HemisphereLight(0xced0ec,0x504b57,1.66);scene.add(sun,sky);
 const gorgeBounce=new T.DirectionalLight(0xb5c9e6,.76);gorgeBounce.position.set(45,28,98);scene.add(gorgeBounce);
 let disposed=false,skyMap=null,skyDome=null,photoSky=false;
 const loader=new T.TextureLoader();
 const skyReady=loader.loadAsync(new URL(VESPER_CLEARING_SKY,import.meta.url).href)
 .then(tex=>{photoSky=true;return tex;},()=>loader.loadAsync(new URL('./assets/m11/vesper-crepuscule.webp',import.meta.url).href))
 .then(texture=>{
  if(disposed){texture.dispose();return;}
  skyMap=texture;texture.colorSpace=T.SRGBColorSpace;
  // Raise the cloud contrast at eye height (shared dome, no post-process).
  // Sampling the authored sky as an actual surface also preserves WebGPU visibility.
  const geometry=new T.SphereGeometry(1600,48,20),uv=geometry.getAttribute('uv');
  for(let i=0;i<uv.count;i++)uv.setXY(i,1-uv.getX(i),m11StormSkyV(uv.getY(i)));
  const material=new T.MeshBasicMaterial({map:texture,color:new T.Color().setScalar(.69),side:T.BackSide,fog:false,depthWrite:false,toneMapped:false});
  skyDome=new T.Mesh(geometry,material);skyDome.name='Vesper / front orageux';applyExteriorAtmosphere(T,scene,11,{sky:skyDome,photo:true});
  skyDome.rotation.y=photoSky?1.12:-.58;skyDome.renderOrder=-1000;skyDome.frustumCulled=false;skyDome.userData.noWorldShadow=true;scene.add(skyDome);
 }).catch(error=>console.warn('M11 / ciel crépusculaire',error));

 const materials=createM11Materials(T,scene,{low}),M=materials.materials;gradeExteriorRock(T,11,M.rock,M.wetRock);
 const kit=createM11Construction(T,root,M,{low});
 // Keep small interior fittings out of the large exterior cell bounds.
 const fitoutKit=createM11FitoutKit(T,root,M,{low});
 const separate=(which)=>({...roomPlan,furniture:roomPlan.furniture.filter(v=>(v.room==='controle')===which),shelters:roomPlan.shelters.filter(v=>(v.room==='controle')===which)});
 const roomFitouts=attachM11RoomFitouts(T,fitoutKit,separate(false),{low});
 const vigie=attachVigie199(T,root,{low,env:scene.environment,M});
 let surveillanceLegacy=null,blenderFitouts=null,residual=null;
 fitoutKit.finish();
 const {box,rod,ring,cylinder,quad,trimSign,stamp,sector}=kit;
 const neon=createM11Neon(T,root,M,{low});
 const effects=createWorldEffects(T,{webgpu,low}),cascade=createCascadeWater(T,{webgpu,low,color:0xe0eadf});
 const falls=[],markers=new Map(),relays=new Map(),ownedGeometry=new Set(),ownedMaterials=new Set();
 const traversal=L.createTraversal();
 let seed=11;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function mesh(geometry,material,at,name,ownsMaterial=false){
  const o=new T.Mesh(geometry,material);o.name=name;o.position.set(...at);
  o.userData.noWorldShadow=true;o.receiveShadow=material.isMeshStandardMaterial;root.add(o);ownedGeometry.add(geometry);
  if(ownsMaterial)ownedMaterials.add(material);
  return o;
 }
 function cliff(k,x,z,y,w,d,index){
  const {sector,quad,stamp}=k;
  sector('Gorge / falaise '+index);
  const n=low?20:34, rings=[], layers=[
   [y-59,.65,0],[y-41,.74,.05],[y-27,.74,.11],[y-15,.66,.16],
   [y-9,.56,.14],[y-2,.49,.10],[y+2,.28,.09]];
  for(const [j,[alt,r,fault]] of layers.entries()){
   const row=[];
   for(let i=0;i<n;i++){
    const a=2*Math.PI*(i+.33)/n,c=Math.cos(a),q=Math.sin(a);
    const rib=rockRib(x+c*w*.5,alt,z+q*d*.5,1151+index,7);
    const teeth=strataNoise(x+c*w*.4,z+q*d*.41,17,114+index)-.5;
    const k=r*(.91+.43*rib+.24*teeth),lift=Math.sin(a*2+index*.93)*2.8+teeth*6+rib*5;
    const vx=x+c*w*k+w*fault*.27,vz=z+q*d*k+d*fault*.29;
    const floor=L.walkSurfaces(vx,vz).reduce((a,p)=>Math.min(a,p.height-.72),Infinity);
    row.push([vx,Math.min(floor,alt+(j?lift:0)),vz]);
   }
   rings.push(row);
   if(j)for(let i=0;i<n;i++){
    const q=(i+1)%n,below=rings[j-1];quad(below[q],below[i],row[i],row[q],j<2||((i+index)%7<2&&j<5)?'wetRock':'rock');
   }
  }
  const cap=rings.at(-1),tip=[x+w*.093,y+5.4,z-d*.06];
  for(let i=0;i<n;i++){
   const p=cap[i],q=cap[(i+1)%n];
   quad(p,tip,q,[(p[0]+q[0])/2,(p[1]+q[1])/2-.08,(p[2]+q[2])/2],'rock');
   if(i%3===0){const [px,py,pz]=rings[3][i],d=1.6+(.5+.5*Math.sin(i*12.69+index*2.7))*2.2;
    stamp('pebble','olive',[px,py+1,pz],[d,1+d*.21,d*.84],[0,i*.53,.22]);}
  }
 }

 const shelves=[[-137,62,0,48,61],[-131,-12,6,59,53],[-102,-66,16,44,52],[158,-63,25,46,58],[151,21,8,48,70],[-130,-126,22,104,75],[9,-155,36,149,91],[122,-145,33,117,99],[-90,109,-4,73,32],[88,97,-5,62,51]];
 for(let i=0;i<shelves.length*Math.ceil((low?20:34)/3);i++)rnd();
 // The decorative city ring was below the reservoir level. Keep the
 // authored street district, but give this vista a continuous dry watershed.
 // Consume the same seeded samples so independent scenery does not change.
 for(let i=0;i<15*(low?14:22);i++)rnd();
 const buildLegacyRelief=k=>{
 const {sector,quad}=k;
 shelves.forEach((p,i)=>cliff(k,...p,i));
 sector('Gorge / coteaux du bassin');
 const count=low?24:36;
 const profile=[[224,-24],[255,-19],[293,-7],[356,8],[470,-25]];
 const ridge=profile.map(([r,y],j)=>Array.from({length:count},(_,i)=>{
  const t=2*Math.PI*i/count;
  const contour=1+.031*Math.sin(t*5+.42)+.026*Math.cos(t*7-.65+j*.25);
  const relief=j<2?.55:1;
  return [12+Math.cos(t)*r*contour,y+relief*(3.5*Math.sin(t*5+j*.7)+7*Math.cos(t*3-.9)+(j===3?19*Math.sin(t*4+.55)+8*Math.cos(t*9+j):j===2?6*Math.sin(t*6-.8):0)),Math.sin(t)*r*contour];
 }));
 for(let j=1;j<ridge.length;j++)for(let i=0;i<count;i++){
  const k=(i+1)%count;
  quad(ridge[j-1][i],ridge[j-1][k],ridge[j][k],ridge[j][i],j<2?'wetRock':'rock');
 }

 };
 const relief210=mountM11Relief210(T,root,M,{low,env:scene.environment,materialsReady:materials.ready,bindRock:materials.bindRock,buildLegacy:buildLegacyRelief});

 const reclaim=new T.Group();reclaim.name='M11 / Quai HELIX de secours';root.add(reclaim);
 const quayLegacy=createM11Construction(T,reclaim,M,{low});
 const quay=attachHelixQuai197(T,root,{low,env:scene.environment,M});
 const oldCivicGroup=new T.Group();oldCivicGroup.name='M11 / Voirie civile de secours';root.add(oldCivicGroup);
 const civicLegacy=createM11Construction(T,oldCivicGroup,M,{low});
 const civic=attachCivic198(T,root,{low,env:scene.environment,M});
 const rampSubdivisions=buildM11Roads(kit,{helixTop:quayLegacy,civicTop:civicLegacy,stairs:'omit',extraction:'omit'});
 const climbFrame=mountDamStair203(T,root,M,{low,env:scene.environment,materialsReady:materials.ready,registerLight:neon.addSource});
 const extraction208=mountM11Extraction208(T,root,M,{low,env:scene.environment,materialsReady:materials.ready});
 const walkwayCaps=exposedRampCaps(L.ROUTE,L.FLOORS).length;
 for(const f of L.FLOORS.filter(f=>f.id!=='barrage')){
  sector(f.id+' / assises');
  const count=low?2:3;
  for(let i=0;i<count;i++){
   const x=f.x-f.w*.34+i*(f.w*.68/(count-1)),z=f.z+f.d*.22;
   box([x,f.height-5.8,z],[2.6,11.2,3.1],'concrete');
   box([x,f.height-1.66,z],[4.35,.92,4.42],'wetRock');
   rod([x-2,f.height-8.4,z],[x,f.height-2.1,z],.22,'edge');
  }
 }
 let recessedWindows=0;
 for(const [i,b] of L.BUILDINGS.entries()){
  const variant=i<2?'helix':i<7?'civic':'ordre';sector('Bâti / '+variant+' '+i);
  recessedWindows+=districtBuilding(T,kit,b,variant,low);
  attachDistrictRoof(kit,b,variant,{low});
 }
 for(const [i,t] of L.TOWERS.entries()){sector('Poste de guet '+Math.floor(i/2));watchTower(kit,...t);}
 sector('Signalétique du district');
 const districtSigns=vesperDistrictSigns(L.BUILDINGS);
 for(const p of districtSigns)trimSign(p.title,p.sub,p.at,p.yaw,p.w,p.h,p.style,{fixings:true});

 const roadFurniture=buildM11RoadFurniture(T,kit,L.COVER,{low});
 const lampAt=[[-94,43,2],[-77,42,2],[-79,19,8],[-65,7,8],[-55,-1,12],[-39,-39,25],[0,-53,25],[25,-53,25],[50,-53,25],[75,-53,25],[100,-53,25]];
 for(const [i,[x,z,y]] of lampAt.entries()){
  sector('Luminaires '+Math.floor(i/3));
  cylinder([x,y+.16,z],.18,.3,'dark');
  rod([x,y+.25,z],[x,y+4.78,z],.092,'edge',.051);
  rod([x,y+4.62,z],[x,y+4.86,z+.64],.055);
  box([x,y+4.83,z+.82],[.37,.15,.60],'edge');
  box([x,y+4.74,z+.82],[.24,.033,.39],'warm');
  neon.addSource(m11TaskLamp(x,z,y,i>=5));
 }
 const plants=[[-111.8,37.3],[-113,68.5],[-92,14.5],[-92.7,25],[-84,23],
  [-56,30],[-51,32],[-70.0,-24.5],[-39.5,-49],[-21,-52],[121,-78],[119,-58]];
 const blockers=L.buildCollisions();
 plants.forEach(([x,z],i)=>{
  const y=traversal.height(x,z);
  if(y<0||blockers.some(b=>Math.abs(b.x-x)<b.hx+.42&&Math.abs(b.z-z)<b.hz+.42))return;
  sector('Plantations '+Math.floor(i/3));reliefTree(kit,x,y,z,i,{low});
 });
 const rescueMaterials={wall:'yardConcrete',metal:'paint',frame:'steel',roof:'steel',glass:'civicglass',dark:'dark',floor:'yardConcrete',plinth:'concrete',linen:'clothShadow',edge:'edge',lamp:'warm'};
 const secours212=mountM11RescueAccess212(T,root,M,{low,env:scene.environment,materialsReady:materials.ready,materialMap:rescueMaterials});
 const secours213=mountM11RescueInterior213(T,root,M,{low,env:scene.environment,materialsReady:materials.ready,materialMap:rescueMaterials});
 const toits215=mountM11RescueRoofs215(T,root,M,{low,env:scene.environment,materialsReady:materials.ready});
 const rescueBuildings=M11_RESCUE_BUILDINGS.map(site=>{
  sector('Bâtiment de secours / '+site.id);
  return drawCivilBuilding(site,{
   box:(b,material,id)=>{if(!isM11RescueAccessPart212(id)&&!isM11RescueInteriorPart213(id)&&!isM11RescueRoofPart215(id))kit.box([b.x,b.y,b.z],[b.w,b.h,b.d],rescueMaterials[material]);},
   sign:(title,sub,at,yaw)=>kit.trimSign(title,sub,at,yaw,2.02,.25,'aegis',{fixings:true})
  });
 });
 const serviceFacets=attachM11ServiceFacets(T,kit,L.BUILDINGS);
 const civicStonework=attachM11CivicStonework(kit,L.BUILDINGS);
 // Thick structural portals around three spillways. The moving water
 // covers one contoured surface, with no second transparent sheet.
 const bottom=M11_DAM_BOTTOM;
 const gorgeStructure=buildM11GorgeStructure(T,kit,{low});
 const eastTower204=mountEastDam204(T,root,M,{low,env:scene.environment,materialsReady:materials.ready,bindRock:materials.bindRock,relief210:true});
 const crest202=mountCrest202(T,root,M,{low,env:scene.environment,materialsReady:materials.ready});
 const windMist=createLocalAtmosphere(T,root,[
  {kind:'mist',label:'Brouillard accroché à la gorge',at:[-39,7.1,20.8],wind:[12.6,4.5],size:8.0,opacity:.50,count:5,range:105},
  {kind:'mist',label:'Brume emportée derrière les déversoirs',at:[38,-1.6,-23],wind:[8,11.8],size:9.0,opacity:.49,count:5,range:135}
 ],{low});
 const stormTrace=createDistantStormTrace(T,root,[[88,74,-105],[91,66,-104],[84,59,-102],[93,50,-101],[91,40,-99],[96,25,-95]],{low,onFlash:onStormFlash});
 const bridgePiers=buildM11BridgePiers(kit,{low,route:L.ROUTE});
 const inlet=[14,46,78];
 const spillMist=createM11SpillMist(T,root,inlet,{low});
 const valleyMist211=createM11ValleyMist211(T,root,{low});
 const impactPoints=[];
 for(const x of inlet){
  sector('Déversoir '+x);
  const lipZ=-37.1,top=16.3,h=top-bottom,run=7.1,wide=11.5;
  box([x,17.0,-38.2],[13.0,1.12,1.12],'steel');
  box([x,17.53,-37.86],[12.95,.15,1.64],'wetRock');
  for(const s of [-1,1]){
   box([x+s*6.45,9.7,-37.77],[1.35,17.5,1.52],'wetRock');
   box([x+s*6.45,17.91,-37.68],[1.65,.72,1.6],'concrete');
   for(const yy of [7,10.5,14,17.8])
    rod([x+s*6.35,yy,-36.91],[x+s*6.35,yy,-36.39],.14,'edge');
  }
  for(const s of [-1,1])box([x+s*5.7,14.25,-37.71],[.2,4.7,.22],'edge');
  const frame=cascadeGeometry(T,{width:wide,height:h,run,low});
  const fall=mesh(frame,cascade.material,[x,(top+bottom)/2,lipZ],'Barrage / nappe du déversoir '+x);
  falls.push(fall);
  impactPoints.push({x,z:lipZ+run,radius:9.8});
 }
 // Multiple pieces of one water level. Each cascade reaches a localised
 // impact patch in its own piece; vertices meet at common edges.
 const boundaries=[-174,30,62,214],waterGrid=m11TailraceGrid(low);
 for(const [i,foam] of impactPoints.entries()){
  const min=boundaries[i],max=boundaries[i+1],centre=(min+max)*.5;
  const plane=new T.PlaneGeometry(max-min,2,waterGrid.across,waterGrid.along).rotateX(-Math.PI/2);
  const position=plane.attributes.position;
  for(let j=0;j<position.count;j++){
   const x=position.getX(j)+centre,r=(x-20)/208;
   position.setZ(j,position.getZ(j)*238*Math.sqrt(Math.max(0,1-r*r)));
  }
  plane.computeBoundingSphere();
  const material=effects.water({color:0x1e4a50,shallowColor:0x5e897e,skyColor:0x9ca7ba,profile:'reservoir',
   opacity:.97,refraction:false,flow:.81,swell:.39,exposure:1.04,foam});
  mesh(plane,material,[centre,bottom+.012,0],'Gorge / eau et écume du déversoir '+i);
 }
 for(const [i,[a,b]] of L.CREST_RAILS.entries()){
  sector('Garde-corps de crête '+i%4);railM11(kit,a,b);
 }
 sector('Plaques du barrage');
 for(const p of VESPER_EDGE_SIGNS)trimSign(p.title,p.sub,p.at,0,p.w,p.h,p.style);
 const relay205=mountRelayA205(T,root,M,{low,env:scene.environment,materialsReady:materials.ready});
 const relay206=mountRelayB206(T,root,M,{low,env:scene.environment,materialsReady:materials.ready});
 const hydro209=mountM11Hydro209(T,root,M,{low,env:scene.environment,materialsReady:materials.ready});
 for(const [i,x] of L.RELAYS.entries()){
  sector('Relais '+(i+1));
  const relay=buildRelayHardware(T,root,kit,x,i,{low,shell:false});
  relays.set('relais-'+'abc'[i],relay);
  neon.addSource(relay.light);
 }
 sector('Vannes de crête');
 const crest=buildM11DamGantries(kit,{low});
 for(const [i,{x}] of DAM_CREST_GANTRIES.entries())
  neon.addSource({position:[x,29.76,-43.1],colour:i===2?0xf66caa:0xffc28f,intensity:i===2?65:52,range:10.4});
 const hydraulics=buildDamValves(T,root,kit,M,{low,shell:false});
 const drainage=buildM11CrestDrainage(T,kit,{low});
 mesh(drainage.geometry,drainage.material,[0,0,0],'Barrage / ruissellement autour des caniveaux',true);
 // The same edge segments are used for rendering and movement collision.
 sector('Hélisurface AEGIS / garde-corps du quai');
 for(const [a,b] of L.AEGIS_RAILS)railM11(kit,a,b);
 const platformRails209=buildM11PlatformRails(kit);
 sector('Hélisurface AEGIS');
 kit.add(new T.CylinderGeometry(10.9,10.9,.047,low?48:72),'landingConcrete',[109,32.025,-70]);
 ring([109,32.065,-70],9.43,.051,'gold');
 for(const s of [-1,1])box([109+s*1.26,32.073,-70],[.31,.024,3.5],'line');
 box([109,32.073,-70],[2.6,.024,.28],'line');
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,x=109+Math.cos(a)*9.43,z=-70+Math.sin(a)*9.43;
  cylinder([x,32.105,z],.14,.17,'edge');
  cylinder([x,32.22,z],.074,.082,i===1||i===7?'pink':'warm');
 }
 buildM11Aircraft(T,kit,low);
 for(const station of L.OBJECTIVE_STATIONS){if(automaticStage(11,station.id))continue;
  const panel=station.mount&&station.mount!=='surveillance'?null:buildM11ObjectiveStation(T,root,kit,station,{low});
  markers.set(station.id,{panel,done:false,active:false});
 }
 // This fixed signal is driven by the very same mission step as the console.
 // Existing geometry batches for the steel body; no new light or texture.
 sector('Liaison surveillance / départ des marches');
 const q=L.M11_SURVEILLANCE_LINK.beacon;
 box([q.x,12.075,q.z],[.43,.15,.43],'concrete');
 box([q.x,12.57,q.z],[.26,.94,.27],'edge');
 box([q.x,12.94,q.z],[.35,.20,.31],'steel');
 for(const a of [-1,1])for(const b of [-1,1])
  cylinder([q.x+a*.149,12.145,q.z+b*.149],.020,.025,'steel');
 const linkLED=new T.MeshBasicMaterial({color:0xf25a4e,toneMapped:false});
 mesh(new T.BoxGeometry(.265,.088,.235),linkLED,[q.x,12.981,q.z+.045],'Balise / état du poste ORDRE',true);
 const crossingDepth=paintCrossingDepth(kit,{low}),crestLanding=buildM11CrestLanding(kit,{low});
 const referenceArchitecture=attachM11ReferenceArchitecture(kit,{low}),tailrace=attachM11Tailrace(T,root,inlet,{low,rockWakes:M11_TAILRACE_WAKE_PLAN});
 kit.finish();
 const vigieReady=Promise.all([vigie.ready,materials.ready]).then(()=>{
  if(disposed)return;
  if(vigie.replacing){
   vigie.surface();
   roomFitouts.push({id:'controle',title:'Surveillance ORDRE / Blender'});
   return;
  }
  surveillanceLegacy=createM11FitoutKit(T,root,M,{low});
  roomFitouts.push(...attachM11RoomFitouts(T,surveillanceLegacy,separate(true),{low,wetDetails:false}));
  surveillanceLegacy.finish();
  const r=roomPlan.walls.find(r=>r.kind==='ceiling'&&r.room==='controle'),p=roomPlan.furniture.find(o=>o.room==='controle');
  if(r&&p)technical.add('controle',{x:r.x,z:r.z,w:r.w-.48,d:r.d-.44},{y:p.y+.031,approach:{axis:'z',side:-1,centre:r.z,width:2.8}});
 });
 const civicReady=Promise.all([civic.ready,materials.ready]).then(()=>{
  if(!oldCivicGroup.parent)return;
  if(civic.replacing){civic.surface();civicLegacy.dispose();oldCivicGroup.removeFromParent();}
  else civicLegacy.finish();
 });
 const quayReady=Promise.all([quay.ready,materials.ready]).then(()=>{
  if(disposed)return;
  if(quay.replacing){quay.surface();quayLegacy.dispose();reclaim.removeFromParent();return;}
  for(const [a,b] of HELIX_QUAI_EDGES)railM11(quayLegacy,a,b);
  for(const [x,z] of HELIX_QUAI_BALISES){
   quayLegacy.box([x,2.46,z],[.25,.92,.28],'edge');quayLegacy.box([x,2.885,z],[.18,.075,.19],'warm');
  }
  quayLegacy.finish();
 });
 const fitoutReady=vigieReady.then(async()=>{if(disposed)return;blenderFitouts=await attachN11FitoutsBlender(T,root,roomPlan,{low,includeControl:!vigie.replacing,fallbacks:[fitoutKit,...(surveillanceLegacy?[surveillanceLegacy]:[])]});if(disposed)blenderFitouts.dispose();});
 const partner=createHeroPartnerActor(T,scene,{characterId,low,showcase:{x:-91,y:2,z:57}});
 function markDone(id,value=true){
  if(id==='surveillance')linkLED.color.setHex(value?0x76edbe:0xf25a4e);
  const marker=markers.get(id);
  if(marker){marker.done=value;marker.panel?.setState(value,marker.active);}
  relays.get(id)?.setState(value,marker?.active);
 }
 return {
  root,sun,partner,ready:Promise.all([partner.ready,materials.ready,skyReady,climbFrame.ready,quayReady,civicReady,vigieReady,crest202.ready,eastTower204.ready,relay205.ready,relay206.ready,extraction208.ready,hydro209.ready,relief210.ready,secours212.ready,secours213.ready,toits215.ready,fitoutReady]).then(async()=>{residual=await prepareN11Residual(T,scene,{low});if(disposed)residual?.dispose();else if(residual&&!residual.apply())residual.dispose();}),build(){},setDoor(){},adapt(){},openPortal(){},markDone,
  setLine(closed){hydraulics.setOpen(!closed);},
  setAvailable(ids){
   const active=new Set(ids);
   for(const [id,p] of markers){p.active=active.has(id);markDone(id,p.done);}
  },
  update(t,dt,camera){
   if(skyDome&&camera)camera.getWorldPosition(skyDome.position);
   kit.update(camera?.position);crest202.update(camera?.position);eastTower204.update(camera?.position);relay205.update(camera?.position);relay206.update(camera?.position);hydro209.update(camera?.position);relief210.update(camera?.position);secours212.update(camera?.position);secours213.update(camera?.position);toits215.update(camera?.position);extraction208.update(camera?.position);climbFrame.update(camera?.position);fitoutKit.update(camera?.position);cascade.update(t);spillMist.update(t,camera);valleyMist211.update(t,camera);windMist.update(t,camera);stormTrace.update(t);tailrace.update(t);effects.update(t,camera?.position);
   neon.update(t,dt,camera?.position);hydraulics.update(dt);for(const {panel} of markers.values())panel?.tick?.(dt);for(const relay of relays.values())relay.tick?.(dt);
   partner.update(t,dt,camera);
  },
  stats:()=>({barrageLink:linkLED.color.getHex()===0x76edbe,vigie199:vigie.stats(),vigieFallback:surveillanceLegacy?.stats().batchCount??0,civic198:civic.stats(),civicFallback:civicLegacy.stats().batchCount,quay197:quay.stats(),quayFallback:quayLegacy.stats().batchCount??0,source:'Vesper · La Traversée',...kit.stats(),relays:relays.size,objectiveStations:markers.size,secondHero:partner.hero,partner:partner.stats(),
   civicStonework,roomFitouts,roomFitoutGeometry:blenderFitouts?.report.active?{batchCount:blenderFitouts.report.drawCalls,triangles:blenderFitouts.report.trianglesPlaced}:fitoutKit.stats(),blenderFitouts:blenderFitouts?.report,residualBlender:residual?.report,softShadows:sunlight.stats(),waterfalls:falls.length,crest202:crest202.stats(),eastTower204:eastTower204.stats(),relay205:relay205.stats(),relay206:relay206.stats(),hydro209:hydro209.stats(),relief210:relief210.stats(),secours212:secours212.stats(),secours213:secours213.stats(),platformRails209,extraction208:extraction208.stats(),controlTowers:{towers:2},weatherLocal:windMist.stats(),stormTrace:stormTrace.stats(),gorgeStructure,bridgePiers,riverRocks:8,waterGrid,wakeRibbons:tailrace.wakes,mistLayers:spillMist.count,valleyMist211:{...valleyMist211.stats(),plumeDraws:spillMist.batches},recessedWindows,walkwayCaps,routePlates:districtSigns.length+VESPER_EDGE_SIGNS.length,crest,rescueBuildings,toits215:toits215.stats(),serviceFacets,drainage:drainage.stats,roadFurniture,rampSubdivisions,climbFrame:climbFrame.stats().frame,damStair201:climbFrame.stats(),textures:materials.stats(),nativeWater:effects.native,
   duskSky:!!skyMap,photoSky,crossingDepth,crestLanding,referenceArchitecture,tailraceRibbons:tailrace.ribbons,skyRenderer:skyDome?'dome':skyMap?'equirectangular':'colour',neon:neon.stats()}),
  dispose(){
   if(disposed)return;disposed=true;
   if(scene.background===skyMap)scene.background=null;
   if(skyDome){skyDome.removeFromParent();skyDome.geometry.dispose();skyDome.material.dispose();}
   skyMap?.dispose();
   partner.dispose();
   neon.dispose();hydraulics.dispose();for(const {panel} of markers.values())panel?.dispose();for(const relay of relays.values())relay.dispose();
   residual?.dispose();if(blenderFitouts)blenderFitouts.dispose();else{surveillanceLegacy?.dispose();fitoutKit.dispose();}vigie.dispose();civic.dispose();if(!civic.replacing&&oldCivicGroup.parent)civicLegacy.dispose();oldCivicGroup.removeFromParent();quay.dispose();if(!quay.replacing&&reclaim.parent)quayLegacy.dispose();reclaim.removeFromParent();technical.dispose();sunlight.dispose();crest202.dispose();eastTower204.dispose();relay205.dispose();relay206.dispose();hydro209.dispose();relief210.dispose();secours212.dispose();secours213.dispose();toits215.dispose();extraction208.dispose();climbFrame.dispose();kit.dispose();effects.dispose();cascade.dispose();materials.dispose();
   for(const g of ownedGeometry)g.dispose();for(const m of ownedMaterials)m.dispose();
   spillMist.dispose();valleyMist211.dispose();windMist.dispose();stormTrace.dispose();tailrace.dispose();gorgeBounce.removeFromParent();root.removeFromParent();sun.removeFromParent();sky.removeFromParent();
  },
 };
}

