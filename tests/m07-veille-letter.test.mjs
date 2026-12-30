import test from 'node:test';
import assert from 'node:assert/strict';
import {VEILLE_LETTER_ID,veilleLetter,attachVeilleReference} from '../dist/m07-veille-letter.js';
import {logFor,LOGS} from '../dist/m07-story.js';
import {INTERACTIONS} from '../dist/m07-layout.js';
test('VEILLE contains a discoverable archive letter for both heroes',()=>{
 const interaction=INTERACTIONS.find(x=>x.log===VEILLE_LETTER_ID);
 assert.equal(interaction.physical,false);
 assert(interaction.y>0&&interaction.radius<1.2);
 for(const hero of ['ghju','lylu']){
  assert(veilleLetter(hero).lines[2].startsWith(hero.toUpperCase()));
  assert.equal(logFor(VEILLE_LETTER_ID,hero).stamp,LOGS[VEILLE_LETTER_ID](hero).stamp);
 }
});
test('read letter connects the later dossier without altering an unread playthrough',()=>{
 const dossier=logFor('dossier');
 assert.equal(attachVeilleReference(dossier,[]),dossier);
 const replay=attachVeilleReference(dossier,[VEILLE_LETTER_ID]);
 assert.equal(replay.lines.length,dossier.lines.length+1);
 assert.match(replay.lines.at(-1),/avec le badge de l’équipe/);
 // la parenté des sphères ne se découvre qu'au niveau 15
 assert.doesNotMatch(replay.lines.join(' '),/GAB-1|CAR-14|personnes/);
});
