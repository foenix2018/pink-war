import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {linesFor as m13,ENDING as E13} from '../dist/m13-story.js';
import {linesFor as m14,ENDING as E14} from '../dist/m14-story.js';
import {FAMILY_TRUTH_LINES as truth,familyTruthLineAt,linesFor as m15} from '../dist/m15-story.js';
import {familyPhase} from '../dist/m15-family-memory.js';
import {HOLDS,INTERACTIONS} from '../dist/m15-layout.js';
import {missionDebriefCopy} from '../dist/mission-debrief-copy.js';

const words=lines=>lines.map(l=>l.text).join(' ');
test('BIO-LAB and Tower add evidence, not identities or a final victory',()=>{
 assert.match(words(m13('research-data')),/aucun nom/);
 assert.match(E13.text.ghju,/identités restent scellées/);
 assert.doesNotMatch(JSON.stringify(E14),/Gabrielle|Carla/);
 assert.match(words(m14('upload')),/coordonnées.*d’où/);
 assert.match(words(m14('fin')),/Pas le reste du réseau/);
 assert.match(missionDebriefCopy(14).learned,/pas l’ensemble/);
});
test('N15 lines have distinct speakers and follow the real archive phases within the existing duration',()=>{
 assert.deepEqual(truth.map(l=>l.who),['mere','pere','mere','mere','gaby','cara','ghju','lylu']);
 assert.equal(familyTruthLineAt(22.8),null);
 assert.equal(familyTruthLineAt(32).who,'lylu');
 assert.equal(familyTruthLineAt(HOLDS.truth),null);
 for(const l of truth){
  assert.equal(familyTruthLineAt((l.at+l.until)/2),l);
  assert.ok(l.speaker?.name&&l.until<=HOLDS.truth);
 }
 assert.equal(familyPhase(truth[6].at,false),'reconnaissance');
 assert.equal(HOLDS.truth,35);
 assert.match(words(m15('truth')),/berceuse.*Gabrielle.*Carla.*Prends ton temps/);
 for(const id of ['pod-c','pod-d','truth'])assert.doesNotMatch(INTERACTIONS.find(i=>i.id===id).label,/Gabrielle|Carla|CAR-14/i);
 const entry=readFileSync(new URL('../dist/niveau15.js',import.meta.url),'utf8');
 assert.match(entry,/familyTruthLineAt\(hold.total-hold.remaining\)/);
 assert.match(entry,/setFamilyProgress\?\.\(hold\?\.name==='truth'\?hold.total-hold.remaining:null\)/);
});
