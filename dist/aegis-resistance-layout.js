// Service rooms are cut into the same bank at courtyard level.
export const RESISTANCE_BANK=Object.freeze({left:-26.85,right:19.875,court:37,front:43.1,back:51.2});
export const REFUGE_SUN_DIRECTION=Object.freeze([.58,13,1.34]);
export const COURTYARD_SHAFT=Object.freeze({x:0,z:29.7,treeFloor:-4.6,throat:8.7,lip:19.8,radius:3.2,skyRadius:4.65});
export const RESISTANCE_ROOMS=Object.freeze([
 {id:'resistance-school',name:'École du refuge',action:'Lire le cahier de classe',left:-26.85,right:-14.8,x:-20.75,approach:[-20.12,46.21],
  copy:'Les jeunes du refuge apprennent à lire un plan, reconnaître le signal d’évacuation et préparer une trousse de secours. Les cours reprennent au prochain changement d’équipe.',
  props:[['blackboard',-20.75,50.89,6.1,.16,2.77],['teacher',-18.65,48.91,2.15,.81,1.08],
   ...[-24.55,-21.65,-18.75].flatMap(x=>[45.25,47.02].map(z=>['student',x,z,1.42,1.08,.94]))]},
 {id:'resistance-office',name:'Bureau AEGIS',action:'Consulter le registre de veille',left:-14.8,right:-3.25,x:-8.98,approach:[-8.98,47.20],
  copy:'Ce bureau tient le registre des résidents, des sorties et des secours. Les équipes de terrain déposent leurs comptes rendus ici avant de les confier aux archives.',
  props:[['dispatch',-8.98,48.45,3.8,1.04,1.53],['files',-13.92,48.73,.65,2.05,2.15],['map',-8.98,50.90,6.5,.15,2.61]]},
 {id:'resistance-archives',name:'Archives de la Résistance',action:'Lire l’inventaire',left:-3.25,right:8,x:2.26,approach:[2.60,47.27],
  copy:'Les papiers d’AEGIS 07, les listes d’évacués et les témoignages recueillis après la Chute sont conservés ici. La bibliothèque donne accès aux récits des missions déjà terminées.',
  props:[['rack',.01,50.55,3.1,.72,2.36],['rack',4.81,50.55,3.1,.72,2.36],['reading',2.60,48.52,2.15,.94,.87],['files',7.17,47.65,.65,2.0,2.15]]},
 {id:'resistance-maintenance',name:'Atelier de survie',action:'Lire le carnet de maintenance',left:8,right:19.875,x:14.1,approach:[12.15,49.11],
  copy:'L’équipe entretient les filtres à eau, les pompes et la ventilation de l’abri. Les pièces réutilisables sont réparées ici avant de retourner dans les réserves.',
  props:[['water',17.42,49.12,3.06,2.58,2.85],['repair',12.15,50.39,3.5,1.0,1.82],['files',9.01,47.6,.65,2.04,2.15]]},
].map(r=>Object.freeze(r)));
