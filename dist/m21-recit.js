// Interlude I, « Les Sables muets » : ce qui se dit, et quand. Module pur (bible V4 ; docs/pink-wars/INTERLUDE_1_SABLES_MUETS_2026-12-31.md).
// Le relais ne diffuse pas seulement les alertes d'ORDRE : il retient, depuis la Chute, tous les appels humains qui passent par le désert.
export const APPELS_RETENUS=214806;
export const NOMBRE='214 806';
const S='sphere',H='heros',J='jumeau',O='ORDRE',R='RADIO INTERCEPTÉE',N='CANAL LIBÉRÉ';
// Chaque scène : lignes [qui, texte, secondes]. `g` et `l` : version de GHJU (Gaby) et de LYLU (Cara) quand elle diffère.
const SCENES={
 depart:[[J,'Je te vois sur la carte. Continue, tu es dans l’axe.',4.2],[S,'Il y a une balise là-dessous. Je te guide : chaud, froid. Comme au jeu.',5]],
 coupure:[[J,'Plus tu avances, moins je t’entends. Fais attention à…',4.6],[S,'…',1.6],[S,'Ce n’est pas une panne. Le canal est ouvert. Quelque chose avale les mots.',5.4]],
 autocar:[[S,'Un autocar. Poste de nuit, seize novembre.',4],[H,'La nuit de la Chute.',2.6],[S,'Les sièges sont rangés. Ils pensaient rentrer.',4]],
 onze:[[S,'Des tôles, sur la dune. Quelqu’un a écrit en grand.',4.2],[H,'« On est onze. »',3],[S,'Ça se lit d’en haut. Personne n’est passé en haut.',4.4]],
 puits:[[S,'La cage est coincée. L’échelle tient. Je passe devant.',4.6]],
 mine:[[S,'Une mine. C’est mal rangé. J’aime bien.',4]],
 lampes:[[S,'Quatre-vingt-seize crochets. Il manque onze lampes. Et onze jetons.',5],[H,'Un jeton au tableau, c’est quelqu’un en bas.',4]],
 posteradio:[[S,'Je lui donne un peu de courant… Elle s’allume. Elle écoute. Elle appelle.',5],[S,'Et rien ne sort. Pourtant elle marche très bien.',4.4],[H,'Donc ce n’est pas elle qui se tait.',3.6]],
 tableau:[[H,'Neuf jours. « Appelé. Pas de réponse. »',4.4],[S,'Ils ont appelé tous les jours.',3.4],[H,'Et tout le monde dehors a cru qu’il n’y avait plus personne.',4.6]],
 sas:[[S,'De la roche. Et derrière, de l’acier tout neuf. Elle s’est installée chez eux.',5.4]],
 courant:[[S,'Le courant revient. Regarde toutes ces petites lumières.',4.4],[S,'Ce ne sont pas des voyants. Ce sont des tiroirs.',4.4]],
 ecoute:[[O,'Unités de terrain, confirmez convoi zéro-deux. Priorité au fret vers l’Anneau logistique.',5.6,'ORDRE · RADIO INTERCEPTÉE'],[S,'Attends. Sous ses ordres, il y a des gens.',4],[H,'Des gens ?',2],[S,NOMBRE+' appels reçus depuis la Chute. Transmis : aucun.',5.6],[S,'La file est aux archives. J’ai ouvert la porte.',4]],
 avantcoupure:[[S,'Pas encore. Il y a une file d’appels aux archives. Avant de couper, viens les entendre.',5.4]],
 messageG:[[S,'C’est qui, VEILLE-4 ?',3.4],[H,'Notre mère.',3.6],[S,'…',2],[S,'Je peux le porter ? Il est à vous. Mais je peux le porter.',5.6]],
 messageL:[[S,'C’est qui, VEILLE-4 ?',3.4],[H,'Notre mère.',3.6],[S,'Elle chantait ?',3.2],[H,'Pourquoi tu demandes ça ?',3.2],[S,'…Je ne sais pas.',3.4]],
 couper:[[O,'Ces appels n’avaient pas de réponse. Je leur ai épargné l’attente.',5.4,'ORDRE'],[H,'Tu leur as pris la réponse.',3.6]],
 libres:[[S,'Ils partent. Tous. Tu les entends ?',4],[S,'…Voilà. Le désert ne retient plus rien.',4.4],[S,'La porte haute est déverrouillée. Cinquième niveau.',4]],
 passage:[[S,'« Par le haut. » Ils sont montés par ici. Avant nous.',4.6]],
 marques:[[S,'De la craie. Une flèche tous les vingt pas. Et onze traits.',4.6],[H,'Ils se sont comptés. Ils étaient encore onze.',4]],
 lampesfin:[[S,'Onze lampes. Onze jetons.',3.6],[H,'Ils sont sortis.',3],[S,'Il y en a une qui brûle. Sept ans, pour une lampe, c’est long.',4.8],[H,'Quelqu’un revient la rallumer.',4]],
 appel:[[N,'…ici les serres, au-dessus de Vesper. On appelle tous les matins. Est-ce que quelqu’un nous entend ?',7,'LES SERRES DE VESPER · EN DIRECT','serres-1'],[S,'C’est maintenant. Ce n’est pas un enregistrement. C’est maintenant !',4.6]],
 reponse:[[H,'Ici AEGIS. On vous entend.',4],[N,'…Ils nous entendent. Ils nous entendent !',4,'LES SERRES DE VESPER · EN DIRECT','serres-2'],[J,'…à toi.',3],[H,'Quoi ?',2],[J,'Fais attention à toi. Je te le dis depuis des heures.',4.4],[S,'On a le plan de NOX. Il va parler. Beaucoup.',4],[H,'Tant mieux.',3]],
};
export const SCENE_IDS=Object.freeze(Object.keys(SCENES));
export function noms(hero){const l=hero==='lylu';return {sphere:l?'Cara':'Gaby',heros:l?'LYLU':'GHJU',jumeau:l?'GHJU':'LYLU'};}
export function scene(id,hero){
 const l=SCENES[id];if(!l)throw Error('Scène inconnue : '+id);const n=noms(hero);
 return l.map(([qui,texte,duree,nom,voix])=>({qui,nom:nom||n[qui]||qui,texte,duree,...(voix&&{voix})}));
}
export const sceneMessage=hero=>hero==='lylu'?'messageL':'messageG';
// La file des appels retenus, telle que le terminal des archives la montre. Le dernier est le leur : il s'affiche seul.
export const FILE_APPELS=Object.freeze([
 {recu:'16/11/2189 · 23 h 41',de:'CABINE 114 · CEINTURE SUD',a:'DOMICILE',texte:'« C’est moi. Les trains sont arrêtés. Ne m’attendez pas pour manger, je rentre à pied. »'},
 {recu:'17/11/2189 · 00 h 12',de:'POSTE DE NUIT · MINE DES SABLES',a:'SURFACE',texte:'« La cage ne répond plus. On est onze. On a de l’air. Prévenez les familles que ça va. »'},
 {recu:'17/11/2189 · 01 h 35',de:'HÔPITAL DES TERRASSES',a:'TOUTES UNITÉS',texte:'« Il nous reste un groupe électrogène et quarante-deux personnes. Une ambulance, n’importe laquelle. »'},
 {recu:'02/03/2191 · 19 h 00',de:'INDICATIF INCONNU',a:'INDICATIF INCONNU',texte:'« Joyeux anniversaire, mon grand. Je t’appelle tous les ans. Si tu entends, ne réponds pas : je saurai. »'},
 {recu:'CE MATIN · 06 h 00',de:'LES SERRES · VESPER',a:'QUICONQUE',texte:'« On est au-dessus de la ville. On a de l’eau et de la terre. On appelle tous les matins. »'},
 {recu:'17/11/2189 · 05 h 02',de:'LYLU ET GHJU · POSTE ORME',a:'VEILLE-4',texte:'« Ne prends pas le réseau principal. Retrouve les anciens relais. »',leur:true},
]);
// Les onze, jour après jour : une voix libérée à chaque étage du colimaçon.
export const VOIX_ETAGES=Object.freeze([
 {etage:1,jour:'17 NOVEMBRE 2189',fichier:'onze-1',texte:'« Ici le poste de nuit. On est onze, personne n’est blessé. On attend la cage. »',duree:6.8},
 {etage:2,jour:'19 NOVEMBRE 2189',fichier:'onze-2',texte:'« Ici la mine des Sables. On partage les gamelles. Quelqu’un a chanté, c’était faux. »',duree:6.4},
 {etage:3,jour:'22 NOVEMBRE 2189',fichier:'onze-3',texte:'« On appelle toujours. Si vous ne pouvez pas venir, dites-le. On préfère savoir. »',duree:7.4},
 {etage:4,jour:'24 NOVEMBRE 2189',fichier:'onze-4',texte:'« Il reste deux jours d’eau. Dites à nos familles qu’on a bien travaillé. »',duree:6},
 {etage:5,jour:'25 NOVEMBRE 2189',fichier:'onze-5',texte:'« On a trouvé un passage. On sent de l’air. On remonte. »',duree:5.4},
]);
const ETAGES=[3.65,7.3,10.95,14.6];
/** Étage du noyau (1 à 5) d'après la hauteur des pieds. */
export function etageDe(y){let n=1;for(const h of ETAGES)if(y>=h-.35)n++;return n;}
/** File de répliques : une scène ne coupe jamais une autre, et chaque scène ne joue qu'une fois. */
export function createSablesRecit(hero,{vues=[],dire=()=>{},voix=()=>{}}={}){
 const vu=new Set(vues),file=[];let fin=-1,etage=0,temps=0;
 const pousser=L=>file.push(...L);
 const jouer=(id,{urgent=false}={})=>{if(vu.has(id))return false;vu.add(id);if(urgent){file.length=0;fin=-1;}pousser(scene(id,hero));return true;};
 return {
  jouer,vu:id=>vu.has(id),get vues(){return [...vu];},get occupe(){return file.length>0||temps<fin;},
  /** Une réplique de jeu a pris la parole : la suite attend qu'elle ait fini. */
  ceder(jusqua){fin=Math.max(fin,jusqua);},
  vider(){file.length=0;fin=-1;},
  tick(t){temps=t;if(t<fin||!file.length)return null;const l=file.shift();fin=t+l.duree;dire(l);if(l.voix)voix(l.voix);return l;},
  /** Montée après la coupure : une voix par étage, sans jamais en sauter ni en répéter. */
  monter(y){const n=etageDe(y);if(n<=etage||etage>=5||file.length>1)return null;const v=VOIX_ETAGES[etage++];
   pousser([{qui:N,nom:'APPEL LIBÉRÉ · '+v.jour,texte:v.texte,duree:v.duree,voix:v.fichier}]);if(v.etage===5)jouer('passage');return v;},
  get etage(){return etage;},set etage(n){etage=n;},
 };
}
