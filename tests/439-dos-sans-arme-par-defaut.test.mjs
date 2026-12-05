import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {readHideoutProfile,LOADOUT_REVISION,missionSidearm} from '../dist/hideout-state.js';
import {createBackRack} from '../dist/hero-gear.js';
import {stationMenu} from '../dist/planque-vr-stations.js';
import {WEAPONS} from '../dist/game-logic.js';

function storage(entries={}){const data=new Map(Object.entries(entries));return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};}
const saved=(hero,s)=>storage({['pink-wars-hideout-v1-'+hero]:JSON.stringify({version:1,owned:[0,1,7,8],selectedWeapon:null,...s})});

test('a fresh refuge packs no long gun: only the hero’s pistol',()=>{
 for(const hero of ['ghju','lylu']){const p=readHideoutProfile(hero,storage());assert.deepEqual(p.missionWeapons,[]);assert.equal(p.loadoutRevision,LOADOUT_REVISION);}
 const src=readFileSync(new URL('../dist/planque.js',import.meta.url),'utf8');
 assert.doesNotMatch(src,/\[profile\.selectedWeapon,8\]/,'no VORTEX AR-7 added by default');
 assert.match(src,/const preferred=profile\.missionWeapons;/);
});

test('older saves lose the silent VORTEX default once; a long gun chosen since is kept',()=>{
 assert.deepEqual(readHideoutProfile('ghju',saved('ghju',{missionWeapons:[7,8]})).missionWeapons,[7]);
 assert.deepEqual(readHideoutProfile('lylu',saved('lylu',{missionWeapons:[0,8]})).missionWeapons,[0]);
 assert.deepEqual(readHideoutProfile('ghju',saved('ghju',{missionWeapons:[7,1]})).missionWeapons,[7,1],'another long gun was a real choice');
 assert.deepEqual(readHideoutProfile('ghju',saved('ghju',{missionWeapons:[7,8],loadoutRevision:LOADOUT_REVISION})).missionWeapons,[7,8],'chosen at the armory after the change');
});

test('the back stays empty with the pistol alone, and carries a long gun only when it is packed and not in hand',()=>{
 for(const hero of ['ghju','lylu']){
  const back=new T.Group(),hips=new T.Group(),rack=createBackRack(T,back,hips,{hero}),sidearm=missionSidearm(hero);
  const gun={userData:{createStowed:i=>{const g=new T.Group();g.name='Arme emportée '+i;g.add(new T.Mesh(new T.BoxGeometry(.05,.1,.6)));return g;}}};
  rack.update(gun,[sidearm],null);assert.equal(back.children.length,0,'nothing on the back');
  rack.update(gun,[sidearm,8],null);assert.ok(back.children.some(o=>o.name==='Arme emportée 8'),'packed long gun on the back');
  rack.update(gun,[sidearm,8],8);assert.equal(back.children.length,0,'in hand, not on the back');
 }
});

test('armory, screen and VR: an explicit “no long gun” choice',()=>{
 const src=readFileSync(new URL('../dist/planque.js',import.meta.url),'utf8');
 assert.match(src,/function chooseDorsalWeapon\(index\)\{\n if\(index===null\)/);
 assert.match(src,/data-hub-weapon="none"|hubWeapon='none'/);
 const calls=[],ctx=packed=>({game:{characterId:'lylu',weaponIndex:0,hideoutLoadout:packed?[0,1]:[0],ownedWeapons:new Set([0,1]),isWeaponAvailable:()=>true,nanoWeaponAllowed:i=>i<4,missionLevel:3},
  weapons:WEAPONS,actions:{selectWeapon:i=>calls.push(i)}});
 let m=stationMenu('weapons',ctx(false)),none=m.buttons.at(-1);
 assert.equal(none.label,'Aucune arme longue');assert.equal(none.active,true);assert.match(m.body[0],/aucune/);
 m=stationMenu('weapons',ctx(true));none=m.buttons.at(-1);assert.equal(none.active,false);assert.match(m.body[0],/NEXUS V9, dans le dos/);
 assert.equal(none.label,'Reposer l’arme');assert.match(none.sub,/NEXUS V9 · rien dans le dos/);
 none.onSelect();assert.deepEqual(calls,[null]);
});

test('a “Reposer l’arme” button, with or without the armour: refuge menu and armory',()=>{
 const html=readFileSync(new URL('../dist/planque.html',import.meta.url),'utf8'),src=readFileSync(new URL('../dist/planque.js',import.meta.url),'utf8');
 assert.match(html,/<button id="stow-weapon" type="button" hidden>Reposer l’arme<\/button>/);
 assert.match(src,/function stowLongGun\(\)\{/);
 assert.match(src,/\$\('stow-weapon'\)\.onclick=\(\)=>\{if\(stowLongGun\(\)\)/);
 assert.match(src,/primary\('REPOSER L’ARME · '/);
 // The button only depends on the packed long gun, never on the civil/armour mode.
 const hud=src.slice(src.indexOf('function refreshRefugeHud'),src.indexOf('function refreshRefugeHud')+1400);
 assert.match(hud,/stow\.hidden=packed==null/);assert.doesNotMatch(hud.slice(hud.indexOf('stow-weapon'),hud.indexOf('stow-weapon')+300),/civilMode/);
});
