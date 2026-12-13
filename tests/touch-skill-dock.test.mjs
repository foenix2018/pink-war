import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dockTouchSkill} from '../dist/combat-touch-skills.js';

test('live skill moves only when the HUD has a touch slot',()=>{
 const button={parentNode:null},slot={append(b){b.parentNode=this;this.writes=(this.writes||0)+1;}};
 const hud={dataset:{touchSkills:'true'},querySelector(s){assert.equal(s,'[data-pw-skill-slot="grapple"]');return slot;},append(b){b.parentNode=this;}};
 dockTouchSkill(hud,button,'grapple');assert.equal(button.parentNode,slot);
 dockTouchSkill(hud,button,'grapple');assert.equal(slot.writes,1);
 delete hud.dataset.touchSkills;dockTouchSkill(hud,button,'grapple');assert.equal(button.parentNode,hud);
 dockTouchSkill(undefined,button,'grapple');assert.equal(button.parentNode,hud);
});

test('one shared touch tray keeps the native actions and resets visibility safely',()=>{
 const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
 const h=read('combat-hud.js'),s=read('combat-touch-skills.js'),css=read('combat-hud.css');
 assert.match(h,/mountTouchSkills\(doc,root,\{grenade:grenadeButton,charge:chargeButton\}\)/);
 assert.match(h,/function reset\(\)\{touchSkills.setOpen\(false\)/);
 assert.match(h,/else if\(kind==='grenade'\)\{if\(canLaunch\(\)\)onAction\?\.\('charge'\)/);
 assert.match(s,/panel.inert=!open/);assert.match(s,/aria-expanded/);assert.match(s,/aria-label="Fermer les compétences"/);
 for(const [file,skill] of [['grapple-controls','grapple'],['arc-controls','arc'],['projected-shield-controls','shield']])
  assert.match(read(file+'.js'),new RegExp("dockTouchSkill\\(\\w+,button,'"+skill+"'\\)"));
 assert.match(css,/prefers-reduced-motion:reduce[^{]*\{\.pw-mobile-skills\{transition:none/);
 assert.match(css,/orientation:landscape.*max-height:540px/);
});

test('touch circles use the fist and suppress visible writing but keep accessible names',()=>{
 const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
 const h=read('combat-touch-skills.js'),css=read('combat-hud.css');
 assert.match(h,/charge\.querySelector\('svg'\)\.outerHTML=hudIcon\('melee'\)/);
 assert.match(h,/aria-label="Compétences"/);assert.doesNotMatch(h,/<span>Compétences<\/span>/);
 assert.match(css,/height:var\(--pw-orb-size\).*border-radius:50%/);
 assert.match(css,/jump.*::after\{\s*content:none!important;display:none!important/);
});

test('the mobile action column no longer duplicates the charge button',()=>{
 const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
 const h=read('combat-hud.js'),s=read('combat-touch-skills.js');
 assert.doesNotMatch(h,/data-armor="melee"|meleeButton/);
 assert.doesNotMatch(s,/pw-mobile-melee/);
 assert.match(h,/touchActionLayer.append\(crouchButton,grenadeButton,chargeButton\)/);
 assert.match(s,/charge\.querySelector\('svg'\)\.outerHTML=hudIcon\('melee'\)/);
});
