import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');

test('La moitié droite tactile est réservée à la caméra sur le moteur Pink Wars',()=>{
  const src=read('game.js');
  assert.match(src,/e\.pointerType!=='mouse'\s*&&\s*e\.clientX\s*<\s*window\.innerWidth\*\.5/);
  assert.match(src,/canvas\.addEventListener\('pointermove'/);
});
test('La disposition tactique commune place viser au centre, sauter au-dessus, tirer à droite',()=>{
  const html=read('index.html'),css=read('mobile-controls-v7.css');
  assert.match(html,/mobile-controls-v7\.css/);
  assert.match(css,/#look-stick\s*\{\s*display:\s*none/);
  assert.match(css,/#aim-button/);assert.match(css,/#jump-button/);assert.match(css,/#fire-button/);
  assert.match(css,/left:\s*50%/);assert.match(css,/right:\s*max\(12px/);
});
