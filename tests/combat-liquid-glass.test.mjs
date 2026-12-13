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

test('all safe modes receive the same finish without mounting combat controls',()=>{
 for(const [file,module] of [['planque.html','refuge'],['prologue.html','prologue'],['galerie.html','gallery']]){
  const h=read(file);assert.match(h,/combat-liquid-glass\.css\?v=verre-clair-1/);
  assert.match(h,new RegExp('data-pw-glass-module="'+module+'"'));assert.doesNotMatch(h,/pw-hud-engine-fire/);
 }
 const refuge=read('planque.html'),runtime=read('planque.js'),css=read('combat-liquid-glass.css');
 assert.match(refuge,/id="refuge-jump"[^>]+aria-label="Sauter"[^>]*><svg/);
 assert.match(runtime,/action.setAttribute\('aria-label',near.action\)/);
 assert.match(runtime,/restoreHudContrast\(document\)/);
 for(const id of ['#noxlab-hud','#training-hud','#epilogue-close','#refuge-menu'])assert.ok(css.includes(id),id);
 assert.match(read('galerie.html'),/gallery-glass-style'\)\.disabled=true/);
});

test('transparent centre and a masked glass rim preserve the scene and touches',()=>{
 const css=read('combat-liquid-glass.css');
 assert.match(css,/--pw-glass-filter:blur\(2\.5px\)/);
 assert.match(css,/--pw-glass-specular:conic-gradient/);
 assert.match(css,/border-radius:inherit;pointer-events:none/);
 assert.match(css,/-webkit-mask-composite:xor/);
 assert.match(css,/mask-composite:exclude/);
 assert.match(css,/--pw-glass-specular:none/);
});
