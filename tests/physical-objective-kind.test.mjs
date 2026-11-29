import test from 'node:test';
import assert from 'node:assert/strict';
import {objectiveKind,objectiveFaction} from '../dist/physical-objectives.js';
for(const [label,kind] of [['Synchroniser GAB-1','resonance'],['Ouvrir le sas HELIX','access'],['Activer le relais public','radio'],['Couper le premier relais','breaker'],['Sécuriser les archives','defense'],['Copier les archives HELIX','data'],['Rejoindre les passerelles','checkpoint'],['Récupérer les ressources','supply'],['Tenir la chambre','defense'],['Tourner la vanne','valve']])test(label,()=>assert.equal(objectiveKind({id:'s0-0',label}),kind));
test('faction context follows scene and explicit institution',()=>{assert.equal(objectiveFaction({label:'Activer le terminal'},19),'ORDRE');assert.equal(objectiveFaction({label:'Activer le terminal'},15),'HELIX');assert.equal(objectiveFaction({label:'Rejoindre AEGIS'},19),'AEGIS');assert.equal(objectiveFaction({label:'Consulter la console JANUS'},8),'JANUS');});
test('switches, charging and extraction use distinct physical models',()=>{
  assert.equal(objectiveKind({label:'Activer la commande'}),'activation');
  assert.equal(objectiveKind({label:'Ouvrir le sas d’extraction'}),'access');
  assert.equal(objectiveKind({label:'Recharger CAR-14'}),'recharge');
  assert.equal(objectiveKind({label:'Rejoindre la balise d’évacuation AEGIS'}),'extraction');
});
