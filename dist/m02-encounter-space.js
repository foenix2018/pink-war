// Espace de combat du chapitre 2 : un seul plan continu, des salles de l'enclave au quai du convoi.
// Les ennemis suivent le joueur par les portes réellement ouvertes ; une balle n'est arrêtée que par une matière visible.
import {m02Mesure,m02Solides} from './m02-ballistics.js';
import {m02DefenseObstacles} from './m02-defense-layout.js';
import {MARKET_PROPS,STREET_PROPS,ROOM_BLOCKS} from './m02bis-world.js';
import {M02_SERVICE_FURNITURE} from './m02bis-service-furniture.js?v=usages-1';
import {towerBlocks} from './m02bis-tower.js?v=usages-1';
import {TRANSIT_BARRIER_Z,TRANSIT_BLOCKS,transitSurface} from './m02bis-transit.js?v=transit-1-sas-lateral-1';
const mur=(x0,x1,z0,z1,height,surface='concrete',y=0)=>({x:(x0+x1)/2,z:(z0+z1)/2,hx:(x1-x0)/2,hz:(z1-z0)/2,y,height,surface,kind:'wall',navPad:.35});
const porte=(...p)=>({...mur(...p,'metal'),kind:'door'});
const couvert=o=>m02Mesure({y:0,...o,kind:'cover',navPad:.35});
// Salles de l'enclave : cloisons percées de leurs vraies portes (dispensaire, local radio, monte-charge, marché).
const ENCLAVE=[
 mur(11.63,12.2,80,90.34,9),mur(11.63,12.2,93.64,98,9),mur(11.63,12.2,90.34,93.64,6,'concrete',3),
 mur(12.2,18.55,89.85,90.15,3.4),mur(21.45,32.53,89.85,90.15,3.4),mur(35.47,39.78,89.85,90.15,3.4),
 mur(12.2,40.27,93.76,94.1,3.4),mur(27.8,28.19,80,89.85,3.4),mur(12,40.27,79.8,80.14,3.4),
 mur(39.77,40.27,80,90.49,3.4),mur(39.77,40.27,93.51,96.1,3.4),
 mur(40.27,46.1,87.8,88.14,3.4),mur(40.27,46.1,95.86,96.2,3.4),mur(45.83,46.2,88,96,3.4)
];
const MARCHE=[mur(-30.2,-29.77,80,98,9),mur(-30,12,97.74,98.1,9),mur(-30,-3.04,79.76,80.34,9),mur(3.04,12,79.76,80.34,9)];
const RUE=[mur(-13.85,-13.35,-42.5,80,14),mur(13.35,13.85,-42.5,80,14)];
// Portique du Transit : piles pleines de chaque côté, passage libre au milieu. Le barrage escamotable est plus loin, après l'escalier.
export const BARRIER_SIDES=Object.freeze([-11.75,11.75].map(x=>Object.freeze({x,z:-42.48,hx:1.75,hz:.26,y:0,height:5})));
const TRANSIT=[mur(-13.85,-13.35,-61.9,-42.5,6),mur(13.35,13.85,-61.9,-42.5,6),mur(-13.6,-7.07,-61.7,-60.8,6),mur(-2.93,13.6,-61.7,-60.8,6),
 mur(-7.31,-7.07,-68.6,-61.7,4),mur(-2.93,-2.69,-68.6,-61.7,4)];
// Passerelle à +12 m et volées d'escalier : de vraies marches, on tire et on passe dessous.
function passerelles(){
 const out=[{x:0,z:-18,hx:8.75,hz:2.05,y:11.72,height:.28,kind:'passerelle',surface:'metal',navPad:0}];
 for(const [x,a,b] of [[7.45,-15.95,9],[-7.45,-46.55,-20.05]]){
  const n=Math.ceil((b-a)/1.1),d=(b-a)/n;
  for(let i=0;i<n;i++){const z=a+(i+.5)*d,h=transitSurface(x,z,0);if(h>.12)out.push({x,z,hx:1.3,hz:d/2,y:Math.max(0,h-.42),height:Math.min(h,.42),kind:'volée',surface:'metal',navPad:.2});}
 }
 return out;
}
const PASSERELLES=passerelles();
/** Obstacles du chapitre entre deux abscisses z, selon les portes ouvertes. */
export function m02CombatSpace({z0=-97,z1=98.2,grille=false,barrage=false,sas=false,tour=false,coffre=false,quai=false}={}){
 const l=[...ENCLAVE,...MARCHE,...(grille?[]:[porte(-3.04,3.04,79.8,80.2,4.2)]),...RUE,
  ...BARRIER_SIDES.map(couvert),...(barrage?[]:[porte(-13.4,13.4,TRANSIT_BARRIER_Z-.13,TRANSIT_BARRIER_Z+.13,3.4)]),
  ...TRANSIT,...(sas?[]:[porte(-7.07,-2.93,-61.12,-60.88,4)]),...PASSERELLES,
  ...[...ROOM_BLOCKS,...Object.values(M02_SERVICE_FURNITURE),...MARKET_PROPS,...STREET_PROPS,...TRANSIT_BLOCKS.map(b=>({height:1.4,...b}))].map(couvert),
  ...towerBlocks(tour,coffre,quai).map(b=>b.kind==='cover'?couvert(b):{surface:'concrete',y:0,...m02Mesure(b),navPad:.35}),
  ...m02Solides(-60,60,z0-1,z1+1),...m02DefenseObstacles()];
 return l.filter(o=>o.z+o.hz>=z0&&o.z-o.hz<=z1);
}
// Limites extérieures de la zone jouée : jamais une limite de salle.
export const m02CombatBounds=(z0,z1)=>({minX:-41,maxX:46.4,minZ:z0,maxZ:z1});
