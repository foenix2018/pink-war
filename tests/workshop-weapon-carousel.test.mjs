import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {workshopWeaponStats,carouselStep} from '../dist/workshop-weapon-carousel.js';
import {terminalItems,isWeaponOptionPart} from '../dist/workshop-terminal-catalog.js';
import {WEAPONS} from '../dist/game-logic.js';
import {ARMORY_GOLD_IDS} from '../dist/armory-gold.js';

test('la galerie boucle dans les deux sens sans changer le nombre de fiches',()=>{
 const n=WEAPONS.length;
 assert.equal(carouselStep(0,-1,n),n-1);
 assert.equal(carouselStep(n-1,1,n),0);
 assert.equal(carouselStep(4,1,n),5);
});

test('valeurs tirées du jeu et distinctions pompe, duo, énergie, IEM et mêlée',()=>{
 const find=id=>Object.fromEntries(workshopWeaponStats(WEAPONS.find(w=>w.id===id)));
 assert.equal(find('m12')['Dégâts de base'],'18 × 8');
 assert.equal(find('duor9').Chargeur,'12 × 2');
 assert.equal(find('nova').Charge,'1,05 s');
 assert.equal(find('iem').Immobilisation,'3 s');
 assert.equal(find('aurora').Chargeur,undefined);
 assert.ok(find('aurora')['Entre deux coups']);
});

test('les onze armes ont un vrai portrait WebP distinct et léger',()=>{
 const seen=new Set();let total=0;
 for(const id of ARMORY_GOLD_IDS){
  const url=new URL('../dist/assets/armory-gold/'+id+'.webp',import.meta.url),file=readFileSync(url);
  assert.equal(file.subarray(8,12).toString(),'WEBP',id);
  assert.ok(statSync(url).size<48_000,id);
  total+=file.length;seen.add(file.toString('base64'));
 }
 assert.equal(seen.size,WEAPONS.length);assert.ok(total<350_000);
});

test('les viseurs sont installables même sans systèmes d’usure et de crans',()=>{
 const vortex=terminalItems('weapons').find(i=>i.id==='arme-vortex');
 const optic=vortex.parts.find(p=>p.module==='optic');
 assert.equal(optic.live,false);
 assert.equal(isWeaponOptionPart(optic),true);
 assert.equal(terminalItems('weapons').find(i=>i.id==='arme-aurora').parts.some(isWeaponOptionPart),false);
});
