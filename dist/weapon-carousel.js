// Carrousel vertical du choix d'arme (menu du compagnon GAB-1 / CAR-14).
// Trois cartes : l'arme d'avant, l'arme choisie, l'arme d'après. On le fait défiler au doigt (glisser haut / bas), à la molette,
// aux flèches du clavier, au bouton « ▲ ▼ » et à la manette ; le bouton rond du compagnon dans le HUD l'ouvre et le ferme.
// Aucune règle de jeu ici : le module ne connaît que la liste des armes que le HUD lui donne et rappelle `onSelect` / `onConfirm`.
import { weaponGlyph } from './combat-hud.js';

// Silhouettes dessinées par arme (indice du jeu -> fichier). Les armes sans silhouette dessinée gardent le pictogramme du HUD.
const ART = Object.freeze({ 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 6: 6, 7: 0, 8: 8, 10: 10 }); // 7 = VX-9 DUO : le VX-9 dessiné deux fois
const DUO = 7;
const SWIPE_PX = 30, WHEEL_MS = 190, SETTLE_MS = 240;

export function weaponCarouselArt(index) {
  return Object.prototype.hasOwnProperty.call(ART, index) ? new URL(`./art/weapon-carousel/${ART[index]}.webp`, import.meta.url).href : '';
}

export function createWeaponCarousel(doc, { onSelect = () => {}, onConfirm = () => {} } = {}) {
  const win = doc.defaultView;
  const root = doc.createElement('div');
  root.className = 'pw-wc pw-hud-weapon-list';
  root.setAttribute('role', 'group');
  root.setAttribute('aria-label', 'Armes disponibles');
  const up = doc.createElement('button'), down = doc.createElement('button');
  for (const [b, dir, label, glyph] of [[up, -1, 'Arme précédente', '⌃'], [down, 1, 'Arme suivante', '⌄']]) {
    b.type = 'button'; b.className = 'pw-wc-arrow'; b.dataset.dir = String(dir); b.setAttribute('aria-label', label);
    b.innerHTML = `<span aria-hidden="true">${glyph}</span>`;
  }
  const stage = doc.createElement('div'); stage.className = 'pw-wc-stage';
  const cards = ['prev', 'active', 'next'].map(role => {
    const card = doc.createElement('button'); card.type = 'button'; card.className = 'pw-wc-card'; card.dataset.role = role;
    const art = doc.createElement('span'); art.className = 'pw-wc-art';
    const name = doc.createElement('strong'), ammo = doc.createElement('small');
    const text = doc.createElement('span'); text.className = 'pw-wc-text'; text.append(name, ammo);
    card.append(art, text); card._art = art; card._name = name; card._ammo = ammo;
    stage.append(card); return card;
  });
  const status = doc.createElement('span'); status.className = 'pw-wc-live'; status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
  root.append(up, stage, down, status);

  let items = [], pos = 0, equipped = -1, timer = 0, padPreview=false, lastWheel = -1e4, suppressClick = false, drag = null, visible = true;
  const reduceMotion = () => !!win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const wrap = i => items.length ? (i % items.length + items.length) % items.length : 0;

  function paintCard(card, item, role) {
    card.hidden = !item; if (!item) return;
    card.dataset.weaponIndex = String(item.index);
    card._name.textContent = item.name;
    card._ammo.textContent = item.melee ? 'LAME' : item.ammo + ' / ' + item.capacity;
    card.setAttribute('aria-label', item.name + (item.melee ? '' : ', ' + item.ammo + ' sur ' + item.capacity) + (role === 'active' ? ', choisie' : ''));
    const src = weaponCarouselArt(item.index), want = item.index === DUO ? 2 : 1;
    if (src) {
      card._art.classList.toggle('pw-wc-art-duo', want === 2);
      if (card._art.querySelectorAll('img').length !== want) {
        card._art.replaceChildren();
        for (let k = 0; k < want; k++) { const img = doc.createElement('img'); img.alt = ''; img.decoding = 'async'; img.draggable = false; card._art.append(img); }
      }
      for (const img of card._art.querySelectorAll('img')) if (img.getAttribute('src') !== src) img.src = src;
    } else {
      card._art.classList.remove('pw-wc-art-duo');
      card._art.innerHTML = weaponGlyph(item.index);
    }
  }
  function render(direction = 0) {
    const n = items.length;
    root.dataset.count = String(n);
    paintCard(cards[1], items[pos], 'active');
    paintCard(cards[0], n >= 3 ? items[wrap(pos - 1)] : null, 'prev');
    paintCard(cards[2], n >= 2 ? items[wrap(pos + 1)] : null, 'next');
    up.disabled = down.disabled = n < 2;
    if (n >= 2 && n < 3) up.disabled = false;
    cards[1].classList.remove('pw-wc-step-up', 'pw-wc-step-down');
    if (direction && !reduceMotion()) {
      void cards[1].offsetWidth;
      cards[1].classList.add(direction > 0 ? 'pw-wc-step-up' : 'pw-wc-step-down');
    }
    status.textContent = items[pos] ? items[pos].name : '';
  }
  function applyPending() {
    win.clearTimeout(timer); timer = 0;padPreview=false;
    const item = items[pos];
    if (item && item.index !== equipped) { equipped = item.index; onSelect(item.index); }
  }
  function step(direction, preview=false) {
    if (items.length < 2) return false;
    pos = wrap(pos + direction); render(direction);
    win.clearTimeout(timer);timer=0;padPreview=preview;if(!preview)timer=win.setTimeout(applyPending, SETTLE_MS);
    return true;
  }
  function setWeapons(list, equippedIndex) {
    const previewIndex=padPreview?items[pos]?.index:null;items = list || []; equipped = equippedIndex;
    if (!timer&&!padPreview) { const at = items.findIndex(w => w.index === equippedIndex); pos = at >= 0 ? at : Math.min(pos, Math.max(0, items.length - 1)); }
    else if(padPreview){const at=items.findIndex(w=>w.index===previewIndex);pos=at>=0?at:Math.max(0,items.findIndex(w=>w.index===equippedIndex));}else pos = Math.min(pos, Math.max(0, items.length - 1));
    render();
  }

  up.onclick = e => { e.preventDefault(); e.stopPropagation(); step(-1); };
  down.onclick = e => { e.preventDefault(); e.stopPropagation(); step(1); };
  for (const card of cards) card.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation();
    if (suppressClick) { suppressClick = false; return; }
    const role = card.dataset.role;
    if (role === 'prev') step(-1); else if (role === 'next') step(1); else { applyPending(); onConfirm(); }
  });

  // Glisser vers le haut = arme suivante, vers le bas = arme précédente (comme un tambour). Seul un geste franchement vertical compte.
  stage.addEventListener('pointerdown', e => { if (e.button > 0) return; drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
  const endDrag = e => {
    if (!drag || (e.pointerId !== undefined && e.pointerId !== drag.id)) return;
    const dy = e.clientY - drag.y, dx = e.clientX - drag.x; drag = null;
    if (e.type === 'pointerup' && Math.abs(dy) >= SWIPE_PX && Math.abs(dy) > Math.abs(dx)) { suppressClick = true; step(dy < 0 ? 1 : -1); win.setTimeout(() => { suppressClick = false; }, 60); }
  };
  stage.addEventListener('pointerup', endDrag); stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  root.addEventListener('pointerdown', e => e.stopPropagation());

  // Molette : une encoche = une arme. Écoutée sur tout le document tant que le menu est ouvert (la souris est libérée à l'ouverture).
  const wheel = e => {
    if (!visible) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const now = performance.now(); if (now - lastWheel < WHEEL_MS || !e.deltaY) return;
    lastWheel = now; step(e.deltaY > 0 ? 1 : -1);
  };
  const keys = e => {
    if (!visible || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.code === 'ArrowDown' || e.code === 'ArrowUp') { e.preventDefault(); e.stopImmediatePropagation(); step(e.code === 'ArrowDown' ? 1 : -1); }
  };
  function setVisible(value) {
    visible = !!value;
    if (visible) { doc.addEventListener('wheel', wheel, { capture: true, passive: false }); doc.addEventListener('keydown', keys, true); }
    else { doc.removeEventListener('wheel', wheel, true); doc.removeEventListener('keydown', keys, true); if(padPreview){padPreview=false;win.clearTimeout(timer);timer=0;const at=items.findIndex(w=>w.index===equipped);if(at>=0)pos=at;render();}else applyPending(); }
  }
  visible = false;

  // Manette : appelé avec les fronts montants de boutons. Rend vrai si le menu a consommé la commande.
  function pad(edges) {
    if (!visible) return false;
    if(edges.has('crouch')){applyPending();onConfirm();}
    else if(edges.has('interact')||edges.has('pause'))onConfirm(); // fermer sans équiper
    else if(edges.has('down')||edges.has('right')||edges.has('next'))step(1,true);
    else if(edges.has('up')||edges.has('left'))step(-1,true);
    return true;
  }
  return {
    el: root, setWeapons, step, setVisible, pad, flush: applyPending,
    get activeIndex() { return items[pos]?.index ?? -1; },
    get pending() { return !!timer||padPreview; },
    focus() { cards[1].focus({ preventScroll: true }); },
    dispose() { setVisible(false); root.remove(); }
  };
}
