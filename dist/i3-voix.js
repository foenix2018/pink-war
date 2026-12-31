// Interlude III : ce qui se dit, dans l'ordre où on l'entend. Module pur. Canon : bible V4 ; ORDRE parle au féminin de majesté (« elle »).
// Chaque réplique : [qui, texte, durée en secondes].
const R='Sergente Roche',B='Bastien',M='Mara Voss',O='ORDRE';
export const RELEVE=Object.freeze([
 [R,'Ferme la trappe. On les entend moins.',3.4],
 [M,'Ils remontent mon ancien canal. C’est par moi qu’ils nous ont trouvés.',4.4],
 [R,'Plus tard, Voss. Là, j’ai besoin d’yeux, pas d’excuses.',3.8],
 [R,'L’ADMT est au bout du balcon. Rafales courtes. Carte de tir sur le parapet : le rebord à soixante-cinq, le col à cent soixante-quinze.',6.4],
 [R,'Je descends avec les autres. Ma tasse est sur la table, en bas. Tu n’y touches pas.',5.2],
]);
export const REPRISE=n=>[[B,'Vague '+(n+1)+'. Ils se reforment derrière le col. Reprends l’ADMT !',4.2]];
export const REPIT=Object.freeze([
 [[O,'Refuge de la montagne. Vous êtes deux cent quarante. Je n’en demande qu’une.',5.2],[O,'Rendez Mara Voss, et je rappelle mes unités. Vous avez jusqu’à la prochaine vague.',5.2],[M,'… J’y vais. Ouvrez-moi la porte.',3.2],[R,'Personne ne sort.',2.4]],
 [[B,'Sergente… il y a des gens, dedans. Sous les casques. J’en ai vu un tomber, il a appelé quelqu’un.',5.6],[R,'Je sais. Regarde les mains, Bastien. S’ils les lèvent, tu ne tires pas.',4.8]],
]);
/** Fin de la troisième vague : ce que l'on a fait des trois qui se rendaient. */
export const REDDITION=Object.freeze([[B,'Trois, au col ! Mains en l’air ! Ne tirez pas !',4.2],[R,'Laissez-les passer. Sol, tu les reçois.',3.4]]);
export const APRES_REDDITION=rendus=>rendus>0
 ?[[B,rendus>1?'Ils sont assis devant le hangar. Il y en a un qui demande s’il peut enlever son casque.':'Il est assis devant le hangar. Il demande s’il peut enlever son casque.',5.2],[R,'Dis-lui oui.',2.4]]
 :[[B,'Ils avaient les mains levées.',3.4],[R,'… On en parlera. Plus tard. Regarde devant toi.',3.8]];
export const TUES=Object.freeze([[B,'Il se rendait ! Il se rendait, arrête !',3.6]]);
export const RIDEAU=Object.freeze({
 'rideau-appel':[[B,'Le rideau de la porte est bloqué ! Le moteur ne répond plus !',3.6],[R,'Il reste le treuil. Dehors.',2.8],[B,'On sera tous du mauvais côté.',2.6],[R,'On y est déjà. J’y vais.',2.6]],
 'rideau-tourne':[[R,'J’y suis. Garde-les loin de moi.',3.2]],
 'rideau-moitie':[[R,'La moitié. C’est lourd, cette saleté.',3.4]],
 'rideau-ferme':[[R,'Fermé ! Dis-leur, à l’intérieur, que ça tie—',2.6]],
 silence:[[B,'Sergente ?',2.2],[B,'… Sergente, réponds.',3.2],[B,'Continue de tirer. S’il te plaît.',3.6]],
});
/** L'appel des postes : le dernier nom reste sans réponse. */
export const APPEL=Object.freeze([
 [M,'Ils décrochent. Toute la vallée. Ils repassent le col.',4.2],
 [B,'Appel des postes. Inès ?',2.4],['Inès','Présente.',1.6],[B,'Marek ?',1.6],['Marek','Là. L’épaule, mais là.',2.4],[B,'Sol ?',1.6],['Sol','Présent.',1.6],
 [B,'Roche ?',2.2],['','…',4.2],[B,'Sergente Roche ?',2.6],['','…',4.6],
]);
export const TABLE=Object.freeze({
 bastien:[[B,'On l’a trouvée au treuil. Elle avait mis le frein.',4.4],[B,'Je n’ai pas touché à la table.',3.4]],
 tiede:['','Elle est encore tiède.',3.6],
 garder:[[B,'… Elle disait que tu finirais par la prendre.',4.2]],
 laisser:[[B,'Ouais. Moi non plus, je n’y arrive pas.',4.0]],
 mara:(rendus)=>[
  [M,'Ce canal, je l’avais gardé ouvert. Pour mon fils. Au cas où il répondrait.',5.4],
  [M,'Elle m’a fouillée deux fois, le premier jour. Et ce soir, elle a dit non pour moi.',5.4],
  ...(rendus?[[M,'Ces '+(rendus>1?'trois':'gens')+'-là, devant le hangar, c’est moi qui leur parlerai. Je sais ce qu’on leur a promis.',5.4]]:[[M,'Il y en avait qui se rendaient. Je leur aurais parlé. Je sais ce qu’on leur avait promis.',5.4]]),
  [M,'Voilà.',2.4,'couper'],
  [M,'Plus personne ne nous trouvera par là. Et plus personne ne m’appellera.',4.8],
  [M,'Elle sait où nous sommes. Alors on ne l’attend plus.',4.6],
 ],
});
