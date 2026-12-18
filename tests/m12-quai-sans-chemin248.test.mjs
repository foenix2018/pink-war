import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {LOCKED_BUILDINGS,INTERACTIONS} from '../dist/m12-layout.js';

test('Level 12 no longer requests either deleted pedestrian-route revision or draws its guide marks',()=>{
 const src=readFileSync(new URL('../dist/m12-art.js',import.meta.url),'utf8');
 const entry=readFileSync(new URL('../dist/niveau12.js',import.meta.url),'utf8');
 const html=readFileSync(new URL('../dist/niveau12.html',import.meta.url),'utf8');
 assert.doesNotMatch(src,/m12-quay-links|parvis-pieton|legacyMarks246|liaison246|parvis247/);
 assert.doesNotMatch(html,/liaisons246|parvis247/);
 assert.match(entry,/(?:quai-sans-chemin-248|halle-cintree-249|quai-matieres-250)/);assert.match(html,/sans-chemin248/);
 assert.match(src,/quayPaint\(x,y\+\.077,z,\.085,1\.9,'quayLine',ang\)/);
});
test('Both new quay buildings, the departure hall, its mission and existing lighting remain installed',()=>{
 const src=readFileSync(new URL('../dist/m12-art.js',import.meta.url),'utf8');
 assert.match(src,/mountM12CivilQuay244/);assert.match(src,/mountM12FinalHall245/);assert.match(src,/planBridgeEmitters243/);
 for(const model of ['refit244/quai-civil-v244','refit245/halle-finale-v245']){
  assert.ok(existsSync(new URL('../dist/assets/m12/'+model+'-compact.glb.gz',import.meta.url)));
 }
 for(const p of [[70,30],[102,25],[121,41]])assert.ok(LOCKED_BUILDINGS.some(([x,z])=>x===p[0]&&z===p[1]));
 assert.ok(INTERACTIONS.some(o=>o.id==='evacuation'&&o.x===128&&o.z===49));
});
