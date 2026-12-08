import {TextureLoader,RepeatWrapping} from './vendor/three.module.min.js';
import {MeshoptDecoder} from './vendor/addons/libs/meshopt_decoder.module.js';
import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';

const url=new URL('./assets/m03-reconstruction/',import.meta.url);
const floors=[
  {id:'trottoir-clinique',x1:-10.98,x2:-8.01,z1:-88,z2:17,height:.134},
  {id:'trottoir-est',x1:8.01,x2:10.98,z1:-88,z2:17,height:.134},
  {id:'atelier',x1:10.73,x2:31.57,z1:-25.24,z2:-13.56,height:.134},
  {id:'depot',x1:10.78,x2:39.59,z1:-38.10,z2:-26.10,height:.134},
  {id:'annexe',x1:-22.08,x2:-10.79,z1:-25.33,z2:-13.47,height:.134}
];
const floorAt=(f,x,z)=>x>=f.x1&&x<=f.x2&&z>=f.z1&&z<=f.z2;
export function sectorTraversal(){
  return {
    routes:[], lifts:[], maxMoveStep:.12,
    surfaces(x,z){return floors.filter(f=>floorAt(f,x,z));},
    height(x,z,_time=0,max=Infinity){return Math.max(0,...this.surfaces(x,z).filter(f=>f.height<=max+.01).map(f=>f.height));},
    routeForSurface(){return null;}
  };
}
export function sectorObstacles(meta){
  const barrier=(x,z,hx,hz)=>({x,z,hx,hz,y:0,height:4,kind:'Limite du lot de test'});
  return [...Object.values(meta.bundles).flatMap(b=>b.colliders),
    barrier(-23,-24,.2,48),barrier(40,-24,.2,48),barrier(8.5,19,32,.2),barrier(8.5,-62,32,.2),
    barrier(31.52,-19.4,.15,1.3)];
}
export async function fetchSector(){
  const json=async name=>{const req=await fetch(new URL(name,url));if(!req.ok)throw Error('Manifeste '+name+' introuvable ('+req.status+')');return req.json();};
  const opening=await json('ouverture.json'), logistics=await json('logistique.json');
  const meta={...opening,bundles:{...opening.bundles,...logistics.bundles},
    lights:[...opening.lights,...logistics.lights],landmarks:{...opening.landmarks,...logistics.landmarks}};
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  // One loader at a time avoids accumulating decode/upload peaks on phones.
  const avenue=(await loader.loadAsync(new URL('avenue.glb',url).href)).scene;
  const annexe=(await loader.loadAsync(new URL('annexe.glb',url).href)).scene;
  const ambulance=(await loader.loadAsync(new URL('ambulance.glb',url).href)).scene;
  const atelier=(await loader.loadAsync(new URL('atelier.glb',url).href)).scene;
  const depot=(await loader.loadAsync(new URL('depot.glb',url).href)).scene;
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
  for(const root of [avenue,annexe,atelier,depot])addRelief(root);
  return {meta,avenue,annexe,atelier,depot,ambulance};
}
