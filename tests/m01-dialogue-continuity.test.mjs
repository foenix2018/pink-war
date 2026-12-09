import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {SCRIPT,linesFor,logFor} from '../dist/m01-extension-story.js';
import {CampaignLevel1} from '../dist/campaign-level1.js';
import {createLevel1Obstacles} from '../dist/level1-layout.js';
import {INTERACTIONS,HOLDS} from '../dist/m01-extension-layout.js';
import {installM01Extension} from '../dist/m01-extension.js';

const text=(id,character)=>linesFor(id,character).map(l=>l.text).join(' ');
test('chapter 1 follows receiver → relay → source, without making ORDRE a participant in an offline link',()=>{
 for(const character of ['ghju','lylu']){
  assert.match(text('intro',character),/Canal 07/);
  assert.match(text('intro',character),/pas (?:encore )?la source/);
  assert.match(text('quartier',character),/A3.*terrasse des Archives/);
  assert.match(text('relais',character),/ÉMISSION LOCALE DÉTECTÉE/);
  assert.doesNotMatch(text('relais',character),/connexion non autorisée/i);
 }
 assert.match(logFor('relais-a3').footer,/pas relié au réseau principal.*émission locale/);
 assert.match(logFor('registre').stamp,/ENREGISTRÉ LE 17\/11\/2189, 05 H 58/);
});

test('each route preserves its own duo, and no reveal is advanced',()=>{
 for(const [hero,companion,other] of [['ghju','gaby','lylu'],['lylu','cara','ghju']]){
  for(const id of Object.keys(SCRIPT)){
   const lines=linesFor(id,hero);
   assert.ok(lines.length,id);
   for(const l of lines){assert.ok(l.speaker?.name&&l.text.length,id);assert.notEqual(l.who,other);}
  }
  assert.deepEqual(linesFor('groupeOk',hero).map(l=>l.who),[hero,'epar',companion]);
  assert.ok(linesFor('copieOk',hero).some(l=>l.who===companion&&l.text==='…'));
  assert.doesNotMatch(text('main',hero),/dernière fois|mort|morte/);
  assert.match(text('depart',hero),/Bas-Niveaux/);
  assert.match(text('depart',hero),/monte-charge/);
 }
 assert.deepEqual(linesFor('renfort').map(l=>[l.who,l.text]),[['ordre','SIGNAL DE RENFORT TRANSMIS']]);
});

test('dialogue hooks follow the fuel valve, the generator, then the saved survivors',()=>{
 const marks=[],g=new CampaignLevel1(createLevel1Obstacles(),()=>.5,'ghju');
 const ext=installM01Extension(g,{say:id=>marks.push(id)});
 ext.start();g.state='playing';g.stage='x-groupe';
 const use=id=>{const i=INTERACTIONS.find(i=>i.id===id);Object.assign(g.player,{x:i.x,z:i.z,elevation:0,grounded:true});assert.ok(g.interact(),id);};
 use('gazole');assert.ok(marks.includes('groupe'));assert.equal(ext.hold,null);
 use('demarreur');assert.equal(ext.hold.name,'groupe');
 assert.equal(marks.filter(id=>id==='groupe').length,1);
 g.time+=HOLDS.groupe+1;g.step(1/60,{});
 assert.equal(ext.stage,'x-remise');assert.ok(marks.includes('groupeOk'));
});

test('the reconstructed recording, exit defenses and lift preserve the canonical sequence',()=>{
 const src=readFileSync(new URL('../dist/m01bis-play.js',import.meta.url),'utf8');
 const world=readFileSync(new URL('../dist/m01bis-world.js',import.meta.url),'utf8');
 assert.match(src,/stage===23&&!archiveComplete/);
 assert.match(src,/linesFor\('depart',hero\)/);
 assert.match(world,/id:'registre'[\s\S]*?id:'seuil-serre'[\s\S]*?id:'fin-1bis'/);
});
