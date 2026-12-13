import {ARMOR_STAGES,suitCapabilities} from './armor-progression.js';
import {jetpackDuration} from './locomotion.js';

export const GALLERY_HEROES=Object.freeze(['GHJU','LYLU']);
export const outfitKey=(hero,level)=>`${hero}:TENUE:${level}`;
export function parseGalleryOutfit(value){
 const hit=/^(GHJU|LYLU):TENUE:([1-6])$/i.exec(value??'');
 if(!hit)return null;
 const hero=hit[1].toUpperCase(),level=Number(hit[2]);
 return {hero,level,key:outfitKey(hero,level),name:ARMOR_STAGES[level-1].name};
}
export function outfitDetails(level){
 const spec=ARMOR_STAGES[level-1];if(!spec)return null;
 const cap=suitCapabilities(level);
 return {...spec,healthReduction:Math.round((1-spec.resistance)*100),
  shieldReduction:Math.round((1-spec.shieldResistance)*100),
  capabilities:[cap.doubleJump?'Double saut':'Saut simple',
   ...(cap.shield?['Bouclier projetable']:[]),
   ...(cap.jetpack?[`NPS-03 · ${jetpackDuration(spec)} s`]:[]),
   ...(cap.grapple?['Grappin']:[]),
   ...(cap.arc?['Canon à énergie','Verrouillage en visant']:[])]};
}
export const GALLERY_ENCOUNTERS=Object.freeze([
 {name:'CERBÈRE-Ω',chapter:5,model:'quadrupède de la Ligne 9',text:'Châssis à quatre appuis. Modèle de la rencontre dans la Ligne 9.'},
 {name:'BASTION-RX',chapter:10,model:'châssis du transit HELIX',text:'Le gardien de l’annexe HELIX. Son bouclier et son marteau sont deux pièces articulées du modèle en jeu.'},
 {name:'NYX-9',chapter:15,model:'châssis du laboratoire',text:'Le châssis réel de NYX-9, présenté sans ses leurres holographiques.'},
 {name:'CONVERGENCE PRIME',chapter:20,model:'noyau et anneaux',text:'Le noyau, son enveloppe et ses anneaux, isolés de la salle de confinement.'}
].map(Object.freeze));
export const galleryOutfitTitle=spec=>`${spec.hero} · Tenue ${spec.level} · ${spec.name}`;
