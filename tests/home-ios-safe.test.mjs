import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('../dist/home-poster.css',import.meta.url),'utf8');
const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
test('portrait phone uses safe-area and extends original art on splash and lobby',()=>{
 assert.match(css,/--pw-portrait-top:max\(31px,env\(safe-area-inset-top,0px\)\)/);
 assert.match(css,/#welcome-art\.pw-home-backdrop picture,#pw-title-splash \.pw-home-backdrop picture/);
 assert.match(css,/height:calc\(var\(--pw-portrait-bottom\) \+ 1px\)/);
 assert.match(html,/poster\.currentSrc/);
});
test('iOS grid has an explicit common height and width, not an inferred aspect ratio',()=>{
 assert.match(css,/grid-template-columns:repeat\(3,var\(--pw-tile-side\)\)/);
 assert.match(css,/grid-auto-rows:var\(--pw-tile-side\)/);
 assert.match(css,/min-width:var\(--pw-tile-side\)!important;max-width:var\(--pw-tile-side\)!important/);
 assert.match(css,/min-height:var\(--pw-tile-side\)!important;max-height:var\(--pw-tile-side\)!important/);
});
