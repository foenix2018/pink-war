// Fictional local radio traffic, strictly gated by completed Gold Master chapters.
// No network or personal data. Radio duty shares the existing dispatch furniture.
export const RADIO_ROOM='resistance-office';
export const RADIO_OPERATORS=Object.freeze([
 Object.freeze({id:'radio-duty-a',x:-9.89,y:-4.6,z:47.25,yaw:0}),
 Object.freeze({id:'radio-duty-b',x:-8.07,y:-4.6,z:47.25,yaw:0}),
]);
export const RADIO_NOX_POINT=Object.freeze({x:-11.35,y:-4.6,z:46.05,elevation:-4.6});
export const RADIO_NEAR_POINT=Object.freeze({x:-8.98,y:-4.6,z:45.7});
const reports=[
 {id:'local',after:0,tag:'VIE DU REFUGE',sender:'AEGIS · permanence',lines:['Les réserves d’eau sont contrôlées. Le réfectoire demande des filtres neufs.','Bien reçu. Le registre de maintenance a été mis à jour.']},
 {id:'search',after:1,tag:'GUERRE',sender:'AEGIS · équipe de retour',lines:['La caserne 07 a répondu. Les équipes recensent les civils évacués.','Reçu. On prépare des couvertures et une place à l’infirmerie.']},
 {id:'bas',after:2,tag:'BESOINS',sender:'Bas-Niveaux · relais civil',lines:['Quelques familles sont sorties. Nous manquons de médicaments et d’eau potable.','Reçu. Nous inscrivons ces besoins au registre AEGIS.']},
 {id:'convoi',after:3,tag:'AVANCÉE',sender:'Équipe du convoi',lines:['Les prisonniers libérés sont arrivés au point d’accueil.','Les équipes du forum récupèrent leurs témoignages.']},
 {id:'forge',after:6,tag:'BESOINS',sender:'AEGIS · techniciens',lines:['Le matériel récupéré est au tri. L’atelier demande des composants pour les réparations.','Reçu. Les pièces réutilisables seront enregistrées.']},
 {id:'serres',after:9,tag:'VIE DES REFUGES',sender:'Serres de Vesper · relais civil',lines:['Les familles des jardins suspendus nous transmettent leurs besoins en semences.','Bien reçu. Nous gardons une place pour les nouveaux arrivants.']},
 {id:'epars',after:11,tag:'VIE DES REFUGES',sender:'Épars · liaison communautaire',lines:['Nous avons repris les échanges entre communautés. L’eau et les soins restent prioritaires.','Merci. Le bureau de veille garde le canal ouvert.']},
 {id:'veille',after:12,tag:'GUERRE',sender:'AEGIS · équipes de soutien',lines:['Les équipes rentrent. Plusieurs familles doivent encore être installées.','Les services du refuge se tiennent prêts à les accueillir.']},
 {id:'union',after:17,tag:'AVANCÉE',sender:'AEGIS · communautés partenaires',lines:['Les communautés et les repentis du Directoire travaillent ensemble.','Reçu. Priorité aux évacuations et aux soins.']},
 {id:'aube',after:20,tag:'RECONSTRUCTION',sender:'Vesper · services civils',lines:['Les transports et les services civils reprennent progressivement.','Bien reçu. Nous garderons les liaisons ouvertes.']},
];
const labels=['VIE DU REFUGE','AVANCÉE','GUERRE','BESOINS','VIE DES REFUGES','RECONSTRUCTION'];
export function radioReports(completed=[]){
 const done=new Set(completed.map(Number));
 return reports.filter(r=>r.after===0||done.has(r.after)).map(r=>({...r,lines:[...r.lines]}));
}
export function radioCurrent(completed=[],time=0){
 const available=radioReports(completed),i=Math.floor(Math.max(0,Number(time)||0)/26)%available.length;
 return available[i];
}
export function radioSession(completed,time,nox){
 const list=radioReports(completed),current=radioCurrent(completed,time);
 return {current,available:list.length,channels:[...new Set(list.map(r=>r.tag))].sort((a,b)=>labels.indexOf(a)-labels.indexOf(b)),nox};
}
export function radioNear(p,r=4){
 return !!p&&Math.abs((p.elevation??p.y??0)-RADIO_NEAR_POINT.y)<1.1&&Math.hypot(p.x-RADIO_NEAR_POINT.x,p.z-RADIO_NEAR_POINT.z)<r;
}
