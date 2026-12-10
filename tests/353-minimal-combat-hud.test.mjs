import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read=path=>readFileSync(new URL('../dist/'+path,import.meta.url),'utf8');

test('M02 HUD hides debug and persistent prose, keeps HP ammo interaction prompt',()=>{
 const h=read('../tests/fixtures/retired-m02/level2-test.html.txt');
 assert.match(h,/id="pw-m02-minimal-hud"/);
 assert.match(h,/#hud #name,#hud #hint,#hud #stats,#hud #help\{display:none!important\}/);
 assert.match(h,/#hud #objective\{display:none/);
 assert.match(h,/body\.pw-objective-open #hud #objective\{display:block\}/);
 assert.match(h,/id="pwMission"/);
 assert.match(h,/id="pwSettings"/);
 assert.match(h,/id="hp"/);
 assert.match(h,/id="ammo"/);
 assert.match(h,/id="prompt"/);
});
test('M02 brief appears on objective stage changes only, help text invisible',()=>{
 const s=read('../tests/fixtures/retired-m02/level2-test.js.txt');
 assert.match(s,/let lastMinimalHudStage=-1;/);
 assert.match(s,/if\(stage!==lastMinimalHudStage\)/);
 assert.match(s,/setTimeout\(\(\)=>document\.body\.classList\.remove\('pw-objective-open'\),3600\)/);
});
test('Primary HUD removes only nonessential long tips',()=>{
 const c=read('mobile-controls-v7.css'),main=read('index.html');
 assert.match(c,/body\.playing #game-tip\{display:none!important\}/);
 assert.match(main,/mobile-controls-v7\.css\?v=3\.(6[3-9]|[7-9]\d)/,"3.63+: cache refreshed for the on-screen fire cluster");
 assert.match(c,/#m02-touch-controls/);
});
