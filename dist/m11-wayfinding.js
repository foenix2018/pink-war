import {facadeBandHeights,FACADE_BAND_RADIUS} from './m11-facades.js?v=plaque-20261204';

// Fixed faces of the authored masonry, deck edge and dam frontage.
export function vesperDistrictSigns(buildings){
 const bind=(id,index,face,along,height,title,sub,w,h,approach,style)=>{
  const [x,z,y,bw,bd,bh]=buildings[index],east=face==='east';
  const base=east?x+bw/2:z+bd/2;
  // Keep the entire backing and a margin for the first upward reading angle
  // below any projecting stone band, never in front of a window or opening.
  const bands=facadeBandHeights(bh),clearance=FACADE_BAND_RADIUS+(h+.08)*.5+.09;
  let mountY=height;
  for(const band of bands)if(Math.abs(mountY-band)<clearance)mountY=band-clearance;
  return {id,index,face,along,requestedY:height,bands,at:east?[base+.052,y+mountY,z+along]:[x+along,y+mountY,base+.052],
   yaw:east?Math.PI/2:0,w,h,title,sub,approach,style,wall:base,span:east?bd:bw,baseY:y,wallHeight:bh};
 };
 return [
  bind('helix',0,'east',4,3.32,'SORTIE TECHNIQUE','HELIX · DISTRICT OUEST',2.52,.51,[-88,60],'ordre'),
  bind('civils',2,'east',0,3.25,'SECOURS CIVILS','VERS LE TRIAGE AEGIS',2.62,.50,[-71.8,14],'aegis'),
  bind('controle',7,'south',0,3.21,'POSTE DE CONTRÔLE','ORDRE · ACCÈS RÉSERVÉ',2.53,.50,[-59,-3.6],'ordre'),
  bind('vannes',10,'south',0,3.14,'VANNES','COMMANDE LOCALE',2.14,.49,[50,-42],'ordre'),
 ];
}
export const VESPER_EDGE_SIGNS=Object.freeze([
 {id:'barrage-ouest',title:'BARRAGE 04',sub:'COMPLEXE HYDRAULIQUE OUEST',at:[-9,22.07,-38.948],w:3.37,h:.48,face:-39,loY:21.1,hiY:22.71,style:'ordre'},
 {id:'barrage-est',title:'DÉVERSOIRS',sub:'COMPLEXE BARRAGE 04',at:[98,22.07,-38.948],w:2.86,h:.47,face:-39,loY:21.1,hiY:22.71,style:'ordre'},
 {id:'arrivee-aegis',title:'EXTRACTION AEGIS',sub:'HÉLISURFACE MÉDICALE',at:[109,31.43,-55.948],w:3.31,h:.44,face:-56,loY:30.62,hiY:32,style:'aegis'},
].map(Object.freeze));

export const VESPER_TRIAGE_PLATE=Object.freeze({w:1.28,h:.26,mountY:2.31,front:.052,span:1.48});
