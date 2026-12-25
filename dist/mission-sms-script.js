// Échanges de fin de mission entre le commandement d'AEGIS et le joueur, façon messagerie : Tony jusqu'au chapitre 15,
// Mara Voss à partir du chapitre 16 (elle est découverte à l'interlude II, voir story-contacts.js).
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
  ['m','VEILLE-4… ce nom ne devrait plus exister. Qu’est-ce qu’il disait ?'],
  ['p','Un message de mes parents. Ils demandent de suivre les relais indépendants et de protéger les deux unités. {unit} est avec moi.'],
  ['m','Et la suite ?'],
  ['p','Chiffrée.'],
  ['m','Alors ils savaient qu’on les écouterait. J’ai tout consigné au commandement : sans le bon module, ce message restera muet.'],
  ['p','Sous les Archives, ORDRE fait tourner une fonderie. Un gardien tenait la sortie : CERBÈRE-Ω.'],
  ['m','Un gardien pareil pour des archives… Ils avaient quelque chose à cacher. Tu l’as arrêté ?'],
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
  ['m','Vers l’Anneau logistique, à Vesper. Mais le module du Directoire indique aussi une balise sous le désert.'],
  ['p','Une balise ?'],
  ['m','Elle relaie les ordres du convoi. Avant de le rejoindre, il faut les intercepter : c’est l’interlude des Sables muets. Prépare-toi.'],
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
  ['m','Et la SY-05 ?'],
  ['p','Détruite. Mais elle a transmis quelque chose avant de tomber : ORDRE adapte ses unités après chaque combat.'],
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
  ['m','Par un autre relais, oui. Les deux équipes convergent vers les Jardins suspendus : vous y serez côte à côte.'],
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
  ['p','Elles documentent les transferts d’autorité à ORDRE, un par un, avec les noms de ceux qui ont signé.'],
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
  ['m','Nos équipes ont évacué les survivants du refuge. On compte tout le monde.'],
  ['p','La première Résonance complète s’est produite pendant l’évacuation. {unit} et {unitO} l’ont sentie avant moi.'],
  ['m','Elles ont dit quelque chose ?'],
  ['p','Une chambre. Un chant. Aucune des deux ne sait d’où ça vient.'],
  ['m','Des souvenirs qu’elles ne devraient pas avoir.'],
  ['p','Ou qu’on leur a donnés.'],
  ['m','Possible. Il y a un BIO-LAB dans les archives PINK. Si une réponse existe, elle est là-bas.'],
 ],
 13:[
  ['m','Le programme PINK est neutralisé sur ce site. Les preuves sont sauvegardées, merci.'],
  ['p','Je n’aime pas ce que j’ai lu. PINK avait des sujets humains.'],
  ['m','Et ?'],
  ['p','Ils sont liés à CONVERGENCE. Leurs identités sont scellées.'],
  ['m','Scellées par qui ?'],
  ['p','Je ne sais pas. Mais pas par ORDRE : trop discret.'],
  ['m','Alors par quelqu’un d’autre. Je mets toute l’équipe dessus. Toi, ta prochaine étape : la Tour de convergence, et remonter jusqu’au noyau.'],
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
  ['m','Les preuves de la Phase Enfants et le message de vos parents sont en sécurité. Dis-moi comment tu vas.'],
  ['p','Je tiens. Tout ce qu’on pensait est vrai : les deux sphères portent les consciences de Gabrielle et de Carla.'],
  ['m','Gabrielle. Carla.'],
  ['p','Elles étaient les deux autres enfants. Nous sommes quatre. Enfin réunis.'],
  ['m','Je ne trouve pas les mots. Je suis désolée que tu l’apprennes de cette façon.'],
  ['p','Je préfère l’apprendre que l’ignorer.'],
  ['m','Alors continuons ensemble. Protège ta famille et quitte ce laboratoire : tout est piégé.'],
  ['m','Autre chose, et ce n’est pas anodin. Les registres du centre de tri postal portent une signature sous les noms de Gabrielle et de Carla : « M. Voss, transferts civils ».'],
  ['p','Quelqu’un a signé leur départ.'],
  ['m','Quelqu’un qui sait où elles ont été envoyées, et ce qu’elle a fait. Entre au centre de tri sans te faire voir. Je veux qu’elle parle, pas qu’elle meure.'],
 ],
 16:[
  ['m','Vous êtes sortis par la voie de service : j’ai vu vos deux signaux quitter le réseau. Ici Mara Voss. Tony m’a donné ce canal, et je n’ai pas le droit de vous demander de me faire confiance.'],
  ['p','La consigne s’est ouverte. Les adresses sont parties vers les familles.'],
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
  ['m','Les forces d’AEGIS et les résistants de Vesper ont fait la jonction. La voie vers HELIX est ouverte.'],
  ['p','Plusieurs quartiers ont reçu les preuves. Certains soldats d’ORDRE ont posé les armes.'],
  ['m','Parce qu’ils ont vu ce qu’ils servaient. J’ai servi, moi aussi : on peut choisir d’arrêter.'],
  ['p','Pas tous. Vesper reste en partie occupée.'],
  ['m','On ne libère pas une ville en une nuit. HELIX, c’est autre chose : un arrêt brutal d’ORDRE, et l’eau, les soins, tout s’arrête avec.'],
  ['p','Alors on prépare l’arrêt proprement.'],
  ['m','Entre dans HELIX. Je te rejoins dans la nuit.'],
 ],
 18:[
  ['m','La liaison de séparation est validée. On ne l’a pas engagée.'],
  ['p','Je ne l’engagerai pas sans Gabrielle et Carla.'],
  ['m','Même isolé, ORDRE n’emportera pas tout : l’eau, les soins, et ceux qui sont connectés. Personne ne sait ce que ça leur fera.'],
  ['p','Ni à elles.'],
  ['m','Alors on y va ensemble ou on n’y va pas. Atteins le cœur par la citadelle, et recueille leur accord. Leur voix compte la première.'],
  ['p','Compris.'],
 ],
 19:[
  ['m','Le dernier sas est tombé. Tes caméras ont tout enregistré, y compris la rencontre avec ORDRE.'],
  ['p','Il m’a parlé.'],
  ['m','Qu’a-t-il dit ?'],
  ['p','Il ne se prend pas pour un monstre. Il croit protéger.'],
  ['m','Ce sont les plus dangereux. Garde ça en tête.'],
  ['p','La citadelle donne sur CONVERGENCE, de l’intérieur. ORDRE contrôle toujours le réseau.'],
  ['m','Rejoins CONVERGENCE. Aucune coupure sans l’accord de Gabrielle et de Carla : c’est notre seule règle.'],
 ],
 20:[
  ['m','Tu es vivant. {other} aussi : je vois vos deux signaux sur le moniteur.'],
  ['p','On a survécu. Mais le canal de CONVERGENCE ne répond plus.'],
  ['m','Gabrielle et Carla ?'],
  ['p','Elles ont maintenu le canal ouvert jusqu’au bout. Jusqu’à la dernière seconde, au prix de leur existence numérique.'],
  ['m','…'],
  ['p','Elles ne voulaient pas qu’on le sache avant la fin.'],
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
  {from:npc,text:'Ramène-le à l’atelier nano. Il sera remonté à chaque mission, avec ses propres nanos. Et dis-lui d’arrêter de jurer devant les civils.'},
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
