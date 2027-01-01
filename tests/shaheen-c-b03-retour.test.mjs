import test from 'node:test';
import assert from 'node:assert/strict';
import {sortieVisibilite} from '../dist/sortie-visibilite.mjs';
import {readFileSync} from 'node:fs';
const p={x:-.6,z:-7.9};
test('B03 · la paroi extérieure ne revient pas si la caméra se recentre, sas ouvert ou fermé',()=>{
 for(const ouvert of [0,.5,1])for(const oeilDedans of [true,false]){
  const d=sortieVisibilite({genre:'chasse',dedans:true,oeilDedans,ouvert,p});
  assert.equal(d.refuge,true);assert.equal(d.entree,false);assert.equal(d.antre,false);
  assert.equal(d.vallee,ouvert>.001);
 }
});
test('B03 · un retour encore hors du hangar conserve la vallée, la façade et l’ancien décor',()=>{
 const d=sortieVisibilite({genre:'chasse',dedans:false,oeilDedans:false,ouvert:0,p:{x:17.2,z:12}});
 assert.deepEqual(d,{vallee:true,refuge:false,antre:true,entree:true});
});
test('B03 · autres véhicules inchangés',()=>{
 for(const genre of ['shaheen','t01'])for(const dedans of [false,true])for(const oeilDedans of [false,true])for(const ouvert of [0,.2,1]){
  const d=sortieVisibilite({genre,dedans,oeilDedans,ouvert,p});
  assert.deepEqual(d,{vallee:!dedans||!oeilDedans||ouvert>.001,refuge:dedans||oeilDedans||ouvert>.001,antre:!oeilDedans,entree:true});
 }
});
test('B03 · le rendu commun utilise réellement la règle pour les deux décors concurrents',()=>{
 const s=readFileSync(new URL('../dist/sortie-monde.js',import.meta.url),'utf8');
 assert.match(s,/sortieVisibilite\(\{genre:j.genre,dedans,oeilDedans,ouvert,p\}\)/);
 assert.match(s,/antre\.visible=vis\.antre/);assert.match(s,/entree\.visible=vis\.entree/);
});
test('B03 · l’aperçu aérien ne traverse pas le toit lorsque la porte est ouverte',async()=>{
 const {rdPoint}=await import('../dist/aegis-rd-layout.js');
 const {refugeReliefKind,refugeReliefVisible}=await import('../dist/refuge-valley-view.js');
 const eye=rdPoint(-23,66.9,1.56),direction={x:.8,y:0,z:.6};
 assert.equal(refugeReliefKind('drone',eye),'threshold');
 assert.equal(refugeReliefVisible({view:'drone',eye,direction,outerOpen:0}),false);
 assert.equal(refugeReliefVisible({view:'drone',eye,direction,outerOpen:1}),true);
 assert.equal(refugeReliefKind('drone',rdPoint(-23,66.9,12)),'aerial');
});
