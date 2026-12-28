import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {noxRepairedInStorage} from '../dist/nox-repair.js';

const store=(entries={})=>({getItem:k=>k in entries?JSON.stringify(entries[k]):null});
const done=n=>Array.from({length:n},(_,i)=>i+1);
const save=(completed,reserve,found=true)=>({version:1,completed,nox:{found,reserve,shown:0}});
const KEY=h=>'pink-wars-hideout-v1-'+h;

test('NOX n\'est proposé que complètement réparé (chapitre 18 + 5 000 nano), sur la sauvegarde de l\'un ou l\'autre héros',()=>{
 assert.equal(noxRepairedInStorage(store()),false,'aucune sauvegarde');
 assert.equal(noxRepairedInStorage(store({[KEY('ghju')]:save(done(17),5000)})),false,'chapitre 18 manquant');
 assert.equal(noxRepairedInStorage(store({[KEY('ghju')]:save(done(18),4999)})),false,'4 999 nano');
 assert.equal(noxRepairedInStorage(store({[KEY('ghju')]:save(done(18),5000,false)})),true,'chapitre 6 fini avant NOX : retrouvé d\u2019office');
 assert.equal(noxRepairedInStorage(store({[KEY('ghju')]:save(done(5),5000,false)})),false,'chapitre 6 jamais fini');
 assert.equal(noxRepairedInStorage(store({[KEY('ghju')]:save(done(18),5000)})),true);
 assert.equal(noxRepairedInStorage(store({[KEY('lylu')]:save(done(18),5000)})),true,'sauvegarde de LYLU');
 assert.equal(noxRepairedInStorage({getItem:()=>{throw new Error('bloqué');}}),false,'stockage indisponible');
 assert.equal(noxRepairedInStorage({getItem:()=>'{pas du json'}),false);
});

test('characterForId : NOX n\'existe qu\'une fois débloqué',async()=>{
 const had=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 try{
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:store()});
  const locked=await import('../dist/characters.js?verrouille');
  assert.equal(locked.NOX_ENABLED,false); assert.notEqual(locked.characterForId('nox').id,'nox');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:store({[KEY('ghju')]:save(done(18),5000)})});
  const open=await import('../dist/characters.js?debloque');
  assert.equal(open.NOX_ENABLED,true); assert.equal(open.NOX_FORCED,false); assert.equal(open.characterForId('nox').id,'nox');
  assert.equal(open.characterForId('nox').colorWord,'vert'); assert.equal(open.characterForId('ghju').id,'ghju'); assert.equal(open.characterForId('lylu').id,'lylu');
 }finally{if(had)Object.defineProperty(globalThis,'localStorage',had);else delete globalThis.localStorage;}
});

test('accueil classique : GHJU et LYLU uniquement, laboratoire accessible depuis le refuge',()=>{
 const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
 const order=[...html.matchAll(/data-character="(\w+)"/g)].map(m=>m[1]).filter((v,i,a)=>a.indexOf(v)===i);
 assert.deepEqual(order,['lylu','ghju']);
 assert.doesNotMatch(html,/id="noxlab-open"|data-character="nox"/);
 const entry=readFileSync(new URL('../dist/entry.js',import.meta.url),'utf8');
 assert.match(entry,/character=saved==='lylu'\?'lylu':'ghju'/);
 assert.match(entry,/mode==='noxlab'&&launchParams.get\('source'\)==='refuge-nox'/);
 const planque=readFileSync(new URL('../dist/planque.js',import.meta.url),'utf8');
 assert.match(planque,/mode:'noxlab',character:'nox',source:'refuge-nox'/);
});

test('scène et jeu : NOX n\'est construit qu\'à la demande, forcé seulement par ?character=nox',()=>{
 const scene=readFileSync(new URL('../dist/scene.js',import.meta.url),'utf8'),game=readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
 assert.match(scene,/const makeSoldier=/); assert.match(scene,/soldiers\[character\.id\]\|\|=makeSoldier\(character\)/);
 assert.match(scene,/NOX_FORCED\|\|characterId==='nox'&&NOX_ENABLED/);
 assert.match(game,/if\(NOX_FORCED\)character=characterForId\('nox'\)/); assert.ok(!/if\(NOX_ENABLED\)character/.test(game));
});
