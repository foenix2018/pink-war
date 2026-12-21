import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ammoDiscFromGame,ammoDiscState,magazineTickPaths,mountAmmoDisc} from '../dist/combat-ammo-disc.js';

test('a magazine has one separate arc per slot, including nonstandard capacities',()=>{
 for(const size of [0,1,4,5,6,8,12,24,30,36,47,51]){
  const paths=magazineTickPaths(size);
  assert.equal(paths.length,size);
  assert.equal(new Set(paths).size,size);
  assert.ok(paths.every(path=>/^M[\d.]+ [\d.]+A20.6 20.6 0 0 1 [\d.]+ [\d.]+$/.test(path)));
 }
});
test('lit arcs represent loaded rounds, not pellets or the number of magazines',()=>{
 assert.deepEqual(ammoDiscState({ammo:3,capacity:8}),{count:3,slots:8,lit:3,melee:false});
 assert.deepEqual(ammoDiscState({ammo:0,capacity:36}),{count:0,slots:36,lit:0,melee:false});
 assert.deepEqual(ammoDiscState({ammo:30,capacity:36,melee:true}),{count:0,slots:0,lit:0,melee:true});
 assert.equal(ammoDiscState({ammo:23,capacity:47}).lit,23);
});
test('loading animation does not fabricate ammunition; melee has no cartridge',()=>{
 const make=()=>({attributes:{},calls:0,setAttribute(k,v){this.attributes[k]=v;this.calls++;}});
 const nodes=Object.fromEntries(['track','loaded','digits','cartridge','blade','operation'].map(k=>['.pw-ammo-'+k,make()]));
 nodes['.pw-ammo-digits'].children=Array.from({length:3},make);
 const button=make();
 button.querySelector=()=>({querySelector:k=>nodes[k]});
 button.insertAdjacentHTML=()=>{};
 const hud=mountAmmoDisc(button);
 const track=nodes['.pw-ammo-track'],loaded=nodes['.pw-ammo-loaded'],op=nodes['.pw-ammo-operation'];
 const s={weapon:'M–12',ammo:3,capacity:8,mode:{}};
 hud.update(s);
 assert.equal(track.attributes.d.match(/M/g).length,8);
 assert.equal(loaded.attributes.d.match(/M/g).length,3);
 const writes=Object.values(nodes).map(n=>n.calls);
 hud.update(s);assert.deepEqual(Object.values(nodes).map(n=>n.calls),writes);
 hud.update({...s,ammo:0,reloading:true,reloadProgress:.6});
 assert.equal(loaded.attributes.d,'');assert.equal(op.attributes['stroke-dasharray'],'60 100');
 hud.update({...s,ammo:0,melee:true,capacity:0},{meleeLabel:'Lame au sol'});
 assert.equal(nodes['.pw-ammo-cartridge'].attributes.visibility,'hidden');
 assert.equal(nodes['.pw-ammo-blade'].attributes.visibility,'visible');
 assert.match(button.attributes['aria-label'],/Lame au sol/);
});
test('the common HUD feeds actual chamber counts and retains the reload action',()=>{
 const js=readFileSync(new URL('../dist/combat-hud.js',import.meta.url),'utf8');
 assert.match(js,/Number\(weapon\.capacity\)/);
 assert.match(js,/Number\(game\?\.ammo\?\.\[game\?\.weaponIndex\]\)/);
 assert.match(js,/ammoDisc\.update\(s,/);
 assert.match(js,/class="pw-hud-reload" data-hud-action="reload"/);
 assert.doesNotMatch(js,/class="pw-hud-weapon-mode"/);
});
test('the headset draws the same magazine inside its existing canvas in both VR paths',()=>{
 for(const route of ['vr.js','mission-xr.js']){
  const js=readFileSync(new URL('../dist/'+route,import.meta.url),'utf8');
  assert.match(js,/createAmmoDiscPainter\(\)/,route);
  assert.match(js,/paintAmmo\(c,340,\d,\d+,ammoDiscFromGame\(game\)|paintAmmo\(c,340,\d,\d+,ammo,/,route);
  assert.doesNotMatch(js,/fillText\(['"](?:BALLES|MUNITIONS)['"]/,route);
  assert.match(js,/canvas\.width\s*=\s*512;\s*canvas\.height\s*=\s*112/,route);
 }
});

test('XR reads the selected weapon and its actual capacity through the engine',()=>{
 const g={weaponIndex:1,ammo:[12,7],weapon:{capacity:12,reload:2},reloadRemaining:.82};
 assert.deepEqual(ammoDiscFromGame(g),{count:7,slots:12,lit:7,melee:false,operation:.6});
 g.weapon={capacity:47};g.reloadRemaining=0;g.ammo[1]=35;
 assert.deepEqual(ammoDiscFromGame(g),{count:35,slots:47,lit:35,melee:false,operation:0});
});
