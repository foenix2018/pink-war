import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');
test('the safe AEGIS HUD shares the campaign glass style, with no fire controls',()=>{
 const html=read('planque.html'),hud=html.slice(html.indexOf('id="refuge-hud"'),html.indexOf('id="refuge-menu"'));
 assert.match(html,/combat-hud\.css/);
 assert.match(hud,/id="vitals" class="pw-glass"/);
 for(const id of ['refuge-hp','refuge-shield','refuge-hp-bar','refuge-shield-bar','refuge-hero-name','refuge-menu-toggle'])assert.ok(hud.includes('id="'+id+'"'));
 assert.doesNotMatch(hud,/fire-button|data-pw-immersion="fire"/);
 assert.match(read('planque.js'),/game\.player\.shield\/\(game\.shieldCapacity\|\|1\)/);
});
test('the armory offers a real route to the nano workshop, not a bypass for campaign progression',()=>{
 const src=read('planque.js');
 assert.match(src,/VISEURS ET CELLULES · ATELIER NANO',\(\)=>\{closePanel\(\);workshopFamily=workshopFocus='optic';chooseStation\('workshop'\)/);
 assert.match(src,/id==='workshop'[\s\S]+?createNanoForgePanel/);
});
