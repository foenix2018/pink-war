import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {ANTONY,MARA,MARA_FIRST_LEVEL,contactForLevel,maraArrived,briefingHost,antonyBriefingLine} from '../dist/story-contacts.js';
import {smsThread,SMS_LAST_LEVEL} from '../dist/mission-sms-script.js';
import {NOX_RADIO_SPEAKERS} from '../dist/nox-radio.js';
import * as M03 from '../dist/m03-story.js';
import * as M04 from '../dist/m04-story.js';

const src=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');
const mem=table=>key=>Object.hasOwn(table,key)?table[key]:null;

test('Antony tient le commandement du chapitre 1 au 15, Mara Voss du chapitre 16 au 20',()=>{
  assert.equal(MARA_FIRST_LEVEL,16);
  for(let n=1;n<=15;n++)assert.equal(contactForLevel(n),ANTONY,'chapitre '+n);
  for(let n=16;n<=20;n++)assert.equal(contactForLevel(n),MARA,'chapitre '+n);
  assert.equal(ANTONY.signature,'Antony · AEGIS');assert.equal(MARA.signature,'Mara Voss · AEGIS');
});

test('messages de fin de mission : jamais « Mara » avant le chapitre 16, jamais Antony en inconnu au chapitre 1',()=>{
  for(const hero of ['ghju','lylu'])for(let level=1;level<=SMS_LAST_LEVEL;level++){
    const t=smsThread(level,{characterId:hero,choice:'escort',noxFound:true});
    const npc=t.filter(m=>m.from!=='player');
    assert.ok(npc.length>=3,'chapitre '+level);
    for(const m of npc)assert.equal(m.from,contactForLevel(level).id,'chapitre '+level);
    if(level<=15)assert.doesNotMatch(t.map(m=>m.text).join(' '),/Mara/,'Mara trop tôt au chapitre '+level);
  }
  assert.match(smsThread(1,{characterId:'ghju'})[0].text,/Antony, commandement AEGIS/,'Antony se présente au premier message');
});

test('chapitre 15 : Antony annonce la signature « M. Voss » et envoie vers le centre de tri ; chapitre 16 : Mara se présente',()=>{
  const t15=smsThread(15,{characterId:'ghju'}).map(m=>m.text).join(' ');
  assert.match(t15,/centre de tri postal/);assert.match(t15,/M\. Voss, transferts civils/);
  const t16=smsThread(16,{characterId:'lylu'});
  assert.match(t16[0].text,/Ici Mara Voss/);assert.match(t16[0].text,/Antony m’a donné ce canal/);
  assert.match(t16.map(m=>m.text).join(' '),/J’ai servi, moi aussi|sous deux numéros/);
  assert.match(smsThread(17,{characterId:'ghju'}).map(m=>m.text).join(' '),/J’ai servi, moi aussi/,'elle assume avoir servi ORDRE');
});

test('Mara arrive quand l\'interlude II a une issue enregistrée, ou qu\'un chapitre 16+ est terminé ; par héros',()=>{
  assert.equal(maraArrived('ghju',mem({})),false);
  assert.equal(maraArrived('ghju',mem({'pink-wars-hideout-v1-ghju':JSON.stringify({completed:[1,2,15]})})),false,'ch. 15 seul : pas encore');
  assert.equal(maraArrived('ghju',mem({'pw-signature-1-ghju':JSON.stringify({zone:3,questions:[]})})),false,'interlude en cours : pas encore');
  assert.equal(maraArrived('ghju',mem({'pw-signature-1-ghju':JSON.stringify({outcome:'AEGIS conserve les signatures.'})})),true);
  assert.equal(maraArrived('lylu',mem({'pw-signature-1-ghju':JSON.stringify({outcome:'fini'})})),false,'la sauvegarde de GHJU ne compte pas pour LYLU');
  assert.equal(maraArrived('lylu',mem({'pink-wars-hideout-v1-lylu':JSON.stringify({completed:[14,15,16]})})),true);
  assert.equal(maraArrived('ghju',()=>{throw new Error('stockage refusé');}),false,'jamais d\'exception');
  assert.equal(maraArrived('ghju',mem({'pw-signature-1-ghju':'{pas du json'})),false);
  assert.equal(briefingHost('ghju',mem({})),ANTONY);
  assert.equal(briefingHost('ghju',mem({'pw-signature-1-ghju':JSON.stringify({outcome:'x'})})),MARA);
});

test('briefing d\'Antony : titre + texte du chapitre, ou rien en attente',()=>{
  assert.match(antonyBriefingLine('Le Cœur d’Acier','Éteins la chaîne.'),/^Prochaine opération : Le Cœur d’Acier\. Éteins la chaîne\.$/);
  assert.match(antonyBriefingLine(null),/Plus d’opération en attente/);
});

test('radio en mission : AEGIS · ANTONY jusqu\'au chapitre 15, AEGIS · VOSS ensuite',()=>{
  assert.equal(M03.SPEAKERS.voss.name,'ANTONY · AEGIS');assert.equal(M04.SPEAKERS.voss.name,'ANTONY · AEGIS');
  for(const n of [12,13,14,15])assert.match(src('m'+n+'-story.js'),/voss:\{name:'AEGIS · ANTONY'/,'chapitre '+n);
  assert.match(src('m16-story.js'),/voss:\{name:'AEGIS · VOSS'/);
  for(const n of [17,18,19,20])assert.match(src('m'+n+'-story.js'),/const speakers=\{\.\.\.SHARED,voss:\{name:'AEGIS · VOSS'/,'chapitre '+n);
  assert.equal(NOX_RADIO_SPEAKERS.voss.name,'AEGIS · ANTONY');assert.equal(NOX_RADIO_SPEAKERS.vossMara.name,'AEGIS · VOSS');
  assert.match(src('nox-radio.js'),/who === 'voss' && chapter >= 16 \? 'vossMara' : who/);
  assert.doesNotMatch(src('nox-radio.js'),/Voss a dit|Voss dit de me taire|Dites à Voss/,'NOX parle d\'Antony avant l\'interlude');
});

test('aucun texte de chapitre 1 à 15 ne place Mara Voss à la tête d\'AEGIS',()=>{
  for(const f of ['m03-story.js','m04-story.js','m06-story.js','m07-story.js','mission-briefing.js','nox-story.js','niveau3.html','niveau4.html','ligne9-story.js','entry.js']){
    assert.doesNotMatch(src(f),/Mara Voss|M\. Voss|Ici Voss/,f);
  }
  assert.match(src('niveau3.html'),/Antony et AEGIS/);assert.match(src('niveau4.html'),/cellule AEGIS d’Antony/);
});

test('planque : l\'officier du forum (Mara) n\'apparaît qu\'après son arrivée ; Antony donne le briefing à son poste',()=>{
  const life=src('aegis-refuge-life.js'),art=src('hideout-art.js'),refuge=src('aegis-refuge-art.js'),planque=src('planque.js');
  assert.match(life,/maraHere=true/);assert.match(life,/staff:maraHere\?REFUGE_STAFF:REFUGE_STAFF\.filter\(p=>p\.id!=='briefing-officer'\)/);
  assert.match(refuge,/maraHere=true\}=\{\}\)/);assert.match(refuge,/createRefugeLife\(T,root,\{low,maraHere\}\)/);
  assert.match(art,/maraHere:maraArrivedInBrowser\(hero\)/);
  assert.match(planque,/function commandPlaceModel\(place\)/);assert.match(planque,/place\.id==='quarter-command'/);
  assert.match(planque,/antonyBriefingLine\(b\?\.title,text\)/);
  assert.match(planque,/MARA\.name:ANTONY\.name\)\+' a préparé le plan/);
});

test('interlude II : Mara rejoint AEGIS (issue, bilan et dialogue final)',()=>{
  const s=src('signature.js'),st=src('signature-story.js');
  assert.match(s,/Mara quitte son poste avec son registre et rejoint AEGIS/);assert.match(s,/À partir du chapitre 16, c’est elle qui tient les échanges/);
  assert.match(st,/j’arrive au refuge ensuite, avec mon registre/);
  assert.match(s,/Antony convoquera Mara comme témoin/);
});

test('galerie : Mara = ancienne d\'ORDRE passée à AEGIS ; Antony a son dossier ; plus de « séparation de GHJU et LYLU »',()=>{
  const g=src('galerie.html');
  assert.match(g,/ANCIENNE D’ORDRE/);assert.match(g,/'ANTONY','AEGIS · COMMANDEMENT'/);assert.match(g,/function antonyCard\(\)/);assert.ok(fs.statSync(new URL('../dist/art/antony.webp',import.meta.url)).size>5000);
  assert.doesNotMatch(g,/séparation de GHJU et LYLU/);assert.doesNotMatch(g,/Dirigeante régionale d’AEGIS/);
  assert.ok(fs.statSync(new URL('../dist/art/sms/antony.webp',import.meta.url)).size>1000);
});
