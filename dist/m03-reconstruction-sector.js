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
    bounds:{min:-240,max:84},navigation:{edge:-240,size:161},routes:[{id:'escalier-A3',x:9.76,halfWidth:.89,bottomZ:-73.88,topZ:-79.31,height:3.402,base:.134}], lifts:[], maxMoveStep:.12,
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
    ...(meta.bundles.usine?orderRackObstacles():[]),
    barrier(-53,-103,.2,124),barrier(56,-103,.2,124),barrier(1,19,56,.2),barrier(1,-226,56,.2),
    {kind:'rive du palier A3',x:8.86,z:-82.36,hx:.049,hz:2.47,y:3.40,height:1.04},
    {kind:'rive du palier A3',x:15.43,z:-82.64,hx:.049,hz:2.18,y:3.40,height:1.04}];
}
const modelFiles=[
  ['avenue','avenue.glb'],['annexe','annexe.glb'],['ambulance','ambulance.glb'],
  ['atelier','atelier.glb'],['depot','depot.glb'],['cour','cour.glb'],
  ['relais','relais.glb'],['poste','poste.glb'],['usine','usine.glb?v=motion-1'],
  ['echangeur','echangeur.glb'],['gare','gare.glb'],['perimetre','perimetre.glb?v=soutenement-1',true]
];

// Two network slots, exactly one glTF decode at a time. Include the last
// decoration in the initial scene so even a checkpoint or drone view has it.
export async function loadSectorModels(loader,fetchFile=globalThis.fetch,{warn=console.warn}={}){
  const roots={},pending=new Map(),controller=new AbortController();
  const prefetch=i=>{
    if(i>=modelFiles.length)return;
    const [,file]=modelFiles[i],address=new URL(file,url);
    // Record rejection immediately; a fast error must not escape while parsing a previous file.
    pending.set(i,(async()=>{
      try{
        const res=await fetchFile(address,{signal:controller.signal});
        if(!res.ok)throw Error('Modèle '+file+' introuvable ('+res.status+')');
        return {buffer:await res.arrayBuffer()};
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
        roots[name]=(await loader.parseAsync(data.buffer,url.href)).scene;
      }catch(error){
        if(!optional)throw error;
        warn('Périmètre de Vesper momentanément indisponible',error);
      }
    }
    return roots;
  }catch(error){controller.abort();throw error;}
}

// These are the authored base surfaces, not gameplay colliders. Their overlaps
// support other meshes, so seat concealed layers instead of deleting the slabs.
export function seatM03SurfaceLayers({avenue,echangeur,gare}){
  let seated=0;
  for(const [root,name,dy] of [
    [echangeur,'Tuilage_echangeur059',-.045], // overlapping concrete terrain rectangles
    [gare,'Tuilage_gare014',-.028],         // asphalt under the approach/continuation
    [avenue,'Tuilage_avenue052',.010],      // shallow water patches clear their asphalt
  ]){
    const node=root?.getObjectByName(name);
    if(!node||node.userData.m03Seated)continue;
    node.position.y+=dy;node.userData.m03Seated=true;seated++;
  }
  return seated;
}

export async function fetchSector(){
  const json=async name=>{const req=await fetch(new URL(name,url));if(!req.ok)throw Error('Manifeste '+name+' introuvable ('+req.status+')');return req.json();};
  const [opening,logistics,middle,last]=await Promise.all(['ouverture.json','logistique.json','relais.json','terminus.json'].map(json));
  const meta={...opening,bundles:{...opening.bundles,...logistics.bundles,...middle.bundles,...last.bundles},
    lights:[...opening.lights,...logistics.lights,...middle.lights,...last.lights],landmarks:{...opening.landmarks,...logistics.landmarks,...middle.landmarks,...last.landmarks}};
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const {avenue,annexe,ambulance,atelier,depot,...mid}=await loadSectorModels(loader);
  seatM03SurfaceLayers({avenue,echangeur:mid.echangeur,gare:mid.gare});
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
        if(m.normalMap)continue;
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
  return {meta,avenue,annexe,atelier,depot,ambulance,mid};
}
