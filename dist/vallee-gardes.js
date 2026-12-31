// Les deux gardes d'AEGIS à l'entrée de la grotte : qui ils sont, ce qu'ils disent selon l'avancée de l'histoire. Module pur.
// Canon : Tony commande jusqu'au chapitre 15, Mara Voss tient les échanges à partir du 16 ; avant le 15 les sphères s'appellent GAB-1 et CAR-14.
import {arriveeZ} from './vallee-layout.js?v=porte-1';
export const GARDES=Object.freeze([
 Object.freeze({id:'roche',nom:'Sergente Roche',corps:'ordre_f1',x:-2.15,z:-3.9,yaw:Math.PI+.10}),
 Object.freeze({id:'bastien',nom:'Bastien',corps:'ordre_m3',x:4.45,z:-3.9,yaw:Math.PI-.10}),
]);
export function phase(completed=[],mara=false){
 const n=Math.max(0,...completed.filter(Number.isInteger));
 return n>=20?'apres':mara||n>=16?'mara':n>=15?'revelation':n>=7?'guerre':n>=1?'debut':'arrivee';
}
const soeur=h=>h==='lylu'?'GHJU':'LYLU',sphere=(h,p)=>p==='arrivee'||p==='debut'||p==='guerre'?(h==='lylu'?'CAR-14':'GAB-1'):(h==='lylu'?'Carla':'Gabrielle');
/** Interpellation à distance, une seule fois par sortie. */
/** La sergente Roche ne redescend pas de la contre-attaque (histoire gold master). */
export const rocheTombee=(completed=[],assautFini=false)=>assautFini||completed.some(n=>n>=17);
export function halte(hero,p,sansRoche=false){
 const n=hero.toUpperCase();
 if(sansRoche)return `BASTIEN — ${n}. La sergente t’aurait crié « halte ». Moi, je n’y arrive pas.`;
 return ({arrivee:`SERGENTE ROCHE — Halte ! … C’est ${n}. Repos, Bastien. Approche, on t’attendait.`,debut:`BASTIEN — ${n} en vue. Rien derrière.`,guerre:`SERGENTE ROCHE — ${n}. Personne ne t’a suivi ? Alors avance.`,
  revelation:`SERGENTE ROCHE — ${n}… Tony nous a dit, pour les quatre enfants. Avance.`,mara:`BASTIEN — ${n} ! Mara te cherche au commandement.`,apres:`SERGENTE ROCHE — ${n}. Ça fait drôle de ne plus crier « halte ».`})[p];
}
// Chaque sujet : [question du joueur, réponse]. L'accueil change avec l'avancée ; les sujets aussi.
export function conversation(id,hero,p,sansRoche=false,{spherePresent=true,armored=true}={}){
 const s=soeur(hero),sp=sphere(hero,p),roche=id==='roche';
 const A=roche?{
  arrivee:'Tu es en vie, c’est déjà ça. D’ici, je vois Vesper brûler tous les soirs. La planque est au bout de la galerie, porte du fond.',
  debut:'La nuit a été calme. Deux sondes au loin, elles n’ont pas passé le rebord.',
  guerre:'Les patrouilles montent plus haut qu’avant. On a doublé les sacs et coupé le projecteur de gauche.',
  revelation:'Je monte la garde pour quatre gosses depuis des mois et je ne le savais pas. Ça ne change rien. Si, un peu.',
  mara:'Une ancienne d’ORDRE au commandement. Je l’ai fouillée moi-même. Deux fois.',
  apres:'Plus de sondes depuis des jours. Je garde le poste quand même : l’habitude.'}[p]:{
  arrivee:'J’ai failli tirer. Ne le dis pas à la sergente. Entre, il fait meilleur dedans.',
  debut:'Il reste du café dans le bidon. Enfin, on dit café.',
  guerre:'J’ai compté onze convois cette nuit sur le viaduc. Onze.',
  revelation:'Ma petite sœur avait l’âge de Gabrielle. Je n’arrive plus à regarder les sphères pareil.',
  mara:'Mara m’a demandé mon prénom avant de me demander mon arme. J’ai trouvé ça bizarre. Bien, mais bizarre.',
  apres:'Je redescends en ville la semaine prochaine. Il paraît que le tram roule.'}[p];
 const Q=roche?[
  ['Quoi de neuf au refuge ?',{arrivee:`Tony a capté quelque chose du côté des Archives végétales. Il veut te voir, toi et ${s}. ${s} t’attend déjà à l’intérieur.`,debut:`Tony est penché sur sa table depuis l’aube. ${s} dort encore, je crois.`,guerre:`On a serré les lits : douze réfugiés de plus. Tony cherche encore de la place.`,revelation:`${s} n’a pas dit un mot en passant. Va lui parler.`,mara:'Mara refait toutes les listes. Tony la laisse faire, c’est bon signe.',apres:'On range. Personne ne sait vraiment comment on range un refuge.'}[p]],
  ['Et la ville, là-bas ?',p==='apres'?'Vesper. Avant, seules les tours d’ORDRE étaient éclairées. Maintenant ce sont les fenêtres.':'Vesper. De nuit, on dirait qu’elle vit encore. Les tours éclairées, c’est ORDRE. Le reste, c’est nous.'],
  ['Il y a de la lumière au-dessus de la grotte.',`Vos chambres. Vous avez la plus belle vue du refuge, ${s} et toi. On tire les stores à la tombée de la nuit : une vitre éclairée, ça se voit de loin.`],
 ]:[
  ['Tu gardes l’entrée depuis longtemps ?',p==='arrivee'||p==='debut'?'Trois semaines. J’étais apprenti chauffagiste. J’ai réparé leur brasero, ils m’ont donné un fusil.':armored?'Assez pour reconnaître les gens à leur pas. Le tien est plus lourd qu’avant.':'Assez pour reconnaître les gens à leur pas. Je t’ai reconnu au premier virage.'],
  ['Pourquoi vous battre contre ORDRE ?',{arrivee:'Mon oncle a signé chez eux. De son plein gré. Il disait que c’était plus sûr. C’est ça qui me fait peur, pas les machines.',debut:'Mon oncle a signé chez eux. De son plein gré. Il disait que c’était plus sûr. C’est ça qui me fait peur, pas les machines.',guerre:'Parce qu’en bas, des gens obéissent sans qu’on les force. Il faut bien que d’autres disent non.',revelation:'Pour que personne ne mette plus jamais un enfant dans une machine.',mara:'Mon oncle est revenu. Il a dit qu’il avait vu Mara partir, et qu’il avait compris.',apres:'On a gagné, je crois. Personne ne m’a encore dit de poser le fusil.'}[p]],
  [spherePresent||p==='apres'?`${sp} peut rester dehors avec nous ?`:`Où est ${sp} ?`,p==='apres'?'… Pardon. J’oublie encore.':spherePresent?`${sp} entend les sondes avant nous. Mais elle ne te quitte jamais, alors je ne demande plus.`:`${sp} est sur son socle au refuge. Tu peux aller la chercher dans le hall.`],
 ];
 if(sansRoche&&!roche)Q.push(['Et la sergente ?','Sa tasse est toujours sur la table. Je n’arrive pas à la laver.']);
 return {nom:roche?'SERGENTE ROCHE':'BASTIEN',accueil:A,sujets:Q,adieu:roche?'La porte est au fond. Reste à couvert si tu ressors.':'À plus tard. Essuie tes bottes, la sergente a balayé.'};
}
export const DISTANCE_HALTE=arriveeZ-22;
