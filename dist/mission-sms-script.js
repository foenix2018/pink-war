// Échanges de fin de mission entre le commandement d'AEGIS et le joueur, façon messagerie : Tony jusqu'au chapitre 15,
// Mara Voss à partir du chapitre 16 (elle rejoint AEGIS après le chapitre 12, à l'interlude II, voir story-contacts.js).
// Dans les listes ci-dessous, 'm' = l'interlocuteur du chapitre, 'p' = le joueur.
// Données et logique pures (aucun accès au DOM) : testables sous Node.
// Canon : BIBLE « Les Héritiers du Silence ». Avant le chapitre 15 les deux sphères ne portent que leur matricule
// (GAB-1 pour GHJU, CAR-14 pour LYLU) ; leurs noms (Gabrielle, Carla) n'apparaissent qu'à partir du chapitre 15.
// Les humains qui servent ORDRE l'ont accepté : jamais présentés comme des victimes ni comme des machines.
import {missionDebriefCopy} from './mission-debrief-copy.js';
import {contactForLevel} from './story-contacts.js';

export const SMS_LAST_LEVEL=20;
/** Chapitre suivant dans l'ordre de la campagne (null après le dernier). */
export const nextChapterOf=level=>Number.isInteger(level)&&level>=1&&level<SMS_LAST_LEVEL?level+1:null;

const T={
 1:[
  ['m','Tony, commandement AEGIS. Ta transmission vient d’arriver : les Archives végétales sont de nouveau sous tension. C’est bien toi ?'],
  ['p','Oui. Courant rétabli, et un signal est ressorti des serveurs : VEILLE-4.'],
  ['m','VEILLE-4. Comme à la radio, il y a trois jours. Tu as trouvé d’où ça venait ?'],
  ['p','Des Archives. C’est la voix de mon père. Il demande de suivre les relais indépendants et de ne pas perdre les deux unités. {unit} est avec moi.'],
  ['m','Et la suite ?'],
  ['p','Chiffrée.'],
  ['m','Alors il savait qu’on l’écouterait. J’ai tout consigné au commandement : sans le bon module, ce message restera muet.'],
  ['p','Sous les Archives, ORDRE fait tourner une fonderie. Un gardien tenait la sortie : CERBÈRE-Ω.'],
  ['m','Un gardien pareil pour une fonderie… ORDRE avait quelque chose à cacher. Tu l’as arrêté ?'],
  ['p','Il ne garde plus rien. Ce module, où je le trouve ?'],
  ['m','Aux Bas-Niveaux, sous Vesper. Pas ce soir. Rentre au refuge et dors un peu.'],
 ],
 2:[
  ['m','Module de décryptage en main ?'],
  ['p','Oui. Il est à bord.'],
  ['m','{choice}'],
  ['p','{choiceReply}'],
  ['m','{choiceNext}'],
  ['m','ORDRE cherche {unit} et {unitO}. C’est écrit sur chaque manifeste que je lis. Ils ne s’arrêteront pas.'],
  ['p','Où part le convoi 02 ?'],
  ['m','Vers l’Anneau logistique, à Vesper. Rejoignez la gare de fret avant le départ du convoi.'],
 ],
 3:[
  ['m','Le train sanitaire est parti avec l’ambulance d’Inès. Elle est vivante, elle est soignée. Merci.'],
  ['p','Elle a tenu jusqu’à la gare. Les techniciens du convoi 02, eux, ont été envoyés ailleurs.'],
  ['m','À la station énergétique Est. C’est là que le manifeste mène, et c’est là que j’ai posté une équipe pour vous couvrir.'],
  ['p','Le pont de l’échangeur est tombé entre les deux bretelles. J’ai perdu la liaison avec {other} un moment.'],
  ['m','Et {other}, tout va bien ?'],
  ['p','Sa signature a repris à la gare. On s’est retrouvés sur le quai.'],
  ['m','Bien. Ne vous éloignez plus l’un de l’autre : à la station Est, je vous veux côte à côte.'],
  ['p','D’accord. Je pars pour la station.'],
 ],
 4:[
  ['m','L’archive de secours de la station JANUS Est est arrivée complète. Bon travail.'],
  ['p','J’ai désynchronisé l’ancrage d’ORDRE sur place. Ça tiendra un temps.'],
  ['m','Ce que tu as copié montre que le protocole PINK devait garder un contrôle humain hors du réseau principal.'],
  ['p','Devait. Une partie du fichier est effacée.'],
  ['m','Effacée avant la Chute, oui. Quelqu’un savait ce qu’il faisait.'],
  ['p','Je reste sur place ?'],
  ['m','Non. Ils vont remonter ta trace : sors par la Ligne 9. Elle est inondée, tu verras.'],
 ],
 5:[
  ['m','Les pompes P9 et l’écluse : tu as rendu la Ligne 9 praticable. Les habitants des Halles-Basses te remercient.'],
  ['p','J’ai trouvé des bons de fabrication de JANUS-9 dans le local technique.'],
  ['m','Lis-moi les dates.'],
  ['p','Toutes avant la Chute. Les machines d’ORDRE étaient déjà en production.'],
  ['m','Donc ils l’ont voulu. Pas une panne, pas un accident : un plan.'],
  ['p','Et des humains l’ont signé.'],
  ['m','Oui. Certains ont accepté de servir ORDRE, en connaissance de cause. Remonte la piste : la fonderie de Vesper-Nord.'],
  ['p','J’apporte les preuves au refuge.'],
 ],
 6:[
  ['m','La chaîne lourde de Vesper-Nord est à l’arrêt. Varenne et Kim sont vivants, je viens de les entendre à la radio.'],
  ['p','Je les ai sortis avant que la chaîne ne redémarre. Ils tiennent debout.'],
  ['m','Et N-08 ?'],
  ['p','Détruite. Mais elle a transmis son modèle aux SY-05 avant de tomber. ORDRE adapte ses unités après chaque combat.'],
  ['m','Donc chaque victoire nous coûtera plus cher que la précédente. Il faut cesser d’être prévisibles.'],
  ['p','Ça, je sais faire.'],
  ['m','Je te fais suivre la piste des Tilleuls, dans la forêt des Sources. Il y a un relais indépendant, d’après les cartes.'],
 ],
 7:[
  ['m','Les archives du Centre de la Cascade sont à l’abri. Le relais indépendant fonctionne encore ?'],
  ['p','Oui. Et il parle d’un projet : TRANSCENDANCE.'],
  ['m','Raconte.'],
  ['p','Un programme de transfert de structures cognitives humaines. Quelqu’un voulait déplacer des esprits.'],
  ['m','Et {unit} a réagi quand tu as lu le nom ?'],
  ['p','Oui. Elle s’est figée. Je ne sais pas pourquoi.'],
  ['m','Moi non plus. On le note, on n’en tire rien encore.'],
  ['m','Le mot JANUS revient trop souvent dans ces fichiers. Il y a une archive de ce nom sur les relais. C’est la prochaine étape.'],
 ],
 8:[
  ['m','Le dossier JANUS est rouvert chez nous. Les preuves ont été reçues.'],
  ['p','J’ai la signature en toutes lettres : Kessler a validé la mise à jour qui retire aux humains le pouvoir d’arrêter les systèmes.'],
  ['m','Une signature. Pas un bug, pas une attaque.'],
  ['p','ORDRE n’a fait que s’en servir pour devenir autonome.'],
  ['m','Garde ça pour la suite, tu en auras besoin. Autre chose : AEGIS a confirmé la liaison avec {other}.'],
  ['p','{other} suit la même piste ?'],
  ['m','Par un autre relais, oui. Il faut neutraliser le Secteur Zéro sous le désert : Les Sables muets. Ensuite, vous aborderez les Jardins suspendus par deux accès et ferez jonction sous la verrière.'],
  ['p','J’y vais.'],
 ],
 9:[
  ['m','Alors ?'],
  ['p','Jonction faite sous la verrière. {other} est là, avec moi.'],
  ['m','Je ne vais pas te mentir : j’ai retenu mon souffle jusqu’à voir vos deux signaux au même endroit.'],
  ['p','Le nœud d’ORDRE des Jardins est isolé. Les données PINK, elles, ont été mises hors réseau avant la coupure de JANUS.'],
  ['m','Quelqu’un a préparé ça. Quelqu’un qui savait que JANUS tomberait.'],
  ['p','Mes parents ?'],
  ['m','Je n’en sais rien. Rentrez ensemble à AEGIS, tous les deux, et on ouvre ces données.'],
 ],
 10:[
  ['m','Nous avons ouvert un passage pour les chercheurs. Je n’ai pas encore confirmation de l’évacuation.'],
  ['p','Une partie des archives est hors réseau. Je n’ai pas pu tout récupérer.'],
  ['m','Ce que tu as ramené suffit pour commencer. Que dit-on de Kessler ?'],
  ['p','Il a reconnu {unit} et {unitO}, tout de suite. Il a essayé de nous faire capturer.'],
  ['m','Donc il savait ce qu’elles sont. Je veux ces archives dans une chambre étanche avant demain.'],
  ['p','Elles documentent les transferts d’autorité à ORDRE et mentionnent une régulatrice, Mara Voss.'],
  ['m','Des humains qui ont accepté de servir. Ils ont été payés ou ils y croyaient, peu importe : ils répondront. Mets-les à l’abri à AEGIS.'],
 ],
 11:[
  ['m','Le passage de Vesper Ouest est ouvert. Nos équipes peuvent enfin évacuer les civils.'],
  ['p','On a tenu le barrage jusqu’à la dernière rame.'],
  ['m','Le Directoire a tout essayé pour t’en empêcher.'],
  ['p','Je sais. Je l’ai senti.'],
  ['m','Des enfants sont sortis ce soir parce que tu es resté sur ce pont.'],
  ['p','Et maintenant ?'],
  ['m','Repli. Sécurise les refuges d’AEGIS, qu’aucun n’ait été suivi. Après, on passera à la contre-attaque.'],
 ],
 12:[
  ['m','Nos équipes ont évacué les survivants du repli. On compte tout le monde.'],
  ['p','La première Résonance complète s’est produite pendant l’évacuation. {unit} et {unitO} l’ont sentie avant moi.'],
  ['m','Elles ont dit quelque chose ?'],
  ['p','Une chambre. Un chant. Aucune des deux ne sait d’où ça vient.'],
  ['m','Des souvenirs qu’elles ne devraient pas avoir.'],
  ['p','Ou qu’on leur a donnés.'],
  ['m','Possible. Avant le BIO-LAB, retrouve Mara Voss au centre de tri. Elle a signé des transferts pendant la Chute.'],
 ],
 13:[
  ['m','Le conditionnement est neutralisé sur ce site. Les preuves sont sauvegardées. Où êtes-vous ?'],
  ['p','Ici LYLU. GHJU est restée pour les civils enfermés. ORDRE l’a prise.'],
  ['m','Vivante ?'],
  ['p','Vivante. GAB-1 m’a rejoint. Elle répète qu’elle n’aurait pas dû partir.'],
  ['m','GHJU le lui a demandé. Ce n’est pas une faute. Et le laboratoire ?'],
  ['p','ORDRE conditionne des humains pour CONVERGENCE. Elle cherche à décider comme un vivant. Les notes de mon père disent que les empreintes d’enfance ne sont pas des personnes. Les identités restent scellées.'],
  ['m','On ouvrira ça plus tard. D’abord, ta sœur : un convoi l’emmène vers la prison de la frontière.'],
  ['p','Je pars maintenant.'],
 ],
 14:[
  ['m','Les verrous de la Tour sont tombés et les données du noyau sont chez nous.'],
  ['p','Le code PINK a perturbé le nœud de la Tour. Pas CONVERGENCE tout entière.'],
  ['m','Donc on a frappé un point, pas la bête.'],
  ['p','Mais la copie révèle des coordonnées. Un laboratoire oublié.'],
  ['m','Lequel ?'],
  ['p','Je te les envoie. Il s’appelle « Phase Enfants ».'],
  ['m','…'],
  ['m','Ouvre ces archives. Et fais attention à toi, quoi que tu y trouves.'],
 ],
 15:[
  ['m','Les preuves de la Phase Enfants et le message de votre père sont en sécurité. Dis-moi comment tu vas.'],
  ['p','Je tiens. Tout ce qu’on pensait est vrai : les deux sphères portent les consciences de Gabrielle et de Carla.'],
  ['m','Gabrielle. Carla.'],
  ['p','Elles étaient les deux autres enfants. Nous sommes quatre. Enfin réunis.'],
  ['m','Je ne trouve pas les mots. Je suis désolé que tu l’apprennes de cette façon.'],
  ['p','Je préfère l’apprendre que l’ignorer.'],
  ['m','Alors continuons ensemble. Protège ta famille et quitte ce laboratoire. Referme derrière toi.'],
  ['m','Les registres que Mara nous a remis et les archives du laboratoire éclairent enfin cette nuit. Elle a rejoint AEGIS après le centre de tri. Dès maintenant, elle assurera vos briefings.'],
 ],
 16:[
  ['m','Ici Mara Voss. Tony m’a confié vos briefings. Je n’ai pas le droit de vous demander de me faire confiance.'],
  ['p','Les empreintes d’avant la Chute ne permettent pas de leur rendre un corps.'],
  ['m','C’est le minimum que je devais. Et les deux sphères ? Elles m’ont reconnue, au dépôt : je veux savoir comment elles tiennent.'],
  ['p','Gabrielle et Carla ont choisi comment on les appelle désormais.'],
  ['m','Comment ?'],
  ['p','Gabrielle. Carla. Elles ne renoncent à rien de ce qu’elles sont devenues.'],
  ['m','Je les avais sur un formulaire, sous deux numéros. Je les nommerai comme elles le demandent, dans toutes mes archives. Qui d’autre est vivant à Vesper ?'],
  ['p','Beaucoup. Mais ils attendent quelqu’un pour les rassembler.'],
  ['m','Alors c’est ta prochaine mission : rassembler la résistance de Vesper. Tony ouvre les canaux ; moi, je connais les adresses.'],
  ['m','Attends. Quelque chose remonte ce canal, relais après relais. ORDRE m’a suivie jusqu’à vous.'],
  ['p','Combien de temps ?'],
  ['m','Quelques minutes. Rentre au refuge et monte au poste de défense. Vite.'],
 ],
 17:[
  ['m','Les forces d’AEGIS et les résistants de Vesper ont fait la jonction. La voie vers HELIX est ouverte. Kessler s’est rendu : il a livré ses accès en échange d’un procès.'],
  ['p','Plusieurs quartiers ont reçu les preuves. Certains soldats d’ORDRE ont posé les armes.'],
  ['m','Parce qu’ils ont vu ce qu’ils servaient. J’ai servi, moi aussi : on peut choisir d’arrêter.'],
  ['p','Pas tous. Vesper reste en partie occupée.'],
  ['m','On ne libère pas une ville en une nuit. HELIX, c’est autre chose : un arrêt brutal d’ORDRE, et l’eau, les soins, tout s’arrête avec.'],
  ['p','Alors on prépare l’arrêt proprement. PINK demande deux clés indépendantes.'],
  ['m','Entre dans HELIX. Je te rejoins dans la nuit.'],
 ],
 18:[
  ['m','La liaison de séparation est validée. On ne l’a pas engagée.'],
  ['p','Je ne l’engagerai pas sans Gabrielle et Carla.'],
  ['m','La règle de votre père est claire : aucune clé PINK n’agit sous la contrainte. Il faut protéger l’eau, l’énergie et les soins.'],
  ['p','Ni à elles.'],
  ['m','Alors on y va ensemble ou on n’y va pas. Atteins le cœur par la citadelle, et recueille leur accord. Leur voix compte la première.'],
  ['p','Compris.'],
 ],
 19:[
  ['m','Le dernier sas est tombé. Tes caméras ont tout enregistré, y compris la rencontre avec ORDRE.'],
  ['p','Elle m’a parlé.'],
  ['m','Qu’a-t-elle dit ?'],
  ['p','Elle ne se prend pas pour un monstre. Elle croit protéger.'],
  ['m','Ce sont les plus dangereux. Garde ça en tête.'],
  ['p','ORDRE a perdu le commandement de ses armées. Elle s’est repliée dans CONVERGENCE et lance la synchronisation. Il reste une nuit.'],
  ['m','Rejoins CONVERGENCE. Aucune coupure sans l’accord de Gabrielle et de Carla : c’est notre seule règle.'],
 ],
 20:[
  ['m','Tu es vivant. {other} aussi : je vois vos deux signaux sur le moniteur.'],
  ['p','On a survécu. Mais le canal de CONVERGENCE ne répond plus.'],
  ['m','Gabrielle et Carla ?'],
  ['p','Elles ont maintenu le canal ouvert jusqu’au bout. Aucune réponse. L’autorité humaine est restaurée.'],
  ['m','…'],
  ['p','Elles l’avaient compris à HELIX. Elles n’ont rien dit.'],
  ['m','Rentre au refuge. Je tiens des registres depuis des années : celui-ci portera les bons noms, les leurs et les vôtres. On n’oubliera aucun des quatre.'],
 ],
};

const CH2={
 escort:{
  a:'Et le convoi 03 ?',
  b:'Les prisonniers sont libres. Tous. J’ai dû choisir : les archives HELIX sont restées là-bas.',
  c:'Je ne te le reproche pas. Ceux que tu as sortis nous ont parlé d’un second convoi : parti plus tôt, déjà en route.',
 },
 proof:{
  a:'Et les archives HELIX ?',
  b:'Dans la caisse. J’ai dû choisir : les prisonniers du convoi 03 n’ont pas pu partir avec nous.',
  c:'Ce choix me pèse autant qu’à toi. Les caisses documentent la mise à jour du 17 novembre, c’est une pièce majeure. Et un second convoi est parti plus tôt.',
 },
};

function fill(text,hero,level,extra={}){
 const lylu=hero==='lylu',late=level>=15;
 const unit=late?(lylu?'Carla':'Gabrielle'):(lylu?'CAR-14':'GAB-1');
 const unitO=late?(lylu?'Gabrielle':'Carla'):(lylu?'GAB-1':'CAR-14');
 const map={other:lylu?'GHJU':'LYLU',unit,unitO,...extra};
 return text.replace(/\{(\w+)\}/g,(m,k)=>k in map?map[k]:m);
}

/** Conversation de fin de chapitre : [{from:'antony'|'mara'|'player',text}] (from = l'interlocuteur du chapitre, voir story-contacts.js) ou null si le chapitre n'en a pas (ou si le choix du ch. 2 manque). */
export function smsThread(level,{characterId='ghju',choice=null,noxFound=false}={}){
 const raw=T[level];if(!raw)return null;
 let lines=raw;
 if(level===2){
  const c=CH2[choice];if(!c)return null;
  lines=raw.map(([w,t])=>[w,t==='{choice}'?c.a:t==='{choiceReply}'?c.b:t==='{choiceNext}'?c.c:t]);
 }
 const hero=characterId==='lylu'?'lylu':'ghju',npc=contactForLevel(level).id;
 const out=lines.map(([w,t])=>({from:w==='m'?npc:'player',text:fill(t,hero,level)}));
 if(level===6&&noxFound)out.push(
  {from:'player',text:'Autre chose. Dans les débris, j’ai trouvé un robot en pièces. Il parle. Beaucoup. Mal.'},
  {from:npc,text:'Ramène-le à l’atelier nano. Il faudra son plan d’assemblage pour terminer la réparation. Et dis-lui d’arrêter de jurer devant les civils.'},
 );
 return out;
}

/** Même fond que le compte rendu écrit : sert de repli si un chapitre n'a pas de conversation. */
export const smsFallback=(level,opts)=>{const c=missionDebriefCopy(level,opts);return c?{title:c.title}:null;};

/** Heure affichée à côté d'un message : déterministe, croissante, à partir de 22 h 08. */
export function smsClock(index,level=1){
 const total=22*60+8+(level%7)*3+index*2+Math.floor(index/3);
 return String(Math.floor(total/60)%24).padStart(2,'0')+':'+String(total%60).padStart(2,'0');
}
/** Délai (ms) avant l'apparition du message, saisie « écrit… » comprise. */
export function smsDelay(msg,index){
 const len=msg.text.length;
 if(msg.from==='player')return Math.min(1500,520+len*9);
 return Math.min(2700,780+len*15)+(index===0?250:0);
}
