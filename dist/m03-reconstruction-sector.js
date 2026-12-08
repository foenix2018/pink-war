import {TextureLoader,RepeatWrapping} from './vendor/three.module.min.js';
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
    barrier(-53,-103,.2,124),barrier(56,-103,.2,124),barrier(1,19,56,.2),barrier(1,-226,56,.2),
    {kind:'rive du palier A3',x:8.86,z:-82.36,hx:.049,hz:2.47,y:3.40,height:1.04},
    {kind:'rive du palier A3',x:15.43,z:-82.64,hx:.049,hz:2.18,y:3.40,height:1.04}];
}
export async function fetchSector(){
  const json=async name=>{const req=await fetch(new URL(name,url));if(!req.ok)throw Error('Manifeste '+name+' introuvable ('+req.status+')');return req.json();};
  const opening=await json('ouverture.json'), logistics=await json('logistique.json'),middle=await json('relais.json'),last=await json('terminus.json');
  const meta={...opening,bundles:{...opening.bundles,...logistics.bundles,...middle.bundles,...last.bundles},
    lights:[...opening.lights,...logistics.lights,...middle.lights,...last.lights],landmarks:{...opening.landmarks,...logistics.landmarks,...middle.landmarks,...last.landmarks}};
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  // One loader at a time avoids accumulating decode/upload peaks on phones.
  const avenue=(await loader.loadAsync(new URL('avenue.glb',url).href)).scene;
  const annexe=(await loader.loadAsync(new URL('annexe.glb',url).href)).scene;
  const ambulance=(await loader.loadAsync(new URL('ambulance.glb',url).href)).scene;
  const atelier=(await loader.loadAsync(new URL('atelier.glb',url).href)).scene;
  const depot=(await loader.loadAsync(new URL('depot.glb',url).href)).scene;
  const mid={};
  for(const name of ['cour','relais','poste','usine','echangeur','gare'])mid[name]=(await loader.loadAsync(new URL(name+'.glb'+(name==='usine'?'?v=motion-1':''),url).href)).scene;
  // Decorative retaining wall matches the existing envelope; no gameplay collider is added or moved.
  try{
    mid.perimetre=(await loader.loadAsync(new URL('perimetre.glb?v=soutenement-1',url).href)).scene;
  }catch(error){console.warn('Périmètre de Vesper momentanément indisponible',error);}
  const surfaces=new TextureLoader(),maps=new Map();
  function addRelief(root){
    root.traverse(o=>{
      if(!o.isMesh)return;
      for(const m of Array.isArray(o.material)?o.material:[o.material]){
        if(!m||m.normalMap)continue;
        const family=/asphalte|poches d’eau/i.test(m.name)?'asphalt_03':
          /béton|enduit|pierre|plâtre/i.test(m.name)?'concrete_floor':
          /acier|volet|inox|aluminium/i.test(m.name)?'rusty_painted_metal':null;
        if(!family)continue;
        if(!maps.has(family)){
          const t=surfaces.load(new URL('../cc0/'+family+'_normal_512.jpg',url).href);
          t.wrapS=t.wrapT=RepeatWrapping;t.flipY=false;maps.set(family,t);
        }
        m.normalMap=maps.get(family);m.normalScale.set(.38,.38);
      }
    });
  }
  for(const root of [avenue,annexe,atelier,depot,...Object.values(mid)])addRelief(root);
  return {meta,avenue,annexe,atelier,depot,ambulance,mid};
}
