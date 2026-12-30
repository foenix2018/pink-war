import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {essaiURL} from '../dist/aegis-t01.js';
import {t01Outfit,createT01AccessMotions,T01_ACCESS_KEYS} from '../dist/t01-personnage.js';
import * as T from '../dist/vendor/three.webgpu.min.js';
test('huit présentations du personnage, départ par le pupitre de la planque',()=>{
 for(const characterId of ['ghju','lylu'])for(const suit of ['civil',1,2,3,4,5,6,7]){
  const url=essaiURL({characterId,suit,poste:'pilote',gaby:true,cara:false,quality:'low'}),p=new URL(url,'https://pink-war.example/').searchParams;
  assert.equal(p.get('character'),characterId);assert.equal(p.get('suit'),String(suit));assert.equal(t01Outfit(p.get('suit')),suit);assert.equal(p.get('gaby'),'1');assert.equal(p.get('poste'),'pilote');
 }
 for(const s of ['0','8','99','foo','1.2','03',null,undefined])assert.equal(t01Outfit(s),'civil');
 assert(!new URL(essaiURL({suit:99}), 'https://pink-war.example').searchParams.has('suit'));
});
test('aucune capture Adobe annoncée par défaut ; le retarget de test est strictement un fixture synthétique',()=>{
 const b=new T.Bone();b.name='mixamorigHips';const m=createT01AccessMotions({bones:[b]});assert.deepEqual(m.ready,[]);assert.equal(m.sample({poste:'pilote',entre:true,progress:.5}),false);
 const track=new T.QuaternionKeyframeTrack('mixamorigHips.quaternion',[0,1],[0,0,0,1,0,Math.sin(.2),0,Math.cos(.2)]);
 const clip=new T.AnimationClip('fixture-only',1,[track]);
 const provenance={provider:'Adobe Mixamo',source:'fixture de test, aucun média',retargeted:true};
 assert.throws(()=>m.register('pilote-monter',clip,{}));
 assert.throws(()=>m.register('pilote-monter',new T.AnimationClip('bad',1,[new T.VectorKeyframeTrack('mixamorigHips.position',[0,1],[0,0,0,0,1,0])]),provenance));
 for(const key of T01_ACCESS_KEYS){m.register(key,clip,provenance);}
 assert.equal(m.sample({poste:'pilote',entre:true,progress:.5}),true);assert(Math.abs(b.quaternion.y-Math.sin(.1))<.001);
 assert.equal(b.position.y,0);assert.deepEqual(m.ready,T01_ACCESS_KEYS);
});
test('entrée réelle du pupitre et retour conservent la tenue, l’accès est toujours physique',()=>{
 const hideout=fs.readFileSync(new URL('../dist/planque.js',import.meta.url),'utf8'),entry=fs.readFileSync(new URL('../dist/t01-essai-play.js',import.meta.url),'utf8');
 assert(hideout.includes("suit:civilMode?'civil':armorLevel"));assert(entry.includes("entrance:'rd',suit:String(selectedOutfit)"));assert(entry.includes('choisirMontee'));assert(entry.includes('choisirSortie'));assert(entry.includes('positionAcces(t.parcours,k,t.entre)'));
 assert(entry.includes('createT01Person(scene,{hero,stage:selectedOutfit,mobile})'));
});
