// One set of world station labels and rules for the screen and WebXR menus.
export const AEGIS_MEDIA_AREA=Object.freeze({x:-22.85,z:28.84,y:-4.6});
export const AEGIS_ROBOT_AREA=Object.freeze({x:8.93,z:-1.24,y:0});
const names={'gab-1':'GAB-1','car-14':'CAR-14'};
const moods={'gab-1':'Protection et assistance','car-14':'Reconnaissance et soutien'};
export const ROBOT_PHASE=Object.freeze({standby:'EN VEILLE',arriving:'EN APPROCHE',docked:'AU POSTE',returning:'RETOUR AU BERCEAU'});

export function loungeTVMenu(tv,acts,{apartment=false}={}){
 const signal=tv?.snapshot()??{powered:false};
 return {title:apartment?'Télévision du salon':'Télévision du refuge',kicker:apartment?'AEGIS · APPARTEMENT':'AEGIS · SALLE DE REPOS',
  body:[signal.powered?String(signal.title||'Signal intérieur AEGIS'):'Écran en veille. Les émissions du refuge ne révèlent pas les chapitres à venir.'],
  buttons:[
   {id:'tv-power',label:signal.powered?'Éteindre la télé':'Allumer la télé',active:!!signal.powered,disabled:!tv,onSelect:acts.power},
   {id:'tv-station',label:'Changer de chaîne',disabled:!signal.powered,onSelect:acts.channel},
   {id:'tv-view',label:'Regarder l’écran',onSelect:acts.watch}
  ]};
}
export function robotWorkshopMenu(workshop,acts){
 const read=id=>workshop?.status(id)??{id,phase:'standby'};
 const callInUse=Object.keys(names).some(id=>read(id).phase!=='standby');
 const buttons=[];
 for(const id of Object.keys(names)){
  const s=read(id),phase=s.phase||'standby',active=phase!=='standby';
  buttons.push({id:'robot-'+id,label:(active?'Renvoyer ':'Appeler ')+names[id],sub:moods[id]+' · '+(ROBOT_PHASE[phase]||phase),
   active,disabled:!workshop||phase==='returning'||(phase==='standby'&&callInUse),
   onSelect:()=>active?acts.recall(id):acts.request(id)});
 }
 buttons.push({id:'robot-view',label:'Observer le quai',onSelect:acts.watch});
 return {title:'Atelier des robots',kicker:'AEGIS · MAINTENANCE',
  body:['Appelle un compagnon au poste de diagnostic. Un seul robot à la fois.'],buttons};
}
