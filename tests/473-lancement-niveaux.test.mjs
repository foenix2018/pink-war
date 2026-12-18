// Régressions relevées en lançant chaque niveau dans un navigateur (jeux factices sans grappin, statistiques d'eau).
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {configureNanoForge,applyNanoLoadout} from '../dist/nano-forge.js';
const store=()=>{const m=new Map();return{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)};};
test('le profil nano s’applique à un jeu factice sans grappin (exploration du chapitre 7)',()=>{
  const stub={characterId:'ghju',mode:'campaign',missionLevel:7,time:0,state:'playing',player:{x:0,z:0,elevation:0,hp:100},ownedWeapons:new Set(),isWeaponAvailable:()=>false,event:()=>{}};
  assert.equal(stub.grapple,undefined);
  assert.doesNotThrow(()=>configureNanoForge(stub,{storage:store()}));
  assert.ok(stub.nano,'profil nano créé');assert.equal(stub.grappleEnabled,false);
  assert.doesNotThrow(()=>applyNanoLoadout(stub));
});
test('un grappin en vol est relâché quand la tenue ne le permet plus',()=>{
  let released=0;const g={characterId:'lylu',mode:'campaign',missionLevel:7,time:0,state:'playing',player:{x:0,z:0,elevation:0,hp:100},ownedWeapons:new Set(),isWeaponAvailable:()=>false,event:()=>{},grapple:{phase:'flying'},releaseGrapple(){released++;}};
  configureNanoForge(g,{storage:store()});applyNanoLoadout(g);
  assert.equal(released>=1,true);assert.equal(g.grapple.phase,'idle');
});
test('forêt de compatibilité : les statistiques d’eau ne plantent pas la boucle de rendu',()=>{
  const code=readFileSync(new URL('../dist/foret.js',import.meta.url),'utf8');
  assert.match(code,/water:river\.fx\.stats\?\.\(\)\?\?null/);assert.ok(!/water:river\.fx\.stats\(\)/.test(code));
});
