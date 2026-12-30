import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {linesFor as m16} from '../dist/m16-story.js';
import {linesFor as m17,LOGS as log17} from '../dist/m17-story.js';
import {linesFor as m18,LOGS as log18} from '../dist/m18-story.js';
import {missionDebriefCopy} from '../dist/mission-debrief-copy.js';
const text=ls=>ls.map(l=>l.text).join(' ');
test('N16 : les quatre réagissent et les sœurs choisissent leurs noms',()=>{
 assert.match(text(m16('diagnosis')),/Le transfert a détruit/);
 assert.match(text(m16('gab')),/Les deux me vont/);
 assert.match(text(m16('car')),/moi qui le choisis/);
 assert.deepEqual(m16('truth').map(l=>l.who),['ghju','cara','lylu','gaby']);
 assert.match(text(m16('truth')),/m’appeler ton drone/);
 assert.match(readFileSync(new URL('../dist/niveau16.js',import.meta.url),'utf8'),/if\(id==='truth'\)subtitles\.unshift/);
});
test('N17 : preuves répliquées sans proclamer la libération de Vesper',()=>{
 assert.match(text(m17('intro')),/AEGIS.*Épars.*techniciens du Directoire/);
 assert.match(text(m17('s4-1')),/hors antenne/);
 assert.match(text(m17('s7-2')),/ne tient pas encore tout Vesper/);
 assert.equal(new Set(Object.values(log17).map(l=>l.title)).size,4);
 assert.match(missionDebriefCopy(17).learned,/en partie occupée/);
});
test('N18 : le protocole est validé, pas exécuté, ni autorisé par les deux sœurs',()=>{
 assert.match(text(m18('s4-2')),/pompes.*hôpitaux/);
 assert.deepEqual(m18('truth').map(l=>l.who),['gaby','lylu','cara','gaby','ghju']);
 assert.match(text(m18('truth')),/deux consciences indépendantes.*Qu’est-ce qui vous arrive.*on en reparle tous les quatre/);
 assert.match(text(m18('fin')),/validé, pas exécuté/);
 assert.match(missionDebriefCopy(18).next,/accord de Gabrielle et Carla avant toute coupure/);
 assert.equal(new Set(Object.values(log18).map(l=>l.title)).size,4);
});

test('N19 officiel : la rencontre donne accès à CONVERGENCE, pas le contrôle du réseau',()=>{
 const next=missionDebriefCopy(19);
 assert.match(next.learned,/par l’intérieur.*ORDRE contrôle toujours le réseau/);
 assert.match(next.next,/Aucune coupure sans l’accord de Gabrielle et Carla/);
 const n19=readFileSync(new URL('../dist/niveau19.js',import.meta.url),'utf8');
 assert.match(n19,/L’accès à CONVERGENCE passe par l’intérieur/);
 assert.doesNotMatch(n19,/fin du niveau indépendant/);
});
