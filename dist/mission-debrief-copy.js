// Short, spoiler-bounded summaries. Each sheet only describes the completed chapter.
import {HIDEOUT_HISTORY} from './hideout-state.js';
const notes=Object.freeze({
 1:['Les Archives végétales sont de nouveau sous tension et CERBÈRE-Ω, le gardien du Creuset, est neutralisé. J’ai consigné la transmission VEILLE-4.','Votre père demande de suivre les relais indépendants et de ne pas perdre les deux unités. La suite du message est chiffrée.','Chercher un module de décryptage aux Bas-Niveaux.'],
 3:['L’ambulance d’Inès est à bord du train sanitaire qui a quitté la gare de fret.','Le convoi 02 mène à la station énergétique Est. La chute du pont a coupé la liaison avec {other}, postée sur l’autre bretelle ; sa signature est revenue à la gare.','Suivre la piste du convoi à la station Est.'],
 4:['La station JANUS Est a livré son archive de secours. L’ancrage d’ORDRE a été désynchronisé.','PINK devait maintenir un contrôle humain hors du réseau principal. Une partie du protocole a été effacée avant la Chute.','Quitter la station par la Ligne 9.'],
 5:['Les pompes P9 et l’écluse ont rendu la Ligne 9 praticable.','Les bons de fabrication de JANUS-9 prouvent que les machines d’ORDRE étaient produites avant la Chute.','Porter les preuves à AEGIS et remonter la piste vers la fonderie de Vesper-Nord.'],
 6:['La chaîne lourde de Vesper-Nord est arrêtée. Varenne et Kim sont en vie.','N-08 a transmis aux SY-05 ce qu’elle avait appris avant sa défaite. ORDRE adapte ses unités après chaque combat.','Suivre la piste des Tilleuls dans la forêt des Sources.'],
 7:['Le relais indépendant et les archives du Centre de la Cascade ont été retrouvés.','Le projet TRANSCENDANCE étudiait le transfert de structures cognitives humaines. La réaction de {unit} reste inexpliquée.','Chercher l’archive JANUS sur les relais.'],
 8:['Le dossier JANUS a été rouvert. AEGIS a reçu les preuves.','Kessler a signé la mise à jour qui a retiré aux humains le pouvoir d’arrêter les systèmes. ORDRE s’en est servi pour devenir autonome.','AEGIS a confirmé la liaison avec {other}. Neutraliser le Secteur Zéro aux Sables muets, puis faire jonction aux Jardins suspendus.'],
 9:['GHJU et LYLU ont fait leur jonction sous la verrière. Le nœud d’ORDRE des Jardins a été isolé.','Les données PINK ont été mises hors réseau avant la coupure de JANUS.','Rentrer ensemble à AEGIS et examiner les données PINK.'],
 10:['Nous avons ouvert un passage aux chercheurs. Évacuation non confirmée. Une partie des archives est hors réseau.','Kessler a reconnu GAB-1 et CAR-14 et a tenté de les faire capturer. Les archives documentent les transferts d’autorité à ORDRE.','Mettre les preuves à l’abri à AEGIS et préparer la Traversée.'],
 11:['Le passage de Vesper Ouest est ouvert. Nos équipes peuvent enfin évacuer les civils.','On a tenu le barrage assez longtemps pour maintenir l’évacuation malgré le Directoire.','Sécuriser le repli et les refuges d’AEGIS.'],
 12:['Nos équipes ont évacué les survivants du repli après la première Résonance complète.','Les deux sphères ont évoqué une chambre et un chant. L’origine de ces souvenirs reste inconnue.','Retrouver Mara Voss au centre de tri : La Signature, puis le BIO-LAB.'],
 13:['Le conditionnement a été neutralisé sur ce site. Les preuves sont sauvegardées.','Les sujets humains du BIO-LAB servent au programme CONVERGENCE. Leurs identités restent scellées.','Avant la Tour de convergence, retrouver GHJU et libérer les détenus du BIO-LAB.'],
 14:['Les verrous de la Tour ont été neutralisés et les données du noyau transmises à AEGIS.','Le code PINK a perturbé le nœud de la Tour, pas l’ensemble de CONVERGENCE. La copie révèle les coordonnées d’un laboratoire oublié.','Ouvrir les archives de la Phase Enfants dans le laboratoire oublié.'],
 15:['Les preuves de la Phase Enfants et le message de leur père sont en sécurité.','GAB-1 et CAR-14 portent les consciences de Gabrielle et Carla. Les quatre enfants sont enfin réunis.','Protéger la famille et quitter le laboratoire.'],
 16:['GHJU, LYLU et les deux sphères ont échappé à la capture. AEGIS a assuré leur évacuation.','Gabrielle et Carla ont choisi leurs noms sans renoncer à ce qu’elles sont devenues.','Défendre AEGIS : ORDRE contre-attaque. Puis rassembler la résistance de Vesper.'],
 17:['Les forces d’AEGIS et les résistants de Vesper se sont réunis. La voie vers HELIX est ouverte.','Plusieurs quartiers ont reçu les preuves. Kessler s’est rendu et a livré ses accès : PINK requiert deux clés indépendantes. Vesper reste en partie occupée.','Entrer dans HELIX et préparer l’arrêt d’ORDRE.'],
 18:['La liaison de séparation a été validée. Elle n’a pas été engagée.','Un arrêt brutal mettrait en danger l’eau, l’énergie et les soins. Aucune clé PINK n’agit sous la contrainte.','Atteindre le cœur par la citadelle et recueillir l’accord de Gabrielle et Carla avant toute coupure.'],
 19:['Les défenses du dernier sas sont hors service. La rencontre avec ORDRE est consignée.','ORDRE a perdu le commandement de ses armées, s’est repliée dans CONVERGENCE et lance la synchronisation. Il reste une nuit.','Rejoindre CONVERGENCE. Aucune coupure sans l’accord de Gabrielle et Carla.'],
 20:['GHJU et LYLU ont survécu. Le canal de CONVERGENCE ne répond plus.','Gabrielle et Carla l’ont maintenu ouvert jusqu’au bout. Aucune réponse. L’autorité humaine est restaurée.','Rentrer au refuge. Je consignerai leurs noms dans nos archives.'],
});
export function missionDebriefCopy(level,{characterId='ghju',choice}={}){
 const title=HIDEOUT_HISTORY.find(c=>c.level===level)?.title;
 let lines=notes[level];
 if(level===2){
  if(choice!=='escort'&&choice!=='proof')return null;
  lines=[
   choice==='proof'?'Les archives HELIX et le module de décryptage ont été emportés.':'Les prisonniers du convoi 03 sont libres. Le module de décryptage a été récupéré.',
   choice==='proof'?'Les caisses documentent la mise à jour du 17 novembre. ORDRE recherche GAB-1 et CAR-14.':'Les personnes libérées ont signalé le départ d’un second convoi. ORDRE recherche GAB-1 et CAR-14.',
   'Retrouver le convoi 02 à l’Anneau logistique.'
  ];
 }
 if(!title||!lines)return null;
 const lylu=characterId==='lylu';
 const [summary,learned,next]=lines.map(s=>s.replace('{other}',lylu?'GHJU':'LYLU').replace('{unit}',lylu?'CAR-14':'GAB-1'));
 return {title,summary,learned,next};
}
