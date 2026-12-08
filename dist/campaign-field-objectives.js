// Named replacements only. IDs, unlocks, enemy groups and checkpoint order remain authoritative.
const item=(title,form='module')=>({mode:'item',title,form});
const doc=(title,lines)=>({mode:'document',title,lines});
const approach={mode:'approach'};
const field=new Map(Object.entries({
 3:{kit:item('Prendre les kits de réanimation','medical'),verin:item('Prendre le vérin hydraulique','hydraulic'),cellules:item('Prendre les cellules d’énergie','cells')},
 4:{poste:item('Prendre le badge du poste de garde','badge')},
 6:{cle:item('Prendre la clé de chantier','key')},
 8:{badge:item('Prendre le badge de contrôle','badge'),extraction:doc('Lire les archives HELIX',['Consulter les dossiers HELIX avant de transmettre les preuves à AEGIS. Les registres relient JANUS au programme de continuité.'])},
 9:{research:doc('Lire le dossier de recherche PINK',['Les relevés PINK sont conservés dans le complexe. Le pavillon de surveillance protège la voie qui monte vers les serres.']),meeting:approach},
 10:{kessler:approach,archives:doc('Lire les archives HELIX',['L’autorisation de Kessler doit être rapprochée du journal de déploiement de JANUS. Garder les pièces intactes pour AEGIS.'])},
 13:{
  'security-data':item('Prendre le support des codes d’accès'),
  'bio-scan':doc('Lire les fiches des cuves PINK',['Les cuves sont référencées par numéro. Plusieurs fiches portent un renvoi vers l’unité de transfert neural.']),
  'research-data':doc('Lire le protocole neural',['Le protocole sépare le support biologique de la conscience. Les registres sources sont conservés aux archives PINK.']),
  'archive-backup':item('Prendre le support de sauvegarde PINK'),
  'truth-data':item('Mettre à l’abri le support des consciences')
 },
 14:{
  badge:item('Prendre les habilitations de recherche','badge'),
  'lab-scan':doc('Lire les relevés des interfaces neurales',['Les interfaces de la tour relient les signaux humains au système CONVERGENCE. Le palier supérieur reste isolé par trois terminaux.']),
  data:item('Prendre le module des données de transition'),
  'data-copy':doc('Lire le registre humain / IA',['Le registre distingue les sources humaines et les modules d’IA. Conserver cette distinction dans la copie destinée à AEGIS.'])
 },
 15:{
  'lab-scan':doc('Lire les fiches des bio-expériences',['Le bloc B2 conserve les relevés préparatoires. Le protocole intégral est classé aux archives sous Phase Enfants.']),
  'archive-copy':item('Prendre le support du protocole Phase Enfants'),
  'archive-decode':doc('Lire le rapport sur les transferts de conscience',['Les registres des quatre caissons constituent le seul recoupement complet des transferts. Les deux derniers dossiers restent scellés.']),
  'pod-a':doc('Lire le registre LISANDRU',['Registre du caisson LISANDRU. La fiche de suivi appartient au dossier commun des quatre caissons.']),
  'pod-b':doc('Lire le registre GHJULIA',['Registre du caisson GHJULIA. Vérifier les deux dossiers scellés avant de rapprocher les identités.']),
  'pod-c':doc('Lire le registre scellé 03',['Registre 03. Le rapprochement avec l’archive familiale est nécessaire pour confirmer l’identité.']),
  'pod-d':doc('Lire le registre scellé 04',['Registre 04. L’archive familiale contient le dernier recoupement.']),
  data:item('Prendre le support des données complètes')
 },
 16:{
  'memory-log':doc('Lire le carnet des souvenirs',['Les quatre enfants partageaient une maison, des jeux et des disputes. Ce carnet complète les fragments conservés par Gabrielle et Carla.']),
  scan:doc('Lire les dossiers de transfert',['Les dossiers distinguent les transferts enregistrés et les corps restés dans les caissons. Ni l’un ni l’autre ne suffit à conclure à un retour biologique.']),
  diagnosis:doc('Lire le diagnostic médical',['Les données disponibles ne permettent pas un retour biologique. Demander à Gabrielle et à Carla ce qu’elles veulent faire de cette information.'])
 },
 17:{'s1-1':item('Prendre la caisse de ravitaillement','crate')},
 20:{'s4-1':item('Prendre le module de sauvegarde des souvenirs')},
 18:{
  's1-1':doc('Lire les ordres initiaux de JANUS',['Les ordres sont datés d’avant la Chute. Les signatures d’autorité permettent de recouper qui a validé leur mise en œuvre.']),
  's2-1':item('Prendre le support signé de JANUS')
 }
}).map(([n,defs])=>[Number(n),defs]));
export function campaignFieldObjective(chapter,id){return field.get(Number(chapter))?.[id]??null;}
export function campaignFieldDocument(chapter,id){
 const o=campaignFieldObjective(chapter,id);
 return o?.mode==='document'?{stamp:'DOSSIER DE TERRAIN · '+String(chapter).padStart(2,'0'),title:o.title.replace(/^Lire /,'').replace(/^./,s=>s.toUpperCase()),lines:o.lines,footer:'Pièce consultée sur place.'}:null;
}
export function annotateField(chapter,it){
 const o=campaignFieldObjective(chapter,it.id);
 if(!o)return it;
 return {...it,fieldMode:o.mode,fieldForm:o.form,...(o.title?{label:o.title,hint:it.hint&&it.hint!==it.label?it.hint:o.title}:{})};
}
