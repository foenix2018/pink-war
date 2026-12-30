import {ARMOR_STAGES,suitCapabilities} from './armor-progression.js';
import {jetpackDuration} from './locomotion.js';

// B-11 is the visible name; R-11 remains accepted by bookmarked gallery URLs.
export const canonicalRempartGalleryName=name=>name==='R-11'||name==='REMPART B-11'?'B-11':name;
export const GALLERY_HEROES=Object.freeze(['GHJU','LYLU']);
export const outfitKey=(hero,level)=>`${hero}:TENUE:${level}`;
export function parseGalleryOutfit(value){
 const hit=/^(GHJU|LYLU):TENUE:([1-9]\d*)$/i.exec(value??'');
 if(!hit)return null;
 const hero=hit[1].toUpperCase(),level=Number(hit[2]);
 if(!ARMOR_STAGES[level-1])return null;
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
 // `form` : châssis de série du jeu en version d'élite (même fabrique que les chapitres) ; sans `form`, modèle dédié de la rencontre.
 {name:'GARDIEN DE PORTIQUE BS01',chapter:4,form:'bulwark',model:'Rempart B-11 d’élite',text:'Rempart d’élite posté au portique du chapitre 4 : châssis B-11, canon rotatif à huit tubes, bouclier quatre panneaux, gabarit d’élite, résistance ×2,2.'},
 {name:'CERBÈRE-Ω',chapter:5,model:'quadrupède de la Ligne 9',text:'Châssis à quatre appuis. Modèle de la rencontre dans la Ligne 9.'},
 {name:'TRAQUEUR ALPHA',chapter:5,form:'listener',model:'Traqueur d’élite',text:'Traqueur d’élite de la chambre de la Ligne 9 : mêmes paraboles acoustiques que le TR-15, gabarit d’élite, résistance ×3.'},
 {name:'N-08 · UNITÉ EXPÉRIMENTALE',chapter:6,form:'synth',model:'Synthétique d’élite',text:'Prototype du chapitre 6 : châssis du SY-05 en version d’élite, résistance ×2,4, il apprend où le joueur se tient.'},
 {name:'SY-05 · UNITÉ EXPÉRIMENTALE',chapter:7,form:'synth',model:'Synthétique d’élite',text:'Second prototype du programme, au chapitre 7 : châssis du SY-05 en version d’élite, résistance ×2,4.'},
 {name:'JANUS · GARDIEN DE SUPERVISION',chapter:8,form:'synth',model:'Synthétique d’élite',text:'Gardien de la chambre de supervision, chapitre 8 : châssis du SY-05 en version d’élite, résistance ×2,4.'},
 {name:'BASTION-RX',chapter:10,model:'châssis du transit HELIX',text:'Le gardien de l’annexe HELIX. Son bouclier et son marteau sont deux pièces articulées du modèle en jeu.'},
 {name:'NYX-9',chapter:15,model:'châssis du laboratoire',text:'Le châssis réel de NYX-9, présenté sans ses leurres holographiques.'},
 {name:'GARDIEN DU DIRECTOIRE',chapter:17,form:'brute',model:'Brute d’élite',text:'Gardien posté à l’arène du chapitre 17 : châssis de la Brute en version d’élite, résistance ×2,3.'},
 {name:'SENTINELLE HELIX',chapter:18,form:'brute',model:'Brute d’élite',text:'Gardien du chapitre 18 : châssis de la Brute en version d’élite, résistance ×2,3.'},
 {name:'ORDRE — GARDIEN DU NOYAU',chapter:19,form:'brute',model:'Brute d’élite',text:'Gardien du noyau, chapitre 19 : châssis de la Brute en version d’élite, résistance ×2,3.'},
 {name:'DERNIER GARDIEN ORDRE',chapter:20,form:'brute',model:'Brute d’élite',text:'Dernier gardien avant le noyau, chapitre 20 : châssis de la Brute en version d’élite, résistance ×2,3.'},
 {name:'CONVERGENCE PRIME',chapter:20,model:'noyau et anneaux',text:'Le noyau, son enveloppe et ses anneaux, isolés de la salle de confinement.'}
].map(Object.freeze));
export const galleryOutfitTitle=spec=>`${spec.hero} · Tenue ${spec.level} · ${spec.name}`;
