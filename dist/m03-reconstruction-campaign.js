import {M03BIS_URL} from './m03bis-profile.js';
import {reconstructionOpening as L} from './m03-reconstruction-layout.js';

// The rebuilt level is the first choice on the official campaign card.
export const m03CampaignPreview=params=>params.get('m03')!=='legacy';
export function m03ChapterURL(params,variant=null){
  if(variant==='legacy')return './niveau3.html?m03=legacy';
  if(variant==='bis')return M03BIS_URL;
  return m03CampaignPreview(params)?'./niveau3-reconstruction.html':'./niveau3.html';
}
export function m03NextChapterURL(base,{characterId,quality,renderer,revision}={}){
  const next=new URL('./niveau4.html',base);
  next.searchParams.set('source','campaign');
  next.searchParams.set('autostart','1');
  next.searchParams.set('character',characterId==='lylu'?'lylu':'ghju');
  if(quality&&quality!=='auto')next.searchParams.set('quality',quality);
  if(renderer==='webgl')next.searchParams.set('renderer',renderer);
  if(revision)next.searchParams.set('v',revision);
  return next;
}
export function m03PreviewMaps(maps){
  return maps.map(map=>{
    if(map.n!==3)return map;
    const ids=[['arrivee',0,2,'Avenue des Secours'],['kit',3,3,'Annexe médicale'],
      ['atelier',4,5,'Atelier technique'],['depot',6,6,'Dépôt du Directoire'],['detenus',7,7,'Cour de rétention'],['escorte',8,8,'Escorte'],
      ['a3',9,10,'Relais A3'],['transfo',11,11,'Poste électrique'],['usine',12,12,'Usine du Directoire'],
      ['barriere',13,14,'Barrage 03'],['echangeur',15,16,'Échangeur effondré'],['arrimage',17,19,'Gare de fret et registre']];
    const d=ids.map(([id,s,e,n])=>{
      const stage=L.STAGES.find(st=>st.id===id),{x,z}=stage.checkpoint;
      return {id,s,e,n,x,z,g:stage.label,h:stage.hint,c:e-s+1};
    });
    return {...map,u:'Vesper · nouveau parcours du Convoi',photo:false,b:[-49,-226,56,19],
      r:L.AREAS.map(a=>[a.x1,a.z1,a.x2,a.z2,a.id==='avenue'?'r':'a']),p:[],d};
  });
}
