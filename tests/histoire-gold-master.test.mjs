import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rocheTombee,halte,conversation} from '../dist/vallee-gardes.js';
const lire=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const gold=lire('docs/pink-wars/BIBLE_NARRATIVE_V4_GOLD_STANDARD.md');

test('L’histoire gold master fait foi et la règle est inscrite dans les instructions de création',()=>{
 assert.match(gold,/Gold Standard/);assert.match(gold,/unique référence narrative/);
 assert.match(lire('AGENTS.md'),/impérativement\*\* \[la bible V4 — Gold Standard\]\(docs\/pink-wars\/BIBLE_NARRATIVE_V4_GOLD_STANDARD\.md\)/);
});

test('Les textes du jeu suivent les faits du gold master',()=>{
 const mara=lire('dist/signature-story.js');assert.match(mara,/C’est lui qui me l’avait demandé, la veille au soir/);
 assert.match(lire('dist/m15-story.js'),/le jour où nous chanterions La Veillée/);
 assert.match(lire('dist/m18-story.js'),/aucune clé n’agit sous la contrainte/);
 assert.doesNotMatch(lire('dist/i3-recit.js'),/personne n’est mort/);
 assert.match(lire('dist/epilogue-scenario.js'),/Alors arrête d’attendre/);
});

test('Après la contre-attaque, la sergente Roche n’est plus à l’entrée',()=>{
 assert.equal(rocheTombee([16]),false);assert.equal(rocheTombee([16,17]),true);assert.equal(rocheTombee([16],true),true);
 assert.match(halte('ghju','apres',true),/^BASTIEN — GHJU/);
 assert.ok(conversation('bastien','lylu','mara',true).sujets.some(([q])=>q==='Et la sergente ?'));
 assert.ok(!conversation('bastien','lylu','mara').sujets.some(([q])=>q==='Et la sergente ?'));
});

test('Kessler se rend au chapitre 17 ; au 18, c’est l’ingénieure qui témoigne',async()=>{
 const m17=await import('../dist/m17-story.js'),m18=await import('../dist/m18-story.js');
 assert.ok(m17.linesFor('s7-2').some(l=>l.who==='kessler'&&/Je me rends/.test(l.text)));
 assert.match(m18.linesFor('intro').map(l=>l.text).join(' '),/ingénieure/);
 assert.doesNotMatch(lire('dist/m18-layout.js'),/Retrouver Kessler/);
});
