// Canon : GHJU et LYLU vivent au même endroit (refuge d'AEGIS) et n'ont jamais été séparés.
// Seules Gabrielle et Carla (les cadettes) ont été perdues. Ce test garde les textes visibles du jeu cohérents.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
const ROOT=join(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(join(ROOT,p),'utf8');
const FILES=['dist/m03-story.js','dist/m06-story.js','dist/m07-story.js','dist/m08-story.js','dist/m09-story.js','dist/m09-reunion-rules.js',
 'dist/ligne9-story.js','dist/prequel-story.js','dist/mission-debrief-copy.js','dist/hideout-state.js','dist/mission-sms-script.js','dist/entry.js',
 'dist/game.js','dist/index.html','dist/galerie.html','dist/menus-concepts.js','dist/mission-briefing.js','dist/story-map-data.js','dist/niveau9.html',
 'docs/pink-wars/BIBLE_NARRATIVE_V2_HERITIERS_DU_SILENCE.md'];
const BANNED=[/se sont retrouvés/,/se retrouvent enfin/,/cherche (son frère|sa sœur)/i,/Retrouver l’autre/,/sœur et frère séparés/,/Séparée? de (son frère|sa sœur)/,/Séparé de sa sœur/,
 /toujours séparés/,/identité (de la personne )?n’est pas confirmée/,/ne l’ai plus revu/,/Sept ans, (GAB|CARA)/,/se cherchent/,/vous vous retrouvez en personne/,
 /Retrouver GHJU et LYLU/,/depuis leur séparation/,/grandi loin de sa sœur/,/aînés ont grandi séparément/,/a grandi de l’autre côté de Vesper/];
test('aucun texte visible ne suggère que GHJU et LYLU ont été séparés',()=>{
 for(const f of FILES){const s=read(f);for(const re of BANNED)assert.doesNotMatch(s,re,`${f} : ${re}`);}
});
test('le canon dit qu’ils vivent ensemble au refuge d’AEGIS',()=>{
 const bible=read('docs/pink-wars/BIBLE_NARRATIVE_V2_HERITIERS_DU_SILENCE.md');
 assert.match(bible,/n’ont jamais été séparés/);assert.match(bible,/grandi avec sa sœur GHJU, au refuge d’AEGIS/);
 assert.match(read('dist/index.html'),/inséparables/);assert.match(read('dist/galerie.html'),/jamais été séparée/);
 assert.match(read('dist/prequel-story.js'),/ont grandi ensemble au refuge, sans jamais se quitter/);
 assert.match(read('dist/hideout-state.js'),/ont fait leur jonction/);
});
test('au chapitre 3, le pont coupe seulement la liaison radio entre les deux bretelles',async()=>{
 const m03=await import('../dist/m03-story.js');
 const l=m03.linesFor('treuilOk','lylu').map(x=>x.text).join(' '),g=m03.linesFor('treuilOk','ghju').map(x=>x.text).join(' ');
 assert.match(l,/GHJU tient la bretelle/);assert.match(g,/LYLU tient sa position/);
 assert.match(m03.ENDING.text.lylu,/vous repartez ensemble/);
});
test('la verrière du chapitre 9 est une jonction, pas des retrouvailles',async()=>{
 const r=await import('../dist/m09-reunion-rules.js');
 const all=[...r.REUNION_DIALOGUE,...r.SPHERE_DIALOGUE].map(x=>x.text).join(' ');
 assert.doesNotMatch(all,/vraiment là|Enchantée|discours/);assert.match(all,/accès/);
});
