import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=file=>readFileSync(new URL('../dist/'+file,import.meta.url),'utf8');

test('common glass loads after original HUD layout and retains opaque controls',()=>{
 const js=read('combat-hud.js'), css=read('combat-liquid-glass.css');
 assert.ok(js.indexOf('doc.head.append(link)')<js.indexOf('combat-liquid-glass.css'));
 assert.match(css,/pw-hud-opaque/);
 assert.match(css,/prefers-reduced-transparency:reduce/);
 assert.match(css,/--pw-glass-filter:none/);
 assert.match(css,/pw-mobile-skills/);assert.match(css,/fracture-pause/);assert.match(css,/pw-comms/);
 assert.doesNotMatch(css,/font-size:0/);
});

test('long numbers are compacted rather than replaced; weapon details stay within their panel',()=>{
 const js=read('combat-hud.js'), css=read('combat-liquid-glass.css');
 assert.match(js,/dataset.digits=digitFit/);
 assert.match(js,/text\('hp',hpLabel\);text\('shield',shieldLabel\)/);
 assert.match(css,/data-digits=wide/);
 assert.match(css,/grid-template-rows:10px 20px 10px/);
 assert.match(css,/position:static;grid-row:3;min-width:0;max-width:100%/);
 assert.match(css,/text-overflow:ellipsis/);
});
