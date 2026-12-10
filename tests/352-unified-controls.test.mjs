import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');

test('M02 mobile touch swipes the right half without triggering fire',()=>{
 const input=src('level2-input.js'),runner=src('../tests/fixtures/retired-m02/level2-test.js.txt');
 assert.match(input,/e\.clientX<innerWidth\*\.5/);
 assert.match(input,/lookDX\+=/);
 assert.doesNotMatch(input,/id="m02-look"/);
 assert.match(runner,/e\.button!==0\|\|e\.pointerType!=='mouse'/);
 assert.match(runner,/yaw-=\(touch\.lookDX\|\|0\)\*\.004\*sensitivity/);
 assert.match(runner,/touch\.lookDX=touch\.lookDY=0/);
});
test('M02 retains the shared RLH mobile control positions',()=>{
 const css=src('mobile-controls-v7.css'),html=src('../tests/fixtures/retired-m02/level2-test.html.txt');
 assert.match(html,/mobile-controls-v7\.css/);
 for(const a of ['aim','jump','fire']){
  assert.ok(css.includes(`button[data-m02="${a}"]`),`M02 button ${a}`);
 }
 assert.match(css,/#m02-touch-controls #m02-look\s*\{display:none!important/);
 assert.match(css,/#m02-touch-controls #m02-move/);
 assert.match(css,/body\.playing \.game-hud #aim-button/);
 assert.match(css,/body\.playing \.game-hud #jump-button/);
 assert.match(css,/body\.playing \.game-hud #fire-button/);
});
