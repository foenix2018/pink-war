import test from 'node:test';
import assert from 'node:assert/strict';
import {missionJournal} from '../dist/m01-narrative.js';
import {installM01Extension} from '../dist/m01-extension.js';
import {CampaignLevel1} from '../dist/campaign-level1.js';
import {createLevel1Obstacles} from '../dist/level1-layout.js';
import {INTERACTIONS} from '../dist/m01-extension-layout.js';
import {logFor, linesFor as m02Lines} from '../dist/m02-extension-story.js';
import {linesFor as m03Lines} from '../dist/m03-story.js';
import {linesFor as m04Lines} from '../dist/m04-story.js';
import {chapterStory} from '../dist/story-chapters.js';

test('VEILLE-4 source and retransmission stay distinct in the physical journals', () => {
  assert.match(missionJournal('archive').lines[0], /RETRANSMISSION : RELAIS INDÉPENDANT · SOURCE NON LOCALISÉE/);
  assert.match(missionJournal('investigation').lines[2], /source est aux Archives végétales/);
});
for (const hero of ['ghju','lylu']) {
  test(`${hero}: restored VEILLE-4 can be reread, but isn't required to leave`, () => {
    const heard = [], g = new CampaignLevel1(createLevel1Obstacles(), () => .5, hero);
    const ext = installM01Extension(g, {say: id => heard.push(id)});
    const save = {version: 1, characterId: hero, stage: 'x-depart', reads: ['registre'], opened: ['accueil'], done: ['copie']};
    assert.ok(ext.restoreCheckpoint(save));
    g.state = 'playing';
    const move = id => {const {x,z,y} = INTERACTIONS.find(i => i.id === id);Object.assign(g.player, {x,z,elevation:y});};
    assert.equal(ext.takeJournal(), null);
    move('copie');
    assert.match(g.getInteraction().label, /RELIRE/);
    assert.ok(g.interact());
    const reread = ext.takeJournal();
    assert.equal(reread.id, 'registre');
    assert.equal(reread.then, 'copieOk');
    ext.say(reread.then);
    assert.ok(g.interact());
    ext.say(ext.takeJournal().then);
    assert.deepEqual(heard, ['copieOk']);
    assert.equal(ext.hold, null);
    assert.equal(g.stage, 'x-depart');
    assert.ok(ext.restoreCheckpoint(save)); // a second load can take the lift unread
    g.enemies = [];
    move('monte-charge');
    assert.ok(g.interact());
    assert.equal(g.stage, 'x-fin');
  });
  test(`${hero}: chapter 3 reacts to the choice and direct entry does not invent a choice`, () => {
    assert.match(m02Lines('fin', hero).map(l => l.text).join(' '), /module de décryptage|module nous aidera/);
    assert.match(m03Lines('intro', hero).map(l => l.text).join(' '), /convoi 02/);
    for (const [choice, cue] of [['escort',/quatorze du conteneur 03/],['proof',/six caisses HELIX du 03/]]) {
      const lines = m03Lines('ines', hero, choice);
      assert.deepEqual(lines.map(l => l.who), ['ines','ines',hero,'ines']);
      assert.match(lines[1].text, cue);
      assert.match(JSON.stringify(chapterStory(2,hero,choice)), /convoi 02/);
    }
    assert.deepEqual(m03Lines('ines',hero).map(l => l.who), ['ines']);
    assert.deepEqual(m03Lines('ines',hero,'invalid'), m03Lines('ines',hero));
  });
}
test('the Kessler instruction precedes the cargo change; the loading slip corroborates the intercept', () => {
  assert.match(logFor('kessler').lines[0], /doivent.*convoi 02/);
  assert.match(logFor('radio').lines[1], /Convoi 02 parti.*A-1 à A-6.*reporté au 03/);
  assert.match(logFor('bordereau').lines[1], /A-1 à A-6.*Reportées du convoi 02/);
});

test('N04 follows the sighting from the correct perspective without revealing the companions', () => {
  for (const [hero, colour] of [['ghju','bleu'],['lylu','rose']]) {
    const text = m04Lines('fin',hero).map(line => line.text).join(' ');
    assert.match(m03Lines('treuilOk',hero).map(line => line.text).join(' '), new RegExp(colour,'i'));
    assert.match(text,new RegExp(colour+'.*échangeur','i'));
    assert.doesNotMatch(text,/Gabrielle|Carla|ma sœur|sait que j’existe/i);
    assert.match(text,/ressemble/);
  }
});
