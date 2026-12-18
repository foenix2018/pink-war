import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {canOccupy,greenhouseWalkable,greenhouseGateShouldOpen,GREENHOUSE_STAGE} from '../dist/m01bis-world.js';

// Niveau 1, fin : une fois le boss vaincu le joueur, resté dans l'arène, doit pouvoir avancer jusqu'au pupitre du monte-charge.
const flags=g=>[true,true,true,true,true,true,true,true,g,true];
const arena=[[119.15,-36],[118.6,-30],[120,-24],[118.57,-19.6]];   // dans l'arène, jusqu'au pupitre (118.57 ; -18.96)

test('avant le correctif : porte refermée et boss mort, l\'arène est un terrain interdit (joueur bloqué)',()=>{
  for(const [x,z] of arena)assert.equal(canOccupy(x,z,.29,...flags(false)),false,x+','+z);
});

test('le boss vaincu, la serre est praticable même porte fermée',()=>{
  const open=greenhouseWalkable({ready:true,gate:0,locked:false,cleared:true});
  assert.equal(open,true);
  for(const [x,z] of arena)assert.equal(canOccupy(x,z,.29,...flags(open)),true,x+','+z);
});

test('pendant le combat la serre reste praticable, avant le combat porte fermée elle ne l\'est pas',()=>{
  assert.equal(greenhouseWalkable({ready:true,gate:0,locked:true,cleared:false}),true);
  assert.equal(greenhouseWalkable({ready:true,gate:0,locked:false,cleared:false}),false);
  assert.equal(greenhouseWalkable({ready:true,gate:1,locked:false,cleared:false}),true);
  assert.equal(greenhouseWalkable({ready:false,gate:1,locked:true,cleared:true}),false);
});

test('la porte de la serre se rouvre seule quand le boss est vaincu, sinon à l\'approche',()=>{
  const base={ready:true,locked:false,stage:GREENHOUSE_STAGE+1,gate:0,cleared:false,nearGate:false};
  assert.equal(greenhouseGateShouldOpen(base),false,'ni vaincu ni près de la porte');
  assert.equal(greenhouseGateShouldOpen({...base,nearGate:true}),true);
  assert.equal(greenhouseGateShouldOpen({...base,cleared:true}),true,'boss vaincu : s\'ouvre sans approcher');
  assert.equal(greenhouseGateShouldOpen({...base,cleared:true,locked:true}),false,'jamais pendant le combat');
  assert.equal(greenhouseGateShouldOpen({...base,cleared:true,gate:1}),false,'déjà ouverte');
});

test('le jeu de la caserne utilise ces deux règles',()=>{
  const s=readFileSync(new URL('../dist/m01bis-play.js',import.meta.url),'utf8');
  assert.match(s,/greenhouseWalkable\(\{ready:greenhouseReady,gate:greenhouseGate,locked:bossLocked\(\),cleared:clearedFields\.has\(CERBERE_STAGE\)\}\)/);
  assert.match(s,/greenhouseGateShouldOpen\(\{ready:greenhouseReady,locked:bossLocked\(\),stage,gate:greenhouseGate,cleared:clearedFields\.has\(CERBERE_STAGE\)/);
});
