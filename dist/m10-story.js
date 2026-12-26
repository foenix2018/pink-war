import {SPEAKERS as SHARED} from './m04-story.js';
import {withNoxRadio} from './nox-radio.js?v=1';
import {withStoryDepth} from './story-depth.js?v=1';
const SPEAKERS={...SHARED,kessler:{name:'ADRIAN KESSLER · HELIX',color:'#ffbc80'},chercheuse:{name:'SCIENTIFIQUE HELIX',color:'#8cdddf'}};
export const LOGS={};
// Zone calme du laboratoire : trois lectures qui livrent les indices du poste de recherche (jamais la parenté des sphères).
LOGS['cahier-paillasse']=()=>({title:'CAHIER DE PAILLASSE — LOT T-2',stamp:'LABORATOIRES HELIX · PAILLASSE OUEST',
 lines:['Lot T-2, mars 2188. Deux unités sphériques de supervision, assemblées à la main. Unité 01 : silencieuse à l’allumage, calme, mémoire lente. Numéro de série collé sur le berceau : 01.',
  'Affectation : « veille de terrain ». Destinataire : le coin de la page est déchiré à la main, pas coupé.',
  'En marge, au crayon : « Kessler veut qu’on écrive “prototype”. Je n’écris pas ça sur ce que je ne comprends pas. »'],
 footer:'Le premier numéro de série est 01. Le nom du destinataire a été arraché.'});
LOGS['journal-labo']=()=>({title:'JOURNAL DU TERMINAL — INVENTAIRE DU LOT T-2',stamp:'TERMINAL DES CHERCHEURS · DERNIÈRE LIGNE D’INVENTAIRE',
 lines:['T-2 / unité 01 : conforme. T-2 / unité 14 : conforme, réactive, à surveiller. Les deux ne doivent pas être séparées pour le transport.',
  'Sortie de l’inventaire du réseau demandée par la direction le 17/11/2189, le jour de la fermeture du site des Tilleuls.'],
 footer:'Le second numéro de série est 14.'});
LOGS['liaison-kessler']=()=>({title:'HISTORIQUE DE LA LIAISON — CÔTÉ KESSLER',stamp:'LIAISON PRIVÉE · MESSAGES SUPPRIMÉS RESTAURÉS',
 lines:['Trois relectures de la même phrase avant l’envoi : « notre ancien laboratoire ».',
  'Brouillon supprimé : « Les deux unités du lot T-2 sortaient du complexe médical des Tilleuls, où nous prêtions un laboratoire de transcendance à l’équipe VEILLE. »',
  'Dernier envoi, avant la capture : « Ces deux sphères… »'],
 footer:'Première piste : les deux sphères viendraient du laboratoire que HELIX prêtait à l’équipe VEILLE, aux Tilleuls.'});
const script={
 intro:[['voss','Le siège HELIX domine encore Vesper. Les Jardins nous ont ouvert une liaison privée. Vous arrivez par l’héliport de service. Passez le sas ; les laboratoires sont plus haut.']],
 access:[['gaby','Le sas est ouvert. La surveillance extérieure reste connectée au Directoire.']],
 esplanade:[['cara','Leurs capteurs sont isolés. Le hall commande les accès de recherche.']],
 security:[['voss','Le laboratoire est au niveau supérieur, à l’ouest. Des chercheurs sont encore à l’intérieur.']],
 laboratoires:[['chercheuse','Vous n’êtes pas du Directoire. Nous sommes retenus ici. Le bureau de Kessler reçoit encore nos transmissions.'],['gaby','Le passage est ouvert. Restez hors des couloirs surveillés.'],['ghju','Je préviens AEGIS. Éloignez-vous du hall et gardez la radio ouverte.']],
 kessler:[['lylu','J’ai vu votre signature à JANUS. La copie de HELIX dira ce que vous avez autorisé.'],['kessler','J’ai signé. Je pensais empêcher la Chute, pas livrer Vesper. Un réseau divisé ne tiendrait pas.'],['ghju','Vous nous avez retiré le dernier recours. À qui avez-vous demandé son avis ?']],
 archives:[['cara','J’ai le registre des autorisations. JANUS nous a donné un nom ; ces archives documentent le transfert d’autorité à ORDRE. Je copie hors réseau.']],
 capture:[['kessler','Ces deux sphères… Je reconnais l’architecture de la Transcendance. Sécurité, capturez-les. Toutes les sorties sous confinement.'],['cara','La copie est hors réseau. Et nous, pas encore.'],['gaby','Le pupitre de sûreté ouvre le quai est. Restez avec moi.']],
 'route-resume':[['voss','Reprenez depuis le dernier objectif. Les laboratoires sont au niveau supérieur.']],
 'archive-resume':[['voss','La copie n’est pas terminée. Reprenez au terminal des archives.']],
 'capture-resume':[['voss','Kessler a verrouillé le siège. Vous avez la copie. Ouvrez le quai est au pupitre de sûreté.']],
 'escape-resume':[['voss','Le quai est est ouvert. Rejoignez AEGIS avec la copie et les deux sphères.']],
 confinement:[['voss','AEGIS arrive sur le quai est. Coupez le confinement et gardez les deux unités avec vous.']],
 'bastion-arrival':[['voss','BASTION-RX verrouille le sas de l’annexe. C’est le banc d’essai blindé de HELIX. Ne restez pas face à son bouclier.']],
 'bastion-defeat':[['cara','Le gardien est hors service. J’ai récupéré la télémétrie de son blindage.'],['voss','Le sas est rouvert. Retournez sur le quai, on vous récupère avec les archives.']],
 extraction:[['voss','Navette en approche. Tenez le quai, les archives restent avec vous.']],
 fin:[['lylu','Kessler savait ce qu’il autorisait. Les archives mentionnent une régulatrice, Mara Voss. On rapporte les preuves. Ensemble.']]
};
const baseLinesFor=id=>(script[id]||[]).map(([who,text])=>({who,text,speaker:SPEAKERS[who]||{name:who.toUpperCase(),color:'#ffd3e4'}}));
export const lineSeconds=text=>Math.max(3.5,text.length/17);
export const logFor=(id)=>LOGS[id]?.()||null;
export const ENDING={title:'La Couronne HELIX',text:{ghju:'Un passage a été ouvert aux chercheurs. Leur évacuation n’est pas confirmée. Une partie des archives HELIX est hors réseau. Kessler a reconnu les deux sphères et tenté de les faire capturer. GHJU et LYLU ont échappé au confinement grâce à AEGIS. Les preuves reviennent à la planque.',lylu:'Une partie des autorisations de HELIX a été copiée hors réseau. Le passage des chercheurs a été ouvert, mais leur évacuation n’est pas confirmée. Kessler a reconnu GAB-1 et CAR-14, puis lancé ses unités pour les capturer. LYLU et GHJU quittent la Couronne avec les archives et leurs deux sphères.'},next:'Retour à la planque'};
export const linesFor=withNoxRadio(10,withStoryDepth(10,baseLinesFor));
