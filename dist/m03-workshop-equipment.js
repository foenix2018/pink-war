import {createM03EquipmentPack} from './m03-equipment-pack.js';
import {M03_WORKSHOP_FIXTURES} from './m03-workshop-equipment-plan.js';

const url=new URL('./assets/m03-atelier-equipements.glb.gz?v=n03-atelier-1',import.meta.url);
export function createM03WorkshopEquipment(T,parent,M,{low=false,load}={}){
 return createM03EquipmentPack(T,parent,{low,load,url,name:'N03 / atelier : outillage et pièces de rechange',kitName:'Atelier / mobilier Blender',
  fixtures:M03_WORKSHOP_FIXTURES,near:p=>p.x>=5&&p.x<50&&p.z>=7&&p.z<50,triangleBudget:3800,meshBudget:6,
  decorate(piece,s){
   if(s.name==='Bench'){
    for(const x of [-1.25,1.25])for(const z of [-.318,.318])piece(M.galva,[.079,.948,.076],[x,.477,z]);
    piece(M.paint,[2.71,.095,.815],[0,.996,0]);
    piece(M.dark,[2.41,.63,.043],[0,1.54,-.322]);
    piece(M.galva,[.27,.21,.272],[-.88,1.198,.23]);
   }else{
    for(const x of [-1.37,1.37])for(const z of [-.357,.357])piece(M.galva,[.071,2.09,.071],[x,1.066,z]);
    for(const y of [.28,.80,1.32,1.84])piece(M.galva,[2.76,.062,.77],[0,y,0]);
    for(const x of [-1.03,-.33,.35,1.02])piece(M.paint,[.536,.228,.63],[x,1.467,-.026]);
   }
  }
 });
}
