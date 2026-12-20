import {rasterizeM03Solid} from './m03-navigation-solid.js';
import {m03ReadAsset,m03Wait} from './m03-startup-limits.js?v=1';
import {finishM03NorthPortal,portalSideProps} from './m03-north-portal.js?v=2';
import {applyM03AuditSurfaces,auditSurfaceFiles} from './m03-audit-surfaces.js?v=1';
import {applyM03FreightSurfaces,freightSurfaceFiles} from './m03-freight-surfaces.js?v=1';
import {RLH_RUNWAY_ALBEDO,configureRunwayTexture} from './m01-rlh-runway.js';
import {applyM03InterSurfaces,interSurfaceFile,westPadFile} from './m03-inter-surfaces.js?v=2';
import {applyM03FactorySurfaces,factorySurfaceFile} from './m03-factory-surfaces.js?v=1';
import {applyM03PowerSurfaces,powerSurfaceFile} from './m03-power-surfaces.js?v=1';
import {applyM03A3Road,a3RoadFile} from './m03-a3-road.js?v=1';
import * as T from './vendor/three.module.min.js';
import {createWorldRadiance} from './world-material-response.js';
import {applyM03CourtSurfaces,courtSurfaceFiles} from './m03-court-surfaces.js?v=3';
import {orderRackObstacles} from './m03-order-props.js';
import {TextureLoader,RepeatWrapping,LinearMipmapLinearFilter,LinearFilter} from './vendor/three.module.min.js';
import {MeshoptDecoder} from './vendor/addons/libs/meshopt_decoder.module.js';
import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';

const url=new URL('./assets/m03-reconstruction/',import.meta.url);
const floors=[
  {id:'trottoir-clinique',x1:-10.98,x2:-8.01,z1:-88,z2:17,height:.134},
  {id:'trottoir-est',x1:8.01,x2:10.98,z1:-88,z2:17,height:.134},
  {id:'atelier',x1:10.73,x2:31.57,z1:-25.24,z2:-13.56,height:.134},
  {id:'depot',x1:10.78,x2:39.59,z1:-38.10,z2:-26.10,height:.134},
  {id:'cour',x1:31.3,x2:55.18,z1:-25.35,z2:-13.46,height:.134},
  {id:'trottoir-A3',x1:8.0,x2:11.0,z1:-103,z2:0,height:.134},
  {id:'palier-A3',x1:8.82,x2:11.7,z1:-81.50,z2:-79.31,height:3.402},
  {id:'plateforme-A3',x1:8.82,x2:15.49,z1:-84.85,z2:-80.30,height:3.402},
  {id:'poste-technique',x1:-29.20,x2:-12.25,z1:-77,z2:-65.6,height:.134},
  {id:'usine',x1:-47.16,x2:-10.90,z1:-93.12,z2:-81.0,height:.134},
  {id:'quai-central',x1:-2.105,x2:3.605,z1:-218.5,z2:-169.49,height:.962},
  {id:'cabine-gare',x1:4.095,x2:8.145,z1:-192.70,z2:-187.78,height:1.034},
  {id:'quai-est',x1:6.72,x2:10.92,z1:-218.5,z2:-169.49,height:.962},
  {id:'annexe',x1:-22.08,x2:-10.79,z1:-25.33,z2:-13.47,height:.134}
];
const floorAt=(f,x,z)=>x>=f.x1&&x<=f.x2&&z>=f.z1&&z<=f.z2;
export function sectorTraversal(){
  return {
    bounds:{min:-240,max:84},navigation:{edge:-240,size:161,rasterizeSolid:rasterizeM03Solid},routes:[{id:'escalier-A3',x:9.76,halfWidth:.89,bottomZ:-73.88,topZ:-79.31,height:3.402,base:.134}], lifts:[], maxMoveStep:.12,
    surfaces(x,z){
      const on=floors.filter(f=>floorAt(f,x,z));
      if(x>=8.87&&x<=10.65&&z<=-73.88&&z>=-79.43)on.push({id:'escalier-A3',height:.134+3.268*Math.min(1,(-z-73.88)/5.415)});
      if(x>=-1.32&&x<=2.18&&z<=-165.39&&z>=-169.56)on.push({id:'plan-incline-quai',height:.016+.946*Math.min(1,(-z-165.40)/4.15)});
      if(x>=3.53&&x<=4.33&&z>=-191.20&&z<=-189.28)on.push({id:'seuil-cabine-gare',height:.962+.072*Math.min(1,Math.max(0,(x-3.54)/.76))});
      return on;
    },
    height(x,z,_time=0,max=Infinity){return Math.max(0,...this.surfaces(x,z).filter(f=>f.height<=max+.01).map(f=>f.height));},
    routeForSurface(){return null;}
  };
}
export function sectorObstacles(meta){
  const barrier=(x,z,hx,hz)=>({x,z,hx,hz,y:0,height:4,kind:'Limite du lot de test'});
  return [...Object.values(meta.bundles).flatMap(b=>b.colliders),
    ...(meta.northPortal?portalSideProps:[]),
    ...(meta.bundles.usine?orderRackObstacles():[]),
    barrier(-53,-103,.2,124),barrier(56,-103,.2,124),barrier(1,19,56,.2),barrier(1,-226,56,.2),
    {kind:'rive du palier A3',x:8.86,z:-82.36,hx:.049,hz:2.47,y:3.40,height:1.04},
    {kind:'rive du palier A3',x:15.43,z:-82.64,hx:.049,hz:2.18,y:3.40,height:1.04}];
}
const modelFiles=[
  ['avenue','avenue.glb'],['annexe','annexe.glb'],['ambulance','ambulance.glb'],
  ['atelier','atelier.glb?v=panneaux-2'],['depot','depot.glb'],['cour','cour.glb?v=modules-1-guerite-1'],
  ['relais','relais.glb?v=poste-2'],['poste','poste.glb?v=hd-2'],['usine','usine.glb?v=fitout-1'],
  ['echangeur','echangeur.glb?v=abords-1'],['gare','gare.glb?v=hd-1'],['perimetre','perimetre.glb?v=nord-3',true]
];

// Two network slots, exactly one glTF decode at a time. Include the last
// decoration in the initial scene so even a checkpoint or drone view has it.
export async function loadSectorModels(loader,fetchFile=globalThis.fetch,{warn=console.warn,onProgress=()=>{}}={}){
  const roots={},pending=new Map(),controller=new AbortController();
  const prefetch=i=>{
    if(i>=modelFiles.length)return;
    const [,file]=modelFiles[i],address=new URL(file,url);
    // Record rejection immediately; a fast error must not escape while parsing a previous file.
    pending.set(i,(async()=>{
      try{
        return {buffer:await m03ReadAsset(address,r=>r.arrayBuffer(),{fetchFile,signal:controller.signal})};
      }catch(error){return {error};}
    })());
  };
  prefetch(0);prefetch(1);
  try{
    for(const [i,[name,,optional]] of modelFiles.entries()){
      const data=await pending.get(i);pending.delete(i);
      prefetch(i+2);
      try{
        if('error' in data)throw data.error;
        roots[name]=(await m03Wait(loader.parseAsync(data.buffer,url.href),22000,'Décodage trop long : '+name)).scene;
      }catch(error){
        if(!optional)throw error;
        warn('Périmètre de Vesper momentanément indisponible',error);
      }
      onProgress(i+1,modelFiles.length);
    }
    return roots;
  }catch(error){controller.abort();throw error;}
}

// These are the authored base surfaces, not gameplay colliders. Their overlaps
// support other meshes, so seat concealed layers instead of deleting the slabs.
export function seatM03SurfaceLayers({avenue,echangeur,gare}){
  let seated=0;
  for(const [root,name,dy] of [
    [echangeur,echangeur?.getObjectByName('PW_InterTerrainHorizon')?'PW_InterTerrainHorizon':'Tuilage_echangeur059',-.045], // overlapping concrete terrain rectangles
    [gare,gare?.getObjectByName('PW_GareDalleFret')?'PW_GareDalleFret':'Tuilage_gare014',-.028],         // asphalt under the approach/continuation
    [avenue,'Tuilage_avenue052',.010],      // shallow water patches clear their asphalt
  ]){
    const node=root?.getObjectByName(name);
    if(!node||node.userData.m03Seated)continue;
    node.position.y+=dy;node.userData.m03Seated=true;seated++;
  }
  return seated;
}

export async function fetchSector({onProgress}={}){
  const json=name=>m03ReadAsset(new URL(name,url),r=>r.json(),{ms:12000});
  const [opening,logistics,middle,last]=await Promise.all(['ouverture.json','logistique.json?v=atelier-2','relais.json?v=modules-1-guerite-1-paliers-1-acier-1-poste-2-power-2-usine-1','terminus.json?v=echangeur-1-gare-1-abords-1'].map(json));
  const meta={...opening,bundles:{...opening.bundles,...logistics.bundles,...middle.bundles,...last.bundles},
    lights:[...opening.lights,...logistics.lights,...middle.lights,...last.lights],landmarks:{...opening.landmarks,...logistics.landmarks,...middle.landmarks,...last.landmarks}};
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const {avenue,annexe,ambulance,atelier,depot,...mid}=await loadSectorModels(loader,globalThis.fetch,{onProgress});
  seatM03SurfaceLayers({avenue,echangeur:mid.echangeur,gare:mid.gare});
  // One small reflection probe for exposed A3 steel only; no dynamic capture.
  const a3Steel=/^A3 \/ (acier strié microbillé|relief acier poli|tube galvanisé brossé|acier plié du barrage)/;
  const a3Radiance=createWorldRadiance(T,{cool:0xb9cafa,warm:0xffc77d,low:true});
  mid.relais.traverse(o=>{
    if(!o.isMesh)return;
    for(const m of Array.isArray(o.material)?o.material:[o.material]){
      if(m?.name==='A3 / vitre feuilletée cabine'){m.envMap=a3Radiance;m.envMapIntensity=.46;m.needsUpdate=true;continue;}
      if(!m||!a3Steel.test(m.name))continue;
      m.envMap=a3Radiance;m.envMapIntensity=.78;m.needsUpdate=true;
    }
  });
  const surfaces=new TextureLoader(),maps=new Map(),seen=new Set();
  function addRelief(root){
    root.traverse(o=>{
      if(!o.isMesh)return;
      for(const m of Array.isArray(o.material)?o.material:[o.material]){
        if(!m||seen.has(m))continue;seen.add(m);
        const water=/poches d’eau/i.test(m.name),road=/asphalte/i.test(m.name);
        if(road||water){
          m.roughness=Math.max(m.roughness,water?.38:.50);
          if(m.clearcoat>0){m.clearcoat=Math.min(m.clearcoat,.45);m.clearcoatRoughness=Math.max(m.clearcoatRoughness,.32);}
        }
        for(const t of [m.map,m.normalMap,m.roughnessMap])if(t){t.anisotropy=4;t.minFilter=LinearMipmapLinearFilter;t.magFilter=LinearFilter;t.needsUpdate=true;}
        if(m.normalMap||a3Steel.test(m.name))continue;
        const family=/asphalte|poches d’eau/i.test(m.name)?'asphalt_03':
          /béton|enduit|pierre|plâtre/i.test(m.name)?'concrete_floor':
          /acier|volet|inox|aluminium/i.test(m.name)?'rusty_painted_metal':null;
        if(!family)continue;
        if(!maps.has(family)){
          const t=surfaces.load(new URL('../cc0/'+family+'_normal_512.jpg',url).href);
          t.wrapS=t.wrapT=RepeatWrapping;t.flipY=false;t.anisotropy=4;
          t.minFilter=LinearMipmapLinearFilter;maps.set(family,t);
        }
        m.normalMap=maps.get(family);m.normalScale.setScalar(water?.12:road?.22:.34);
      }
    });
  }
  for(const root of [avenue,annexe,atelier,depot,...Object.values(mid)])addRelief(root);
  let pendingFinish;
  const finish=()=>pendingFinish??=(async()=>{
  const textures=Object.fromEntries(await Promise.all(Object.entries({...courtSurfaceFiles,a3Road:a3RoadFile,powerFloor:powerSurfaceFile,factoryFloor:factorySurfaceFile,interFloor:interSurfaceFile,westPad:westPadFile,...freightSurfaceFiles,...auditSurfaceFiles,roadGround:'../'+RLH_RUNWAY_ALBEDO}).map(async ([surface,file])=>{
    try{return [surface,await m03Wait(surfaces.loadAsync(new URL(file,url).href),9000,'Texture différée',{onLate:t=>t.dispose()})];}
    catch{return [surface,null];}
  })));
  applyM03CourtSurfaces(mid.cour,textures);
  applyM03CourtSurfaces(mid.relais,textures);
  applyM03A3Road([avenue,mid.relais],textures.a3Road);
  applyM03PowerSurfaces(mid.poste,{floor:textures.powerFloor,wall:textures.wall,metal:textures.metal},a3Radiance);
  applyM03FactorySurfaces(mid.usine,{floor:textures.factoryFloor,wall:textures.wall,metal:textures.metal},a3Radiance);
  applyM03InterSurfaces(mid.echangeur,{floor:textures.interFloor,wall:textures.wall,metal:textures.metal,westPad:textures.westPad},a3Radiance);
  if(textures.roadGround)configureRunwayTexture(T,textures.roadGround,2.8,{flipY:false,low:true});
  applyM03FreightSurfaces(mid.gare,textures,a3Radiance);
  const audit=applyM03AuditSurfaces({avenue,annexe,atelier,depot},textures);
  finishM03NorthPortal(mid.perimetre,{wall:textures.wall,metal:textures.metal,pad:textures.westPad},a3Radiance);
    return {audit,workshopAuditZinc:textures['audit-atelier-zinc']};
  })().catch(error=>{console.warn('Finitions M03 conservées au rendu de base',error);return null;});
  meta.northPortal=Boolean(mid.perimetre);
  return {meta,avenue,annexe,atelier,depot,ambulance,mid,finish};
}
