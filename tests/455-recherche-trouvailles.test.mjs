import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame, segmentBox} from '../dist/game-logic.js';
import {configureNanoForge, updateNanoForge, collectResearchPlan, applyNanoLoadout, nanoWeapon} from '../dist/nano-forge.js';
import {NoxLabGame} from '../dist/nox-lab-game.js';
import {saveHideoutProfile, readHideoutProfile} from '../dist/hideout-state.js';
import {RESEARCH_SITES} from '../dist/research-sites.js';
import {createResearchView} from '../dist/nox-research-panel.js';
import {
  RESEARCH_FINDS, RESEARCH_TOTAL, RESEARCH_STORAGE_KEY, researchById, findsForLevel, readResearch, saveResearch, collectFind, researchCounts,
  installStatus, toggleEquip, isEquipped, noxLoadout, normalizeResearch, freshResearch, heroLoadout
} from '../dist/research-finds.js';

const flat = {height: () => 0, surfaces: () => [], routes: [], lifts: []};
const store = () => { const m = new Map(); return {getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k), m}; };
function fixture({hero = 'ghju', level = 8, mode = 'campaign', st = store()} = {}) {
  const g = new ArenaGame([], () => .5, flat, hero);
  g.configureWeaponAccess({mode, level}); g.nano = null; configureNanoForge(g, {storage: st});
  Object.assign(g.player, {x: 0, z: 0, elevation: 0}); g.nextWave = Infinity; g.toSpawn = 0; g.events = [];
  // Terrain plan à la hauteur voulue : les chapitres en étage (9 à 20) posent leurs points à y > 0.
  g.surfaceHeight = (x, z, t, hint) => hint - .3;
  return g;
}

test('le catalogue : identifiants uniques, au moins une archive par chapitre, plans pour NOX à partir du chapitre 6 seulement', () => {
  const ids = RESEARCH_FINDS.map(f => f.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(RESEARCH_TOTAL, RESEARCH_FINDS.length);
  for (let level = 1; level <= 20; level++) assert.ok(findsForLevel(level).some(f => f.kind === 'archive'), 'archive au chapitre ' + level);
  for (const f of RESEARCH_FINDS) {
    assert.ok(f.title && f.source && f.stamp && f.footer && f.lines.length >= 2, f.id);
    assert.match(f.id, /^n\d\d-/); assert.equal(Number(f.id.slice(1, 3)), f.level, f.id + ' : le préfixe suit le chapitre');
    if (f.kind !== 'archive' && f.for === 'nox') {
      assert.ok(f.level >= 6, f.id + ' : personne ne connaît NOX avant le chapitre 6');
      assert.ok(Number.isInteger(f.needStage) && f.needStage >= 1 && f.needStage <= 12, f.id);
      assert.ok(f.effectText && f.noxReact, f.id);
    } else if (f.kind !== 'archive') {
      assert.ok(['ghju', 'lylu'].includes(f.for), f.id);
      assert.ok(['arme', 'accessoire'].includes(f.kind), f.id + ' : un plan de héros est une arme ou un accessoire');
      assert.ok(f.effectText && f.heroNote && Object.keys(f.effect).length, f.id);
      assert.equal(f.needStage, undefined, f.id + ' : un plan de héros n’attend aucune réparation');
    }
  }
  const kinds = new Set(RESEARCH_FINDS.map(f => f.kind));
  for (const k of ['archive', 'corps', 'arme', 'accessoire']) assert.ok(kinds.has(k), k);
  assert.ok(researchCounts(freshResearch()).total === RESEARCH_TOTAL);
});

test('canon : aucune archive avant le chapitre 15 ne dit la parenté des sphères, aucune avant le 6 ne parle de NOX', () => {
  for (const f of RESEARCH_FINDS) {
    const text = [f.title, f.stamp, ...f.lines, f.footer].join(' ');
    // Les messages du répondeur sont les petites elles-mêmes, avant la Chute : elles se nomment, mais rien n'y parle des sphères.
    if (/-repondeur$/.test(f.id)) assert.doesNotMatch(text, /sphère|GAB-1|CAR-14|matricule|sœur/, f.id);
    else if (f.level < 15) assert.doesNotMatch(text, /sœur|Gabrielle|Carla|GAB-1|CAR-14|Ghjulia|Lisandru/, f.id);
    if (f.level < 6) assert.doesNotMatch(text, /NOX|NX-1/, f.id);
    assert.doesNotMatch(text, /\b2182\b|vendredi/, f.id + ' : date inventée retirée');
  }
  // Rappel des repères canon du document d'audit.
  assert.match(researchById('n05-orme-recu').stamp + researchById('n05-orme-recu').lines.join(' '), /17\/11\/2089, 05 h 02\. Destinataire : VEILLE-4/);
  assert.match(researchById('n10-note-kessler').lines.join(' '), /Je signe/);
});

test('sauvegarde : une trouvaille ne se ramasse qu\'une fois, les inconnues et les doublons sont écartés', () => {
  const st = store();
  assert.equal(collectFind('inconnu', st), null);
  assert.equal(collectFind('n01-main-courante', st).id, 'n01-main-courante');
  assert.equal(collectFind('n01-main-courante', st), null);
  assert.equal(collectFind('n01-ordre-rue', null), null, 'sans stockage rien n\'est ramassé pour rien');
  assert.deepEqual(readResearch(st).found, ['n01-main-courante']);
  st.setItem(RESEARCH_STORAGE_KEY, 'pas du json');
  assert.deepEqual(readResearch(st), freshResearch());
  const n = normalizeResearch({found: ['n06-servos-jambes', 'x', 'n06-servos-jambes'], equipped: {corps: ['n06-servos-jambes', 'n07-gyro-ventral'], arme: 'n06-servos-jambes', accessoire: 'n10-chargeur-ceinture'}});
  assert.deepEqual(n.found, ['n06-servos-jambes']);
  assert.deepEqual(n.equipped, {corps: ['n06-servos-jambes'], arme: null, accessoire: null}, 'seul ce qui est possédé et du bon genre reste installé');
});

test('équipement : étape de réparation requise, pièces de corps cumulées, arme et accessoire exclusifs, plafonds', () => {
  let s = freshResearch(); s.found = ['n06-servos-jambes', 'n07-gyro-ventral', 'n09-bras-vortex', 'n11-silex-40', 'n10-chargeur-ceinture', 'n12-bandouliere', 'n18-bobine-iem'];
  assert.equal(installStatus(s, 'n06-servos-jambes', 4).ok, false);
  assert.equal(installStatus(s, 'n06-servos-jambes', 5).ok, true);
  assert.equal(installStatus(s, 'n13-regulateur', 12).ok, false, 'plan non retrouvé');
  assert.equal(installStatus(s, 'n01-main-courante', 12).ok, false, 'une archive ne s\'installe pas');
  s = toggleEquip(s, 'n06-servos-jambes', 4); assert.equal(isEquipped(s, 'n06-servos-jambes'), false);
  s = toggleEquip(s, 'n06-servos-jambes', 5); s = toggleEquip(s, 'n07-gyro-ventral', 5);
  assert.equal(s.equipped.corps.length, 2);
  s = toggleEquip(s, 'n09-bras-vortex', 7); s = toggleEquip(s, 'n11-silex-40', 7);
  assert.equal(s.equipped.arme, 'n11-silex-40', 'une arme remplace l\'autre');
  s = toggleEquip(s, 'n10-chargeur-ceinture', 7); s = toggleEquip(s, 'n12-bandouliere', 7);
  assert.equal(s.equipped.accessoire, 'n12-bandouliere');
  s = toggleEquip(s, 'n12-bandouliere', 7); assert.equal(s.equipped.accessoire, null, 'second appui = retire');
  const l = noxLoadout(s, 7);
  assert.ok(l.jumpMul > 0 && l.slideCooldownMul < 0 && l.weapons.length === 1 && l.weapons[0] === 10);
  assert.equal(noxLoadout(s, 2).ids.length, 0, 'sans réparation assez avancée, rien ne s\'applique');
  const all = freshResearch(); all.found = RESEARCH_FINDS.filter(f => f.kind !== 'archive').map(f => f.id); all.equipped.corps = RESEARCH_FINDS.filter(f => f.kind === 'corps').map(f => f.id);
  const max = noxLoadout(all, 12); assert.ok(max.jumpMul <= .25 && max.speedMul <= .12 && max.slideCooldownMul >= -.4 && max.reloadMul >= -.35);
});

test('emplacements : chaque chapitre a au moins un point, sauf le 7 (forêt, points posés dans foret.js)', () => {
  for (let level = 1; level <= 20; level++) {
    if (level === 7) { assert.equal(RESEARCH_SITES[7], undefined); continue; }
    assert.ok(RESEARCH_SITES[level]?.length >= 1, 'chapitre ' + level);
    for (const p of RESEARCH_SITES[level]) assert.ok(Number.isFinite(p.x) && Number.isFinite(p.z), 'chapitre ' + level);
  }
  const foret = readFileSync(new URL('../dist/foret.js', import.meta.url), 'utf8');
  assert.match(foret, /findsForLevel\(7\)/); assert.match(foret, /collectResearchPlan/);
  assert.match(foret, /nanoGame\.nano\.plans=nanoGame\.nano\.plans\.filter\(p=>p\.research\)/, 'le plan spectral ne doit plus effacer les trouvailles');
});

test('en niveau : les tablettes de recherche sont posées, ramassées une fois, gardées entre deux parties', () => {
  const st = store(), g = fixture({st, level: 8});
  updateNanoForge(g, segmentBox);
  const found = g.nano.plans.filter(p => p.research);
  assert.equal(found.length, findsForLevel(8).length, 'une tablette par trouvaille du chapitre');
  assert.deepEqual(found.map(p => p.kind).sort(), findsForLevel(8).map(f => f.kind).sort());
  const target = found[0]; Object.assign(g.player, {x: target.x, z: target.z, elevation: target.y});
  updateNanoForge(g, segmentBox);
  assert.deepEqual(readResearch(st).found, [target.research]);
  assert.equal(g.events.filter(e => e.type === 'research-found').length, 1);
  assert.equal(g.nano.plans.some(p => p.research === target.research), false);
  updateNanoForge(g, segmentBox);
  assert.equal(g.events.filter(e => e.type === 'research-found').length, 1, 'jamais deux fois');
  const again = fixture({st, level: 8}); updateNanoForge(again, segmentBox);
  assert.equal(again.nano.plans.filter(p => p.research).length, found.length - 1, 'la trouvaille déjà rangée ne revient pas');
  // Un autre héros partage le même dossier : le monde est le même.
  const other = fixture({hero: 'lylu', st, level: 8}); updateNanoForge(other, segmentBox);
  assert.equal(other.nano.plans.filter(p => p.research).length, found.length - 1);
});

test('hors campagne (arène, stand de tir) aucune tablette de recherche', () => {
  const g = fixture({mode: 'arena', level: 8}); updateNanoForge(g, segmentBox);
  assert.equal(g.nano.plans.filter(p => p.research).length, 0);
});

test('chaque chapitre du moteur commun reçoit ses tablettes (hors forêt) sur un terrain dégagé', () => {
  for (let level = 1; level <= 20; level++) {
    if (level === 7) continue;
    const g = fixture({level}); updateNanoForge(g, segmentBox);
    assert.equal(g.nano.plans.filter(p => p.research).length, findsForLevel(level).length, 'chapitre ' + level);
  }
});

test('planque : le dossier se lit, s\'équipe, respecte l\'étape de réparation et ne s\'ouvre pas tout seul', () => {
  const st = store(), spoken = []; let refreshed = 0, stage = 7;
  const view = createResearchView({speak: t => spoken.push(t), refresh: () => refreshed++, stage: () => stage, storage: st});
  assert.equal(view.model(), null);
  assert.equal(view.entryButtons().length, 2);
  view.entryButtons()[0].onSelect(); assert.match(view.model().body.join(' '), /Rien n’est encore rangé/);
  for (const id of ['n01-main-courante', 'n09-bras-vortex', 'n12-bandouliere']) collectFind(id, st);
  view.close(); view.entryButtons()[0].onSelect();
  const first = view.model(); assert.match(first.kicker, /3 \//); assert.ok(first.buttons.some(b => b.id === 'nox-research-next'));
  assert.match(first.body.join(' '), /MAIN COURANTE/);
  view.entryButtons()[1].onSelect(); const equip = view.model();
  assert.match(equip.kicker, /ÉTAPE DE RÉPARATION 7/);
  const vortex = equip.buttons.find(b => b.id === 'nox-equip-n09-bras-vortex'); vortex.onSelect();
  assert.equal(readResearch(st).equipped.arme, 'n09-bras-vortex'); assert.ok(spoken.length >= 1);
  stage = 2; const low = view.model().buttons.find(b => b.id === 'nox-equip-n09-bras-vortex'); assert.match(low.sub, /étape 7/);
  view.reset(); assert.equal(view.model(), null);
  const planque = readFileSync(new URL('../dist/planque.js', import.meta.url), 'utf8');
  assert.match(planque, /researchView\.entryButtons\(\)/); assert.match(planque, /researchView\.reset\(\)/);
});

test('laboratoire de NOX : les plans installés changent le saut, la glissade, la recharge et les armes portées', () => {
  const prevLocal = globalThis.localStorage, st = store();
  globalThis.localStorage = st;
  try {
    const base = new NoxLabGame([], () => .5, 'nox', {storage: st});
    assert.equal(base.loadout.weapons.length, 0, 'sans plan, rien ne change');
    const profile = readHideoutProfile('ghju', st);
    saveHideoutProfile('ghju', {...profile, completed: [...Array(18)].map((_, i) => i + 1), nox: {found: true, reserve: 5000, shown: 12}}, st);
    const s = readResearch(st);
    s.found = ['n06-servos-jambes', 'n18-bobine-iem', 'n12-bandouliere']; s.equipped = {corps: ['n06-servos-jambes'], arme: 'n18-bobine-iem', accessoire: 'n12-bandouliere'};
    saveResearch(s, st);
    const lab = new NoxLabGame([], () => .5, 'nox', {storage: st});
    assert.ok(lab.loadout.jumpMul > 0); assert.ok(lab.loadout.reloadMul < 0); assert.deepEqual(lab.loadout.weapons, [9]);
    assert.ok(lab.ownedWeapons.has(9)); assert.equal(lab.isWeaponAvailable(9), true);
    lab.step(.016, {yaw: 0});
    assert.ok(lab.player.jumpMul > base.player.jumpMul || (base.step(.016, {yaw: 0}), lab.player.jumpMul > base.player.jumpMul));
  } finally { globalThis.localStorage = prevLocal; }
});

test('plans de héros : GHJU et LYLU ont les leurs, actifs d’office, jamais installables sur NOX', () => {
  const mine = hero => RESEARCH_FINDS.filter(f => f.for === hero);
  assert.ok(mine('ghju').length >= 4 && mine('lylu').length >= 4, 'au moins quatre plans par héros');
  for (const hero of ['ghju', 'lylu']) { assert.ok(mine(hero).some(f => f.kind === 'arme') && mine(hero).some(f => f.kind === 'accessoire'), hero); }
  const s = freshResearch(); s.found = ['n04-chargeur-rapide', 'n05-genouilleres', 'n12-sangle', 'n14-gilet-evacuation', 'n05-ressort-percuteur'];
  const g = heroLoadout(s, 'ghju'), l = heroLoadout(s, 'lylu');
  assert.ok(g.reloadMul < 0 && g.slideCooldownMul < 0 && g.speedMul > 0 && g.active);
  assert.deepEqual(l.ids, ['n05-ressort-percuteur']); assert.ok(l.reloadMul < 0 && l.speedMul === 0);
  assert.equal(heroLoadout(freshResearch(), 'ghju').active, false);
  assert.equal(installStatus(s, 'n04-chargeur-rapide', 12).ok, false, 'pas d’installation sur NOX');
  assert.deepEqual(noxLoadout(Object.assign(freshResearch(), {found: ['n04-chargeur-rapide'], equipped: {corps: [], arme: 'n04-chargeur-rapide', accessoire: null}}), 12).weapons, [], 'un plan de héros ne devient jamais une arme de NOX');
  // plafonds
  const all = freshResearch(); all.found = RESEARCH_FINDS.map(f => f.id);
  const cap = heroLoadout(all, 'ghju'); assert.ok(cap.reloadMul >= -.25 && cap.speedMul <= .06 && cap.jumpMul <= .1 && cap.slideCooldownMul >= -.25);
});

test('plans de héros en jeu : la recharge, la glissade et la vitesse changent, sans se cumuler à chaque application', () => {
  const st = store(), g = fixture({hero: 'ghju', level: 5, st});
  const base = nanoWeapon(g, g.nanoWeapons[g.weaponIndex]).reload, p = g.player;
  const was = {speed: p.speedMul || 1, slide: p.slideCooldownMul || 1};
  for (const id of ['n04-chargeur-rapide', 'n05-genouilleres']) collectResearchPlan(g, {research: id});
  const after = nanoWeapon(g, g.nanoWeapons[g.weaponIndex]).reload;
  assert.ok(after < base, 'recharge plus courte'); assert.ok(Math.abs(after / base - .9) < 1e-6, 'exactement −10 %');
  assert.ok(Math.abs(p.slideCooldownMul / was.slide - .9) < 1e-6);
  for (let i = 0; i < 5; i++) { g.nano.profile.revision++; applyNanoLoadout(g); }
  assert.ok(Math.abs(p.slideCooldownMul / was.slide - .9) < 1e-6, 'pas de cumul à la réapplication');
  assert.ok(Math.abs(nanoWeapon(g, g.nanoWeapons[g.weaponIndex]).reload / base - .9) < 1e-6);
  assert.ok(g.events.some(e => e.type === 'research-found' && e.for === 'ghju' && /GAB-1/.test(e.companion) && e.effectText));
});

test('plans de héros : LYLU ne reçoit pas ceux de GHJU, un plan de NOX ne touche pas les héros, le mode créateur n’a aucun effet', () => {
  const st = store(), l = fixture({hero: 'lylu', level: 5, st}), base = nanoWeapon(l, l.nanoWeapons[l.weaponIndex]).reload;
  collectResearchPlan(l, {research: 'n04-chargeur-rapide'});
  assert.equal(nanoWeapon(l, l.nanoWeapons[l.weaponIndex]).reload, base, 'le plan est rangé mais ne sert pas à LYLU');
  assert.equal(l.events.find(e => e.type === 'research-found').companion, 'CAR-14');
  collectResearchPlan(l, {research: 'n05-ressort-percuteur'});
  assert.ok(Math.abs(nanoWeapon(l, l.nanoWeapons[l.weaponIndex]).reload / base - .9) < 1e-6);
  const g = fixture({hero: 'ghju', level: 8, st: store()}); const gb = nanoWeapon(g, g.nanoWeapons[g.weaponIndex]).reload;
  collectResearchPlan(g, {research: 'n09-bras-vortex'}); assert.equal(nanoWeapon(g, g.nanoWeapons[g.weaponIndex]).reload, gb);
  const c = new ArenaGame([], () => .5, flat, 'ghju'); c.configureWeaponAccess({mode: 'creator', level: 5}); c.nano = null; configureNanoForge(c, {storage: st});
  assert.equal(c.nano.heroGear, null);
});

test('plans de héros : l’établi les présente dans le dossier et dans l’équipement, sans bouton d’installation', () => {
  const st = store(), s = readResearch(st); s.found = ['n04-chargeur-rapide', 'n05-ressort-percuteur', 'n09-bras-vortex']; saveResearch(s, st);
  const view = createResearchView({speak() {}, refresh() {}, stage: () => 9, storage: st});
  view.entryButtons()[0].onSelect(); const first = view.model();
  assert.match(first.body.join(' '), /GHJU/); assert.match(first.body.join(' '), /Actif d’office/);
  assert.ok(!first.buttons.some(b => b.id === 'nox-research-equip'), 'pas d’installation pour un plan de héros');
  view.entryButtons()[1].onSelect(); const equip = view.model();
  assert.match(equip.body.join(' '), /GHJU : recharge −10 %/); assert.match(equip.body.join(' '), /LYLU : recharge −10 %/);
  assert.ok(!equip.buttons.some(b => /n04-chargeur-rapide|n05-ressort/.test(b.id)));
  assert.ok(equip.buttons.some(b => b.id === 'nox-equip-n09-bras-vortex'));
});
