import {readFileSync} from 'node:fs';
import {createLevel1Obstacles} from '../dist/level1-layout.js';
import {M02_BOUNDARY} from '../dist/m02-physical-layout.js';
import {sectorObstacles} from '../dist/m03-sector.js';
import {ARENA_COMBAT_LAYOUT} from '../dist/arena-combat-layout.js';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createShootingRangeArt} from '../dist/shooting-range-art.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {installGymFurniture} from '../dist/aegis-gym-art.js';
import {installOutfitLockers} from '../dist/aegis-outfit-lockers.js';
import {extendFitnessLayout} from '../dist/hideout-fitness.js';
import {installApartmentV3} from '../dist/aegis-apartment-v3.js';

const edited=/garde.corps|rail|fenc|barrière|balustr|grille|treillis|gantr|portique|window|fenêtre|vitre|table|bench|desk|brancard|cot|shelf|étagère|cart|chariot|rack|mobilier|medical|cover|couvert/i;
const m03=JSON.parse(readFileSync(new URL('../dist/assets/m03/vesper-sector.json',import.meta.url)));
const mode=(zone,scope,rows)=>({zone,scope,rows});
const zones=[
 mode('Prologue','Séquence de récit, pas de tir à auditer',null),
 mode('N01','Plan et toits au chargement',createLevel1Obstacles()),
 mode('N02','Limites seules : objets construits au chargement à vérifier en scène',M02_BOUNDARY),
 mode('N03','Maillage civil et collision statique du secteur, sans portes dynamiques',sectorObstacles(m03))
];
for(let i=4;i<=20;i++){
 const num=String(i).padStart(2,'0'),f=i===5?'ligne9-layout':`m${num}-layout`;
 const m=await import(`../dist/${f}.js`);
 zones.push(mode('N'+num,'Collision statique à l’entrée, hors évolution de mission',m.buildCollisions()));
}
const refuge=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
extendAegisLayout(refuge);extendRefugeLayout(refuge);normalizeDistrictPlan(refuge);installGymFurniture(refuge);
installOutfitLockers(refuge);extendFitnessLayout(refuge);installApartmentV3(refuge,{hero:'ghju'});
const stand=createShootingRangeArt(T,new T.Scene(),{low:true}),standBodies=[...stand.obstacles];stand.dispose();
zones.push(mode('Épilogue','Séquence de récit, pas de tir à auditer',null),
 mode('Planque','Plan AEGIS V3 assemblé, sans les portes dynamiques',refuge.colliders),
 mode('Stand','Collisions de la scène réelle, profil léger',standBodies),
 mode('Arène','Mobilier de combat défini dans le plan, hors géométrie ajoutée au chargement',ARENA_COMBAT_LAYOUT));
const summarize=({zone,scope,rows})=>{
 const families={};
 for(const c of rows??[]){
  const label=String(c.kind??c.name??c.id??'');
  if(c.ballistic===false||c.shotParts||c.noCollision||c.walkableSurface||!edited.test(label))continue;
  const key=label.replace(/[-_/ ]\d+\b/g,'').replace(/\d{2,}/g,'##');
  families[key]=(families[key]??0)+1;
 }
 return {zone,scope,colliders:rows?.length??null,detailed:rows?.filter(c=>c.shotParts).length??null,
  candidates:Object.fromEntries(Object.entries(families).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'fr')).slice(0,12))};
};
console.log(JSON.stringify({note:'Index de contrôle : un candidat peut être un obstacle plein légitime. Une absence ne signifie pas que le décor a été vérifié en jeu.',zones:zones.map(summarize)},null,2));
