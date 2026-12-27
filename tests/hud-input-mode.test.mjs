import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHudInputMode} from '../dist/hud-input-mode.js';
const pad=()=>({index:0,connected:true,axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))});
test('controller hides touch HUD only on a real input, touch returns it without disconnect',()=>{
 const s=createHudInputMode(),p=pad();assert.equal(s.sample([p]),'touch');
 p.axes[1]=-.55;assert.equal(s.sample([p]),'pad');p.axes[1]=0;assert.equal(s.sample([p]),'pad','neutral retains clear HUD');
 assert.equal(s.touch(),'touch');assert.equal(s.sample([p]),'touch');
 p.buttons[5].pressed=true;assert.equal(s.sample([p]),'pad');s.touch();assert.equal(s.sample([p]),'touch','same held button cannot rehide');
 p.buttons[5].pressed=false;s.sample([p]);p.axes[0]=.8;assert.equal(s.sample([p],{touching:true}),'touch');
 assert.equal(s.sample([p]),'touch','a held stick after touching does not rehide');p.axes[0]=0;s.sample([p]);p.axes[1]=-1;assert.equal(s.sample([p]),'pad');
 assert.equal(s.sample([]),'touch','disconnect makes touch controls accessible');
});
test('clear HUD selectors hide touch chrome and keep upper vitals/ammo/companion and gear dialog',()=>{
 const css=readFileSync(new URL('../dist/hud-input-mode.css',import.meta.url),'utf8'),shared=readFileSync(new URL('../dist/combat-hud.js',import.meta.url),'utf8');
 assert.match(shared,/installHudInputMode\(doc\)/);
 const hidden=css.split('visibility:hidden!important')[0];
 for(const klass of ['pw-hud-vitals','pw-hud-arms','pw-hud-companion','pw-hud-gear'])assert.ok(!hidden.includes(klass),klass);
 assert.match(css,/#m02-move/);assert.match(css,/#move-stick/);assert.match(css,/pw-hud-companion\{\s*position:absolute;top:var\(--pw-top\)!important/);
});
