import {createM03EquipmentPack} from './m03-equipment-pack.js';
import {M03_ANNEX_FIXTURES} from './m03-annex-equipment-plan.js';

const url=new URL('./assets/m03-annexe-equipements.glb.gz?v=n03-annexe-1',import.meta.url);
export function createM03AnnexEquipment(T,parent,M,{low=false,load}={}){
 return createM03EquipmentPack(T,parent,{low,load,url,name:'N03 / annexe : archives, oxygène et lavage',kitName:'Annexe / mobilier Blender',
 fixtures:M03_ANNEX_FIXTURES,near:p=>p.x<=4&&p.x>=-55&&p.z>=-1&&p.z<=63,
 decorate(piece,s,shapes){
  if(s.name==='Records'){
   piece(M.paint,[2.65,1.50,.075],[0,.8,-.321]);
   for(const x of [-1.29,-.44,.44,1.29])piece(M.paint,[.061,1.50,.705],[x,.80,0]);
   for(const y of [.155,.58,1.01,1.52])piece(M.galva,[2.60,.053,.71],[0,y,0]);
   for(const x of [-.87,0,.87])piece(M.paint,[.784,.34,.075],[x,.36,.31]);
  }else if(s.name==='Oxygen'){
   piece(M.dark,[2.11,.079,.76],[0,.144,0]);
   for(const x of [-.71,-.24,.24,.71])piece(M.paint,[.36,1.03,.36],[x,.71,.033],shapes.cylinder);
   for(const y of [.30,1.16,1.48])piece(M.galva,[2.12,.075,.083],[0,y,-.318]);
  }else{
   piece(M.paint,[2.02,.755,.675],[0,.49,-.007]);
   piece(M.galva,[2.18,.19,.70],[0,1.043,.02]);
   piece(M.galva,[2.18,.74,.07],[0,1.10,-.305]);
  }
 }});
}
