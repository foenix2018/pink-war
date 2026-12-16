// Dossier de recherche et équipement de NOX, à l'établi de la planque (planque.js, noxPanelModel). Pas de DOM ici : le module rend le même
// modèle de panneau que le reste de l'établi ({title, kicker, body[], buttons[]}), donc le même habillage et la même navigation (clavier,
// manette, VR). Les trouvailles viennent de research-finds.js ; rien n'est lu ni écrit pendant un combat.
import {RESEARCH_FINDS, KIND_LABEL, FOR_LABEL, readResearch, saveResearch, researchCounts, installStatus, isEquipped, toggleEquip, noxLoadout, heroLoadout, researchById} from './research-finds.js';

const pct = v => (v > 0 ? '+' : '−') + Math.round(Math.abs(v) * 100) + ' %';

export function loadoutSummary(state, stage) {
  const l = noxLoadout(state, stage), bits = [];
  if (l.jumpMul) bits.push('saut ' + pct(l.jumpMul));
  if (l.speedMul) bits.push('vitesse ' + pct(l.speedMul));
  if (l.slideCooldownMul) bits.push('glissade ' + pct(l.slideCooldownMul) + ' de délai');
  if (l.reloadMul) bits.push('recharge ' + pct(l.reloadMul));
  if (l.weapons.length) bits.push(l.weapons.length + ' arme' + (l.weapons.length > 1 ? 's' : '') + ' portée' + (l.weapons.length > 1 ? 's' : ''));
  return bits.length ? 'Installé : ' + bits.join(' · ') + ' (laboratoire).' : 'Aucune pièce installée.';
}

// Ce que GHJU ou LYLU tiennent déjà de leurs plans (actifs d'office, en campagne).
export function heroSummary(state, hero) {
  const l = heroLoadout(state, hero), bits = [];
  if (l.jumpMul) bits.push('saut ' + pct(l.jumpMul));
  if (l.speedMul) bits.push('vitesse ' + pct(l.speedMul));
  if (l.slideCooldownMul) bits.push('glissade ' + pct(l.slideCooldownMul) + ' de délai');
  if (l.reloadMul) bits.push('recharge ' + pct(l.reloadMul));
  return FOR_LABEL[hero] + ' : ' + (bits.length ? bits.join(' · ') : 'aucun plan retrouvé');
}

export function createResearchView({speak = () => {}, refresh = () => {}, stage = () => 0, storage} = {}) {
  let screen = null, index = 0;
  const state = () => readResearch(storage);
  const found = () => { const f = new Set(state().found); return RESEARCH_FINDS.filter(x => f.has(x.id)); };
  const go = (s, i = 0) => { screen = s; index = i; refresh(); };
  const close = () => { screen = null; index = 0; refresh(); };
  const backButton = { id: 'nox-research-close', label: 'Revenir à NOX', sub: 'Fermer le dossier', onSelect: close };

  function readModel() {
    const list = found(), counts = researchCounts(state());
    if (!list.length) return { title: 'NOX-1', kicker: 'DOSSIER DE RECHERCHE · 0 / ' + counts.total,
      body: ['Rien n’est encore rangé ici.', 'Les archives et les plans se retrouvent sur des tablettes posées sur le parcours de chaque chapitre. Elles s’affichent comme les plans nano : approche-toi pour les prendre.'],
      buttons: [backButton] };
    index = Math.max(0, Math.min(list.length - 1, index));
    const f = list[index], plan = f.kind !== 'archive', noxPlan = plan && f.for === 'nox';
    const body = [f.title.toUpperCase() + ' — ' + KIND_LABEL[f.kind] + (plan ? ' · ' + FOR_LABEL[f.for] : ''), f.stamp, ...f.lines, f.footer];
    if (noxPlan) body.push('Effet : ' + f.effectText, 'NOX : ' + f.noxReact);
    else if (plan) body.push('Effet : ' + f.effectText + ' Actif d’office dès que ' + FOR_LABEL[f.for] + ' part en mission.', f.heroNote);
    body.push('CHAPITRE ' + f.level + ' · ' + f.source + ' · ' + (index + 1) + ' / ' + list.length);
    const nav = [
      ...(index > 0 ? [{ id: 'nox-research-prev', label: '◀ Précédent', sub: index + ' / ' + list.length, onSelect: () => go('read', index - 1) }] : []),
      ...(index < list.length - 1 ? [{ id: 'nox-research-next', label: 'Suivant ▶', sub: (index + 2) + ' / ' + list.length, onSelect: () => go('read', index + 1) }] : [])
    ];
    return { title: 'NOX-1', kicker: 'DOSSIER DE RECHERCHE · ' + counts.found + ' / ' + counts.total, body,
      buttons: [...nav, ...(noxPlan ? [{ id: 'nox-research-equip', label: 'Équipement de NOX', sub: 'Installer ce plan ou un autre', onSelect: () => go('equip') }] : []), backButton] };
  }

  function equipModel() {
    const s = state(), st = stage(), plans = RESEARCH_FINDS.filter(f => f.kind !== 'archive' && f.for === 'nox');
    const owned = plans.filter(f => s.found.includes(f.id));
    const buttons = owned.map(f => {
      const ok = installStatus(s, f.id, st), on = isEquipped(s, f.id);
      return { id: 'nox-equip-' + f.id, label: (on ? '✔ ' : '') + f.title.replace(/^Plan · /, ''),
        sub: on ? (ok.ok ? 'Installé · ' + f.effectText : 'Installé, inactif · ' + ok.reason) : ok.ok ? KIND_LABEL[f.kind] + ' · ' + f.effectText : ok.reason,
        onSelect: () => {
          if (!ok.ok) { speak('Pas encore, putain. ' + ok.reason); refresh(); return; }
          const before = isEquipped(s, f.id), next = toggleEquip(s, f.id, st);
          saveResearch(next, storage);
          if (!before) speak(researchById(f.id)?.noxReact || '');
          refresh();
        } };
    });
    const missing = plans.length - owned.length;
    return { title: 'NOX-1', kicker: 'ÉQUIPEMENT · ÉTAPE DE RÉPARATION ' + st + ' / 12',
      body: [loadoutSummary(s, st),
        'Une pièce de corps s’ajoute aux autres ; une arme ou un accessoire remplace le précédent. Seul le laboratoire de NOX lit ces plans (arène et stand de tir : pas encore).',
        heroSummary(s, 'ghju'), heroSummary(s, 'lylu'),
        owned.length ? 'Les pièces demandent une réparation assez avancée pour se fixer.' : 'Aucun plan pour NOX n’a encore été retrouvé.',
        missing > 0 ? missing + ' plan' + (missing > 1 ? 's' : '') + ' à retrouver dans les chapitres 6 à 18.' : 'Tous les plans sont retrouvés.'],
      buttons: [...buttons, { id: 'nox-equip-read', label: 'Lire le dossier', sub: 'Archives et plans retrouvés', onSelect: () => go('read') }, backButton] };
  }

  return {
    get open() { return !!screen; },
    close,
    reset() { screen = null; index = 0; },
    // Entrées du panneau principal de l'établi.
    entryButtons() {
      const c = researchCounts(state());
      return [
        { id: 'nox-research', label: 'Dossier de recherche', sub: c.found + ' / ' + c.total + ' trouvailles · ' + c.archive.found + ' archives', onSelect: () => go('read') },
        { id: 'nox-equipment', label: 'Équipement de NOX', sub: loadoutSummary(state(), stage()), onSelect: () => go('equip') }
      ];
    },
    // Modèle du panneau quand un écran du dossier est ouvert ; null sinon.
    model() { return screen === 'read' ? readModel() : screen === 'equip' ? equipModel() : null; }
  };
}
