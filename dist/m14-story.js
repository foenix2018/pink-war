import {prisonStoryStatus} from './prison-story-continuity.js?v=83';
import {SPEAKERS as SHARED} from './m04-story.js';
import {withNoxRadio} from './nox-radio.js?v=1';
import {withStoryDepth} from './story-depth.js?v=1';
const speakers={...SHARED,gaby:{name:'GAB-1',color:'#ff79b6'},cara:{name:'CAR-14',color:'#79caff'},ghju:{name:'GHJU',color:'#ff79b6'},lylu:{name:'LYLU',color:'#79caff'},voss:{name:'AEGIS · TONY',color:'#e7f2dc'}};
export const LOGS={};const script={
intro:[['voss','Les données du BIO-LAB nous ont menés à la Tour. Le code PINK peut interrompre ce nœud. Les autres continuent de tourner.'],['gaby','Les signatures humaines sont encore présentes.']],access:[['lylu','On entre par le sas.']],scan:[['cara','Je détourne le contrôle biométrique.']],admin:[['ghju','Les bureaux contrôlent l’accès à la recherche.']],badge:[['cara','Habilitations copiées.']],'admin-exit':[['voss','Prenez la passerelle supérieure.']],lab:[['gaby','Ce sont des interfaces entre esprit humain et IA.']],'lab-scan':[['cara','Le programme aspire les mémoires humaines.']],data:[['lylu','Il faut transmettre ces preuves.']],'data-copy':[['gaby','Registre sauvegardé.']],'lock-a':[['cara','Verrou A neutralisé.']],'lock-b':[['gaby','Verrou B neutralisé.']],'lock-c':[['voss','Le dernier verrou est ouvert.']],lift:[['lylu','On monte au cœur du système.']],arrival:[['voss','Le noyau est droit devant.']],pink:[['gaby','J’insère le code PINK.'],['cara','Je synchronise les deux interfaces.']],disrupt:[['voss','ORDRE tente de restaurer le processus. Maintenez la position.']],arena:[['ghju','Les unités lourdes arrivent.']],'wave-b':[['lylu','On tient encore quelques secondes.']],transfer:[['voss','La baie de transmission est accessible.']],upload:[['cara','Transfert vers AEGIS en cours.'],['gaby','Ce laboratoire est hors réseau depuis le 17 novembre 2089, 05 h 58. Ces coordonnées, je les connais.'],['cara','Moi aussi. Et je ne saurais pas dire d’où.']],evac:[['voss','L’appareil vous attend à l’héliport.']],extract:[['ghju','Nous repartons avec les preuves.']],fin:[['lylu','La Tour a décroché. Pas le reste du réseau.']]};
const baseLinesFor=id=>(script[id]||[]).map(([who,text])=>({who,text,speaker:speakers[who]}));export const lineSeconds=text=>Math.max(3.5,text.length/17);export const logFor=()=>null;
export const ENDING={title:'La Tour de convergence',text:{ghju:'Le nœud de la Tour est perturbé, mais CONVERGENCE reste actif ailleurs. AEGIS a reçu les coordonnées d’un laboratoire oublié.',lylu:'Le nœud de la Tour est perturbé, mais CONVERGENCE reste actif ailleurs. AEGIS a reçu les coordonnées d’un laboratoire oublié.'},next:'Chapitre 15 — Les quatre enfants à venir'};
const storyLinesFor=withNoxRadio(14,withStoryDepth(14,baseLinesFor));
export function linesFor(id,hero){
 const lines=storyLinesFor(id,hero);
 if(id!=='intro'||prisonStoryStatus()!=='completed')return lines;
 const rescue=[
  ['ghju','On a sorti trois personnes. Les autres sont toujours derrière cette porte.'],
  ['lylu','AEGIS connaît la prison, maintenant. On a ramené ceux qu’on a pu.'],
  ['voss','Nous avons les coordonnées. Pour leur rendre leur liberté, il faut aussi arrêter CONVERGENCE.']
 ].map(([who,text])=>({who,text,speaker:speakers[who]}));
 return [...rescue,...lines];
}
