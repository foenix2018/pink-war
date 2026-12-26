import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {smsThread,nextChapterOf,smsClock,smsDelay,SMS_LAST_LEVEL} from '../dist/mission-sms-script.js';
import {contactForLevel} from '../dist/story-contacts.js';

const src=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');
const HEROES=['ghju','lylu'];

test('les 20 chapitres ont une conversation, qui commence par Tony (1–15) ou Mara (16–20) sans jeton oublié',()=>{
  for(const hero of HEROES)for(let level=1;level<=SMS_LAST_LEVEL;level++){
    const t=smsThread(level,{characterId:hero,choice:'escort'});
    assert.ok(t&&t.length>=5&&t.length<=12,'chapitre '+level+' : '+t?.length);
    assert.equal(t[0].from,contactForLevel(level).id,'l\'interlocuteur du chapitre ouvre l\'échange (chapitre '+level+')');
    assert.ok(t.some(m=>m.from==='player'),'le joueur répond au chapitre '+level);
    for(const m of t){assert.ok(m.text.trim().length>=1);assert.doesNotMatch(m.text,/[{}]/,'jeton non remplacé : '+m.text);}
  }
});

test('avant le chapitre 15 les sphères ne portent que leur matricule ; après, leurs noms',()=>{
  for(const hero of HEROES)for(let level=1;level<=SMS_LAST_LEVEL;level++){
    const text=smsThread(level,{characterId:hero,choice:'proof'}).map(m=>m.text).join(' ');
    if(level<15)assert.doesNotMatch(text,/Gabrielle|Carla/,'spoiler au chapitre '+level);
    else assert.doesNotMatch(text,/GAB-1|CAR-14/,'matricule après la révélation, chapitre '+level);
  }
});

test('le matricule suit le héros : GAB-1 pour GHJU, CAR-14 pour LYLU ; l\'autre héros est nommé',()=>{
  const g=smsThread(7,{characterId:'ghju'}).map(m=>m.text).join(' '),l=smsThread(7,{characterId:'lylu'}).map(m=>m.text).join(' ');
  assert.match(g,/GAB-1/);assert.match(l,/CAR-14/);
  assert.match(smsThread(9,{characterId:'ghju'}).map(m=>m.text).join(' '),/LYLU/);
  assert.match(smsThread(9,{characterId:'lylu'}).map(m=>m.text).join(' '),/GHJU/);
});

test('chapitre 2 : la conversation dépend du choix et n\'existe pas sans lui',()=>{
  assert.equal(smsThread(2,{characterId:'ghju'}),null);
  const a=smsThread(2,{characterId:'ghju',choice:'escort'}).map(m=>m.text).join(' '),b=smsThread(2,{characterId:'ghju',choice:'proof'}).map(m=>m.text).join(' ');
  assert.match(a,/prisonniers sont libres/);assert.match(b,/archives HELIX/);assert.notEqual(a,b);
});

test('chapitre 6 : NOX retrouvé ajoute deux messages ; sinon rien',()=>{
  const base=smsThread(6,{characterId:'ghju'}),nox=smsThread(6,{characterId:'ghju',noxFound:true});
  assert.equal(nox.length,base.length+2);assert.match(nox.at(-1).text,/atelier nano/);
  assert.equal(smsThread(5,{characterId:'ghju',noxFound:true}).length,smsThread(5,{characterId:'ghju'}).length);
});

test('Gold V3 : le chapitre 2 mène au convoi ; les Sables muets sont après le chapitre 8',()=>{
  const n2=smsThread(2,{characterId:'ghju',choice:'escort'}).map(m=>m.text).join(' '),n8=smsThread(8,{characterId:'ghju'}).map(m=>m.text).join(' ');
  assert.doesNotMatch(n2,/Sables muets/);assert.match(n2,/gare de fret/);
  assert.match(n8,/Sables muets/);assert.match(n8,/Secteur Zéro/);
  assert.match(src('hideout-links.js'),/level===8\?sablesCampaignURL\(characterId,location\.search\)/);
});

test('chapitre sans conversation : null ; chapitre suivant : jusqu\'au 20 exclu',()=>{
  assert.equal(smsThread(0,{}),null);assert.equal(smsThread(21,{}),null);
  assert.equal(nextChapterOf(1),2);assert.equal(nextChapterOf(19),20);assert.equal(nextChapterOf(20),null);assert.equal(nextChapterOf(null),null);
});

test('heures et délais : format HH:MM croissant, délais bornés',()=>{
  let last=-1;
  for(let i=0;i<12;i++){const c=smsClock(i,3);assert.match(c,/^\d\d:\d\d$/);const [h,m]=c.split(':').map(Number);assert.ok(h*60+m>last);last=h*60+m;}
  for(const m of [{from:'antony',text:'ok'},{from:'mara',text:'x'.repeat(400)},{from:'player',text:'x'.repeat(400)}]){
    const d=smsDelay(m,1);assert.ok(d>=500&&d<=2700,String(d));
  }
});

test('le compte rendu des niveaux passe par la conversation en mode Histoire, et garde la fiche écrite en « Rejouer »',()=>{
  const h=src('hideout-links.js');
  assert.match(h,/readStoryMode\(safeStorage\(\)\)==='story'/);
  assert.match(h,/mountMissionSms\(doc,parent/);
  assert.match(h,/data-hideout-return|dataset\.hideoutReturn/,'le bouton de retour garde son attribut (niveau 20 le focalise)');
  assert.match(h,/Compte rendu · Mission/,'la fiche écrite reste pour le mode Rejouer');
});

test('trois boutons : Accueil, Mission suivante, Retour planque ; les liens des niveaux remplacent la suite par défaut',()=>{
  const s=src('mission-sms.js');
  assert.match(s,/home\.textContent='Accueil'/);assert.match(s,/'Retour planque'/);assert.match(s,/'Mission suivante'/);
  assert.match(s,/nav\.hidden=true/,'les boutons attendent la fin de la conversation');
  assert.match(s,/nav\.hidden=false/);
  assert.match(s,/pw-debrief-actions pw-sms-actions/,'les niveaux qui complètent le compte rendu retrouvent leur conteneur');
  assert.match(s,/a\[data-debrief-next\],a\[data-m04-next\],a\.bis-next/);
});

test('icônes : l\'interlocuteur (Tony ou Mara) à gauche, le joueur (GHJU ou LYLU) à droite ; images présentes',()=>{
  const s=src('mission-sms.js');
  assert.match(s,/if\(npc\)r\.append\(a,node\);else r\.append\(node,a\)/);
  for(const f of ['mara','antony','ghju','lylu'])assert.ok(fs.statSync(new URL('../dist/art/sms/'+f+'.webp',import.meta.url)).size>2000,f);
});
