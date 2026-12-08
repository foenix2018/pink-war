import {createM03EquipmentPack} from './m03-equipment-pack.js';
import {PACKING_TABLE,yardLuminaires} from './m03-logistics-plan.js';

const url=new URL('./assets/m03-logistique-equipements.glb.gz?v=n03-logistique-1',import.meta.url);
export function createM03LogisticsEquipment(T,root,M,modules,{low=false,load}={}){
 const wallLights=yardLuminaires(modules);
 return createM03EquipmentPack(T,root,{url,load,low,name:'N03 / préparation des palettes et éclairage de la cour',kitName:'Logistique / équipements Blender',
  fixtures:[PACKING_TABLE,...wallLights],near:p=>p.x>=17&&p.x<=58&&p.z>=-34&&p.z<=0||p.x>=46&&p.x<=77&&p.z>=45&&p.z<=71,
  triangleBudget:2200,meshBudget:11,
  decorate(piece,s){
   if(s.name==='Packing'){
    for(const x of [-.67,.67])for(const z of [-.48,.48])piece(M.steel,[.071,.85,.071],[x,.435,z]);
    piece(M.wood,[1.51,.075,1.135],[0,.837,0]);
    piece(M.steel,[1.22,.058,.69],[0,.288,-.14]);
    piece(M.dark,[.577,.181,.414],[-.374,.974,-.128]);
   }else{
    piece(M.steel,[1.12,.235,.061],[0,.151,.025]);
    for(const x of [-.255,.255]){
     piece(M.dark,[.404,.176,.235],[x,.255,.203]);
     piece(M.lamp,[.322,.097,.012],[x,.213,.333]);
    }
   }
  }
 });
}
