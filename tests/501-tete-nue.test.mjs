import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {setHelmetRemoved} from '../dist/helmet-state.js';
import {heroFlightFlags} from '../dist/hero-capabilities.js';
import {blinkAt,COLLAR_LIFT} from '../dist/hero-bare-head.js';
const read=f=>fs.readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');

test('casque retiré : le personnage joué reçoit le drapeau tête nue, sinon rien ne change',()=>{
 const p={grounded:true,sliding:false};
 assert.equal('bareHead' in heroFlightFlags(p),false);
 setHelmetRemoved(true);assert.equal(heroFlightFlags(p).bareHead,true);
 setHelmetRemoved(false);assert.equal('bareHead' in heroFlightFlags(p),false);
});
test('le bouton écrit cet état, et il sert aussi en 3P',()=>{
 const visor=read('helmet-visor.js'),hud=read('helmet-hud.js');
 assert.match(visor,/worn=value;setHelmetRemoved\(!worn\)/);assert.match(visor,/label\(\);setHelmetRemoved\(!worn\);/);
 assert.match(hud,/view==='fps'\|\|view==='third'/);assert.match(hud,/visor\.setAvailable\(present&&\(must\|\|calm/);// air irrespirable (Creuset) : bouton présent même au combat
 assert.match(read('planque.js'),/const present=inside\|\|!civilMode&&!!rig&&view==='third'/);
 assert.match(read('m01-creuset-play.js'),/heroFlightFlags\(/);assert.match(read('hero-capabilities.js'),/helmetRemoved\(\)\?\{bareHead:true\}/);// fourni par le module commun
});
test('le casque ne disparaît que lorsque la tête est chargée, pour toutes les tenues',()=>{
 const head=read('hero-bare-head.js'),helmets=read('hero-helmets.js');
 assert.match(head,/const on=wanted&&!!loaded;mount\.visible=on;helmet\.setRemoved\(on\)/);
 assert.match(helmets,/anchor\.visible=!removed&&!!asset&&helmetForStage\(next\)/);
 assert.match(helmets,/setHelmetOverride\?\.\(\(\)=>removed\|\|api\.replacesShadowHelmet\)/,'la coque Shadow des tenues 1 à 3 aussi');
 assert.match(read('shadow-unit-game.js'),/bareHead\.set\(flight\.bareHead\)/);
 assert.ok(COLLAR_LIFT.ghju>0&&COLLAR_LIFT.lylu>0);
 assert.equal(blinkAt(1),0);assert.ok(blinkAt(2.5)>.99);
});
