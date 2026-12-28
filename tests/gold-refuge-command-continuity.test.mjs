import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../dist/story-contacts.js';
import * as B from '../dist/mission-briefing.js';
import {readFileSync} from 'node:fs';
const mem=values=>({getItem:key=>Object.hasOwn(values,key)?values[key]:null});
const profile=(...completed)=>JSON.stringify({version:1,completed,lastChapter:completed.at(-1)||1});
const i2=(done)=>JSON.stringify({zone:4,outcome:'Mara rejoint AEGIS avec le registre',done});
test('Mara is physically at AEGIS after I2 exits, not during the conversation; old saves beyond the boundary remain valid',()=>{
 assert.equal(C.maraArrived('ghju',mem({'pw-signature-1-ghju':i2(false)}).getItem),false);
 assert.equal(C.maraArrived('ghju',mem({'pw-signature-1-ghju':i2(true)}).getItem),true);
 assert.equal(C.maraArrived('ghju',mem({'pink-wars-hideout-v1-ghju':profile(12)}).getItem),false);
 for(const n of [13,14,15,16])assert.equal(C.maraArrived('ghju',mem({'pink-wars-hideout-v1-ghju':profile(n)}).getItem),true);
});
test('story shares Mara’s arrival across both heroes; replay retains the independent profile and command changes at N16 only',()=>{
 const values={'pw-signature-1-ghju':i2(true),'pink-wars-hideout-v1-ghju':profile(12),'pink-wars-hideout-v1-lylu':profile(1)};
 assert.equal(C.maraArrivedInBrowser('lylu',mem({...values,'pink-wars-story-mode-v1':'story'})),true);
 assert.equal(C.maraArrivedInBrowser('lylu',mem({...values,'pink-wars-story-mode-v1':'replay'})),false);
 assert.equal(C.maraArrivedInBrowser('ghju',mem({'pink-wars-last-cleared':'13'})),true);
 assert.equal(C.briefingHost('ghju',mem(values).getItem),C.ANTONY);
 assert.equal(C.briefingHost('ghju',mem({...values,'pink-wars-hideout-v1-ghju':profile(15)}).getItem),C.MARA);
});
test('mandatory operations get their own spoiler-safe briefing instead of recycling prior chapter copy',()=>{
 assert.equal(typeof B.refugeBriefingFor,'function');
 for(const [level,beat,label,host] of [[1,'creuset','Le Creuset des Cendres',C.ANTONY],[8,'sables-muets','Les Sables muets',C.ANTONY],[12,'signature','La Signature',C.ANTONY],[16,'ordre-contre-attaque','ORDRE contre-attaque',C.MARA]]){
  const b=B.refugeBriefingFor({level,beat},'ghju');
  assert.equal(b.title,label);assert.ok(b.text.length>20);assert.equal(C.contactForLevel(b.level),host);
  assert.doesNotMatch(b.text,/consciences de Gabrielle et Carla|Gabrielle est GAB-1|Carla est CAR-14/);
 }
 assert.equal(B.refugeBriefingFor(null),null);
 assert.equal(B.refugeBriefingFor({level:16,beat:'chapter'},'lylu').title,'Ce qui reste de nous');
 const p=readFileSync(new URL('../dist/planque.js',import.meta.url),'utf8');
 assert.match(p,/function activeBriefingTarget\(/);
 assert.ok((p.match(/refugeBriefingFor\(/g)||[]).length>=3,'desk, panel and VR use one briefing resolver');
});
