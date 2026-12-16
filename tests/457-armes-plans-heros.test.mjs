import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {buildGun, WEAPON_FRAME} from '../dist/weapons.js';
import {createCharacterKit} from '../dist/soldier.js';
import {makeGearVisual, GEAR_VISUALS} from '../dist/weapon-gear-models.js';
import {ArenaGame} from '../dist/game-logic.js';
import {configureNanoForge, collectResearchPlan, nanoWeapon} from '../dist/nano-forge.js';
import {RESEARCH_FINDS} from '../dist/research-finds.js';

// Les plans d'arme de GHJU et de LYLU se voient sur l'arme : base de chargeur évasée et sangle (GHJU, liseré rose),
// ressort apparent, culasse évidée et verrou rapide (LYLU, repères bleus).
const make = () => buildGun({mats: Object.fromEntries(['dark', 'steel', 'armor', 'armorLight', 'rose', 'pale', 'violet', 'cyan'].map(n => [n, new T.MeshStandardMaterial()])),
  gloves: createCharacterKit(new T.Texture()).gloves, sleeve: false, makeFlash: p => { const f = new T.Object3D(); p.add(f); return f; }});
const ids = parent => { const out = []; parent.traverse(o => { if (o.userData?.gear) out.push(o.userData.gear); }); return out; };
const box = o => { o.updateWorldMatrix(true, true); return new T.Box3().setFromObject(o); };

test('le catalogue : chaque plan d’arme de héros a son modèle, aucun accessoire n’en a', () => {
  const armes = RESEARCH_FINDS.filter(f => f.for !== 'nox' && f.kind === 'arme' && f.for);
  assert.deepEqual(armes.map(f => f.id).sort(), Object.keys(GEAR_VISUALS).sort(), 'un modèle par plan d’arme de héros');
  for (const f of armes) assert.equal(GEAR_VISUALS[f.id].hero, f.for, f.id);
  for (const f of RESEARCH_FINDS.filter(f => f.kind === 'accessoire' && f.for !== 'nox')) assert.equal(GEAR_VISUALS[f.id], undefined, f.id + ' : un accessoire de corps ne se pose pas sur l’arme');
});

test('pièces : groupe nommé, maillages sans ombre, inconnu = rien, couleur du héros', () => {
  const ctx = {min: [-.04, -.05, -.4], max: [.04, .16, .1], lowest: [0, -.05, .02], sideX: () => .035};
  assert.equal(makeGearVisual('inconnu', ctx), null);
  assert.equal(makeGearVisual('n12-sangle', null), null);
  for (const id of Object.keys(GEAR_VISUALS)) {
    const g = makeGearVisual(id, ctx); assert.ok(g, id); assert.equal(g.userData.gear, id);
    let meshes = 0, glowing = null; g.traverse(o => { if (o.isMesh) { meshes++; assert.equal(o.castShadow, false); if (o.material.emissive.r + o.material.emissive.g + o.material.emissive.b > .3) glowing = o.material.emissive; } });
    assert.ok(meshes >= 4 && meshes < 60, id + ' : ' + meshes + ' maillages');
    assert.ok(glowing, id + ' : un repère lumineux');
    if (GEAR_VISUALS[id].hero === 'ghju') assert.ok(glowing.r > glowing.b && glowing.r > glowing.g, id + ' : rose'); else assert.ok(glowing.b > glowing.r && glowing.b > glowing.g, id + ' : bleu');
  }
});

test('sur l’arme : posées d’après la carcasse réelle, du bon côté, sans doublon ni résidu', () => {
  const gun = make();
  for (const i of [0, 1, 3, 4, 6, 8]) {
    const model = gun.userData.weaponModels[i], frame = WEAPON_FRAME[i].id;
    gun.userData.setWeaponParts(i, {id: frame, gear: ['n12-sangle', 'n04-chargeur-rapide']});
    assert.deepEqual(ids(model).sort(), ['n04-chargeur-rapide', 'n12-sangle'], frame);
    gun.userData.setWeaponParts(i, {id: frame, gear: ['n12-sangle', 'n04-chargeur-rapide']});     // même clé : rien n'est ajouté
    assert.equal(ids(model).length, 2, frame + ' : pas de doublon');
    const sling = []; model.traverse(o => { if (o.userData?.gear === 'n12-sangle') sling.push(o); });
    const b = box(sling[0]); const body = box(model);
    assert.ok(b.max.x <= 0.005, frame + ' : la sangle pend à gauche');
    assert.ok(b.min.y < body.max.y && b.max.z <= body.max.z + .06 && b.min.z >= body.min.z - .01, frame + ' : la sangle reste dans l’emprise de l’arme');
    gun.userData.setWeaponParts(i, {id: frame, gear: []});
    assert.equal(ids(model).length, 0, frame + ' : retirée avec le plan');
    gun.userData.setWeaponParts(i, {id: frame, gear: ['n13-culasse', 'n08-percuteur-leger', 'n05-ressort-percuteur']});
    const bolt = []; model.traverse(o => { if (o.userData?.gear === 'n13-culasse') bolt.push(o); });
    assert.ok(box(bolt[0]).min.x >= -.005, frame + ' : la culasse est à droite');
    gun.userData.setWeaponParts(i, {id: frame, gear: []});
  }
});

test('armes particulières : pistolets jumeaux = les deux mains, corps à corps = rien', () => {
  const gun = make();
  gun.userData.setWeaponParts(7, {id: WEAPON_FRAME[7].id, gear: ['n13-culasse']});
  assert.equal(ids(gun.userData.weaponModels[7]).length, 2, 'une culasse par pistolet');
  gun.userData.setWeaponParts(5, {id: WEAPON_FRAME[5].id, gear: ['n12-sangle']});
  assert.equal(ids(gun.userData.weaponModels[5]).length, 0, 'pas de sangle sur la lame');
});

const flat = {height: () => 0, surfaces: () => [], routes: [], lifts: []};
const store = () => { const m = new Map(); return {getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k)}; };
function fixture(hero) {
  const g = new ArenaGame([], () => .5, flat, hero);
  g.configureWeaponAccess({mode: 'campaign', level: 5}); g.nano = null; configureNanoForge(g, {storage: store()});
  g.events = []; return g;
}
test('en jeu : game.weapon porte la liste des plans d’arme du héros, pas ceux de l’autre, pas les accessoires', () => {
  const g = fixture('ghju'), l = fixture('lylu');
  assert.equal(nanoWeapon(g, g.nanoWeapons[g.weaponIndex]).gear, undefined);
  for (const id of ['n04-chargeur-rapide', 'n05-genouilleres', 'n05-ressort-percuteur']) { collectResearchPlan(g, {research: id}); collectResearchPlan(l, {research: id}); }
  assert.deepEqual(nanoWeapon(g, g.nanoWeapons[g.weaponIndex]).gear, ['n04-chargeur-rapide']);
  assert.deepEqual(nanoWeapon(l, l.nanoWeapons[l.weaponIndex]).gear, ['n05-ressort-percuteur']);
  const src = readFileSync(new URL('../dist/weapons-lab.js', import.meta.url), 'utf8');
  assert.match(src, /gear/); assert.match(src, /weaponSpec:gearSpec\(\)/);
});
