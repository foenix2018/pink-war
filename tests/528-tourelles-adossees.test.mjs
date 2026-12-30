import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {M01_DEFENSES} from '../dist/m01-defense-layout.js';
import {M02_DEFENSES} from '../dist/m02-defense-layout.js';
import {stationObstacles} from '../dist/m01bis-defense-play.js';
import {m02CombatSpace} from '../dist/m02-encounter-space.js';
import {M03_DEFENSES} from '../dist/m03-defense-layout.js';
import {sectorObstacles} from '../dist/m03-nuit-world.js';
import {M08_DEFENSES} from '../dist/m08-defense-layout.js';
import {m08Collisions} from '../dist/m08-nuit-world.js';
import {CREUSET_DEFENSES} from '../dist/m01-creuset-defenses.js';
import {creusetCollisions} from '../dist/m01-creuset-monde.js';
import {creusetHeight} from '../dist/m01-creuset-plan.js';
import {M11_ORDRE_DEFENSES} from '../dist/m11-ordre-defense-layout.js';
import * as L11 from '../dist/m11-layout.js';
import {M18_DEFENSES} from '../dist/m18-defense-layout.js';
import * as L18 from '../dist/m18bis-campaign-layout.js';
import {COLLISIONS as C19} from '../dist/m19bis-layout.js';
import {HALL_DEFENSES,SENTINEL_HALL as H} from '../dist/m19bis-sentinel-plan.js';

const NIVEAUX={
 'niveau 1':[M01_DEFENSES,stationObstacles()],
 'niveau 2':[M02_DEFENSES,m02CombatSpace({grille:true,barrage:true,sas:true,tour:true,coffre:true,quai:true})],
 'niveau 3':[M03_DEFENSES,sectorObstacles()],
 'Creuset':[CREUSET_DEFENSES,creusetCollisions()],
 'niveau 8':[M08_DEFENSES,m08Collisions()],
 'niveau 11':[[{units:M11_ORDRE_DEFENSES}],L11.buildCollisions()],
 'niveau 18':[M18_DEFENSES,L18.buildCollisions()],
 'niveau 19':[[{units:HALL_DEFENSES}],C19]
};
// Au bout de la plate-forme du puits, la tourelle a le vide dans le dos et un garde-corps de chaque côté.
const BOUT_DE_PLATEFORME=new Set(['BASTION-18D']);
const appui=(u,solides)=>Math.min(...solides.filter(o=>!/ordre-defense-base/.test(o.kind??'')&&!/^socle-/.test(o.id??'')&&!o.walkableSurface).map(o=>{
 const y=o.y??o.baseY??0;if(y>u.y+.9||y+o.height<u.y+.9)return Infinity;
 return Math.hypot(Math.max(0,Math.abs(u.x-o.x)-o.hx),Math.max(0,Math.abs(u.z-o.z)-o.hz));}));

for(const [nom,[reseaux,solides]] of Object.entries(NIVEAUX))test(`${nom} : chaque tourelle et chaque caméra est adossée à un vrai solide`,()=>{
 for(const n of reseaux)for(const u of n.units){
  const d=appui(u,solides);
  assert.ok(BOUT_DE_PLATEFORME.has(u.name)?d<2.8:d<1.5,`${u.name} à ${d.toFixed(2)} m de tout appui`);
 }
});

test('Creuset : chaque caméra voit une portion de sol que sa tourelle peut battre',()=>{
 const g=new ArenaGame(creusetCollisions().map(o=>({...o,y:o.y??o.baseY??0})),()=>.5);
 const voit=(u,x,z,r,h)=>{const y=creusetHeight(x,z);return Number.isFinite(y)&&Math.abs(y-u.y)<3&&Math.hypot(u.x-x,u.z-z)<r&&!g.blocked({x:u.x,y:u.y+h,z:u.z},{x,y:y+.95,z});};
 for(const n of CREUSET_DEFENSES){const t=n.units.find(u=>u.id==='turret');
  for(const c of n.units.filter(u=>u!==t)){let commun=0;for(let x=t.x-9;x<=t.x+9;x+=1)for(let z=t.z-9;z<=t.z+9;z+=1)if(voit(t,x,z,8.9,.86)&&voit(c,x,z,8.6,1.15))commun++;assert.ok(commun>=6,`${c.name} ne sert pas ${t.name} (${commun})`);}
 }
});

test('hall du chapitre 19 : la tourelle quitte l’allée centrale',()=>{
 for(const u of HALL_DEFENSES)assert.ok(Math.abs(u.z-H.z)>2.6,u.name);
});
