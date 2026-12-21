import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mountCombatVitals,timerDigitLayout,vitalsDiscState} from '../dist/combat-vitals-disc.js';

test('health and shield use separate engine values and bounded fills',()=>{
 assert.deepEqual(vitalsDiscState({hp:82,shield:63,shieldCapacity:100}),{hp:82,hpFill:82,shield:63,shieldFill:63,hasShield:true});
 assert.deepEqual(vitalsDiscState({hp:102,shield:8,shieldCapacity:0}),{hp:100,hpFill:100,shield:0,shieldFill:0,hasShield:false});
 assert.deepEqual(vitalsDiscState({hp:17.2,shield:90,shieldCapacity:60}),{hp:18,hpFill:17.2,shield:60,shieldFill:100,hasShield:true});
 assert.deepEqual(vitalsDiscState({hp:-1,shield:0,shieldCapacity:60}),{hp:0,hpFill:0,shield:0,shieldFill:0,hasShield:true});
});
test('timer compacts three digits, centres one digit and retains zero',()=>{
 assert.equal(timerDigitLayout(100).paths.filter(Boolean).length,3);
 assert.match(timerDigitLayout(100).transform,/scale\(0.79\)/);
 assert.equal(timerDigitLayout(82).paths.filter(Boolean).length,2);
 assert.equal(timerDigitLayout(0).paths.filter(Boolean).length,1);
});
test('only changed HUD values write DOM attributes; fully depleted rings leave no dot',()=>{
 const make=()=>({attributes:{},calls:0,setAttribute(k,v){this.attributes[k]=v;this.calls++;}});
 const hp=make(),shield=make(),group=make(),digits=make();digits.children=[make(),make(),make()];
 const nodes={'.pw-vitals-health-progress':hp,'.pw-vitals-shield-progress':shield,'[data-vitals-shield-ring]':group,'.pw-vitals-digits':digits};
 const host=make();host.querySelector=()=>({querySelector:k=>nodes[k]});host.insertAdjacentHTML=(_,html)=>{host.html=html;};
 const h=mountCombatVitals(host);
 assert.match(host.html,/translate\(28 6\.8\) scale\(\.79\)" stroke="#55bbff"/);
 assert.match(host.html,/translate\(28 41\.9\) scale\(\.83\)" stroke="#ff65a9"/);
 const s={hp:82,shield:63,shieldCapacity:100};
 h.update(s);assert.equal(hp.attributes['stroke-dasharray'],'82 100');
 assert.equal(shield.attributes['stroke-dasharray'],'63 100');
 const prev=[host,hp,shield,group,digits,...digits.children].map(x=>x.calls);
 h.update(s);assert.deepEqual([host,hp,shield,group,digits,...digits.children].map(x=>x.calls),prev);
 h.update({...s,shield:0});assert.equal(shield.attributes.visibility,'hidden');assert.equal(hp.attributes.visibility,'visible');
 h.update({hp:0,shield:0,shieldCapacity:0});assert.equal(hp.attributes.visibility,'hidden');assert.equal(group.attributes.opacity,'.45');
});
test('shared HUD uses the disc in place of its horizontal bars',()=>{
 const js=readFileSync(new URL('../dist/combat-hud.js',import.meta.url),'utf8');
 const css=readFileSync(new URL('../dist/combat-liquid-glass.css',import.meta.url),'utf8');
 assert.match(js,/mountCombatVitals\(vitals\)/);assert.match(js,/vitalsDisc\.update\(s\)/);assert.doesNotMatch(js,/class="pw-hud-numbers"/);
 assert.match(css,/box-sizing:border-box;width:auto;aspect-ratio:1\/1;padding:0/);
});
test('the Creuset and both interludes share the campaign HUD',()=>{
 for(const level of ['m01-creuset-play.js','niveau21.js','i2-play.js']){
  const js=readFileSync(new URL('../dist/'+level,import.meta.url),'utf8');
  assert.match(js,/import .*mountCombatHud.*combat-hud\.js/,level);
  assert.match(js,/mountCombatHud\(\{/m,level);
 }
});
