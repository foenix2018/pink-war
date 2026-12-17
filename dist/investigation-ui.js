// Écran du poste de veille : notes, tableau d'enquête, serrure à code, souvenir holographique.
// Il s'installe dans la boîte de dialogue du journal de la page (même blocage des commandes, même fermeture) et ne
// connaît que le moteur d'enquête (`investigation-engine.js`) : aucune scène, aucune lumière ajoutée.
import { ENQUETES, MEMORIES } from './investigation-data.js';

const STYLE_ID = 'vl-style';
const CSS = `
.vl{--vl-accent:var(--fracture,#ef91b4);--vl-blue:#7cc6ff;display:grid;gap:.7rem;min-width:0;position:relative}
.vl-x{position:absolute;top:-.2rem;right:-.2rem;width:40px;height:40px;margin:0;padding:0;border:1px solid #7894a45c;border-radius:50%;background:#233447cc;color:#eef1f1;font-size:1.05rem;line-height:1;cursor:pointer}
.vl-head{display:grid;gap:.15rem}
.vl-kicker{font:600 .66rem/1.4 system-ui;letter-spacing:.18em;text-transform:uppercase;color:var(--vl-accent)}
.vl h2{margin:0;font-family:var(--pw-title-font,inherit);font-weight:400;letter-spacing:.06em}
.vl-tabs{display:flex;flex-wrap:wrap;gap:.4rem}
.vl-tabs button{margin:0;flex:1 1 auto;min-height:40px;padding:.45rem .8rem;border:1px solid #7894a45c;border-radius:10px;background:#233447cc;color:#e9dfcf;
 font:600 .74rem var(--pw-title-font,system-ui);letter-spacing:.07em;cursor:pointer}
.vl-tabs button[aria-selected="true"]{background:var(--vl-accent);border-color:transparent;color:#101c29}
.vl-tabs button:disabled{opacity:.4;cursor:default}
.vl-panel{display:grid;gap:.55rem;min-height:12rem}
.vl-panel p{margin:0}
.vl-note{padding:.6rem .8rem;border-left:3px solid var(--vl-accent);background:#ffffff0d;border-radius:0 8px 8px 0}
.vl-cards{display:grid;gap:.5rem}
.vl-card{padding:.6rem .8rem;border:1px solid #7894a45c;border-radius:10px;background:#16212fcc}
.vl-card strong{display:block;font:600 .72rem system-ui;letter-spacing:.1em;text-transform:uppercase;color:var(--vl-blue)}
.vl-card.vl-empty{border-style:dashed;color:#9fb0bd}
.vl-card.vl-empty strong{color:#9fb0bd}
.vl-count{font:600 .74rem system-ui;color:#bccad4}
.vl-slots{display:flex;gap:.5rem;justify-content:center;margin:.3rem 0}
.vl-slots span{width:3rem;height:3.6rem;display:grid;place-items:center;border:1px solid var(--vl-blue);border-radius:10px;background:#0c1622;
 font:600 1.7rem var(--pw-title-font,system-ui);color:#eaf6ff;box-shadow:inset 0 0 14px #7cc6ff22}
.vl-slots.vl-shake{animation:vl-shake .35s}
@keyframes vl-shake{20%{transform:translateX(-6px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}
.vl-pad{display:grid;grid-template-columns:repeat(3,1fr);gap:.4rem;max-width:15rem;margin:0 auto;width:100%}
.vl-pad button{margin:0;min-height:44px;border:1px solid #7894a45c;border-radius:10px;background:#233447cc;color:#eef1f1;font:600 1.05rem var(--pw-title-font,system-ui);cursor:pointer}
.vl-pad button.vl-go{background:var(--vl-accent);border-color:transparent;color:#101c29}
.vl-msg{min-height:2.6em;text-align:center;font-size:.86rem;color:#d4dde3}
.vl-msg.vl-bad{color:#ffb4c8}.vl-msg.vl-good{color:#b8f0c8}
.vl-holo{display:grid;gap:.5rem}
.vl-holo canvas{width:100%;aspect-ratio:16/9;border:1px solid #7cc6ff66;border-radius:12px;background:#050b14;box-shadow:0 0 28px #7cc6ff22}
.vl-line{min-height:3.2em;font-size:.9rem;color:#e9dfcf}
.vl-close{margin-top:.2rem}
.vl-holo canvas{max-height:34vh;margin:0 auto}
@media(max-height:640px){.vl{gap:.4rem}.vl-panel{min-height:0;gap:.4rem}.vl-slots{margin:.1rem 0}.vl-slots span{width:2.4rem;height:2.7rem;font-size:1.3rem}
 .vl-pad{max-width:13rem;gap:.3rem}.vl-pad button{min-height:34px;font-size:.95rem}.vl-msg{min-height:2.2em;font-size:.8rem}.vl-tabs button{min-height:34px}}
@media(prefers-reduced-motion:reduce){.vl-slots.vl-shake{animation:none}}
`;

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) return;
  const s = document.createElement('style'); s.id = STYLE_ID; s.textContent = CSS; document.head.append(s);
}
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const reducedMotion = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// ----- Scène holographique : une ville de néons roses et bleus, des fougères sur les toits -----
export function drawSkyline(ctx, w, h, t, glitch = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#050b1c'); g.addColorStop(.7, '#1a1038'); g.addColorStop(1, '#2a1240');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  let seed = 17; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ctx.fillStyle = '#9fd3ff'; for (let i = 0; i < 34; i++) { const x = rnd() * w, y = rnd() * h * .5, a = .25 + .35 * Math.abs(Math.sin(t * 1.3 + i)); ctx.globalAlpha = a; ctx.fillRect(x, y, 1.4, 1.4); }
  ctx.globalAlpha = 1;
  const layers = [{ n: 9, base: h * .78, hMin: .16, hMax: .34, col: '#101a3a', edge: '#5ec8ff' }, { n: 7, base: h * .92, hMin: .2, hMax: .5, col: '#0a1128', edge: '#ff6fb0' }];
  for (const L of layers) {
    const bw = w / L.n;
    for (let i = 0; i < L.n; i++) {
      const bh = h * (L.hMin + rnd() * (L.hMax - L.hMin)), x = i * bw + 3, y = L.base - bh, ww = bw - 6;
      ctx.fillStyle = L.col; ctx.fillRect(x, y, ww, bh + h);
      ctx.strokeStyle = L.edge; ctx.globalAlpha = .65 + .25 * Math.sin(t * 2 + i); ctx.lineWidth = 1.2; ctx.strokeRect(x + .5, y + .5, ww - 1, bh);
      ctx.globalAlpha = .5;
      for (let wy = y + 8; wy < L.base - 6; wy += 11) for (let wx = x + 6; wx < x + ww - 6; wx += 9) if (rnd() > .55) { ctx.fillStyle = rnd() > .5 ? '#ff9ccb' : '#8fd8ff'; ctx.fillRect(wx, wy, 3, 4); }
      ctx.globalAlpha = 1;
      // Fougères sur le toit.
      ctx.strokeStyle = '#6fe0a8'; ctx.lineWidth = 1.1;
      for (let f = 0; f < 3; f++) {
        const fx = x + 6 + rnd() * (ww - 12), sway = Math.sin(t * 1.4 + fx) * 2;
        ctx.beginPath(); ctx.moveTo(fx, y); ctx.quadraticCurveTo(fx + sway + 4, y - 9, fx + 9 + sway, y - 7); ctx.moveTo(fx, y); ctx.quadraticCurveTo(fx + sway - 4, y - 10, fx - 8 + sway, y - 6); ctx.stroke();
      }
    }
  }
  // Parasites : barres horizontales décalées quand l'enregistrement se brise.
  if (glitch > 0) {
    for (let i = 0; i < 6; i++) { const y = rnd() * h, bh = 4 + rnd() * 14, dx = (rnd() - .5) * 40 * glitch; ctx.drawImage(ctx.canvas, 0, y, w, bh, dx, y, w, bh); }
    ctx.fillStyle = '#050b14'; ctx.globalAlpha = Math.min(.92, glitch); ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1;
  }
  ctx.fillStyle = '#7cc6ff12'; for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
}

// ----- Écran principal -----
// opts : { dialog, engine, enqueteId, onReward(reward), onClose() }
export function openVeille({ dialog, engine, enqueteId = 'ch2-enclave', onReward = () => {}, onClose = () => {} }) {
  const def = ENQUETES[enqueteId]; if (!def || !dialog) return null;
  ensureStyle();
  const lockId = Object.keys(def.locks)[0], lock = def.locks[lockId], keyDef = def.keys[lock.opens], memory = MEMORIES[keyDef?.memory];
  let tab = 'notes', typed = '', raf = 0, flash = '', stopHolo = () => {};
  const root = el('div', 'vl'); root.setAttribute('role', 'region'); root.setAttribute('aria-label', 'Poste de veille');
  const head = el('div', 'vl-head'); head.append(el('span', 'vl-kicker', 'Poste de veille'), el('h2', '', def.title.replace(/^POSTE DE VEILLE · /, '')));
  const tabs = el('div', 'vl-tabs'); tabs.setAttribute('role', 'tablist');
  const panel = el('div', 'vl-panel'); panel.setAttribute('role', 'tabpanel');
  const close = el('button', 'vl-close', 'Fermer'); close.type = 'button';
  const x = el('button', 'vl-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Fermer le poste de veille');
  root.append(head, x, tabs, panel, close);

  const TABS = [['notes', 'Notes'], ['board', 'Tableau'], ['lock', 'Serrure'], ['memory', 'Mémoire']];
  function paintTabs() {
    tabs.replaceChildren();
    for (const [id, label] of TABS) {
      const b = el('button', '', label); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(tab === id));
      if (id === 'memory' && !engine.hasKey(lock.opens)) { b.disabled = true; b.title = 'Une clé mémoire est nécessaire.'; }
      b.onclick = () => { if (!b.disabled) go(id); };
      tabs.append(b);
    }
  }
  function go(id) {
    stopHolo(); stopHolo = () => {}; tab = id; paintTabs(); panel.replaceChildren(); ({ notes, board, lock: lockPanel, memory: memPanel })[id]();
    tabs.querySelector('[aria-selected="true"]')?.focus?.({ preventScroll: true }); // le clavier reste dans l'écran du poste
  }

  function notes() {
    panel.append(el('p', '', def.intro));
    for (const n of def.notes) panel.append(el('p', 'vl-note', n));
  }
  function board() {
    const pr = engine.progress(enqueteId);
    panel.append(el('p', 'vl-count', `Indices recoupés : ${pr.found} / ${pr.total}`));
    const cards = el('div', 'vl-cards');
    for (const c of engine.board(enqueteId)) {
      const card = el('div', 'vl-card' + (c.found ? '' : ' vl-empty'));
      card.append(el('strong', '', c.found ? c.label : 'Indice à trouver'), el('span', '', c.found ? c.text : 'Cherche dans le dispensaire et la radio : un document n’a pas encore été lu.'));
      cards.append(card);
    }
    panel.append(cards, el('p', 'vl-note', 'Le code n’est écrit nulle part : il se déduit des indices, dans l’ordre indiqué par les notes.'));
  }
  function lockPanel() {
    const open = engine.isOpen(lockId);
    panel.append(el('p', '', lock.label + (open ? ' · OUVERTE' : ' · FERMÉE')));
    const slots = el('div', 'vl-slots'); slots.setAttribute('aria-live', 'polite');
    const msg = el('p', 'vl-msg'); msg.setAttribute('role', 'status');
    const paintSlots = () => { slots.replaceChildren(...Array.from({ length: lock.digits.length }, (_, i) => el('span', '', open ? '✓' : typed[i] || '·'))); };
    paintSlots();
    panel.append(slots);
    if (open) {
      msg.textContent = 'La réserve d’Inès est ouverte. La clé mémoire est dans ton équipement.'; msg.className = 'vl-msg vl-good'; panel.append(msg); return;
    }
    const pad = el('div', 'vl-pad');
    const push = d => { if (typed.length < lock.digits.length) { typed += d; msg.textContent = ''; msg.className = 'vl-msg'; paintSlots(); } };
    const back = () => { typed = typed.slice(0, -1); paintSlots(); };
    const submit = () => {
      if (typed.length < lock.digits.length) { msg.textContent = `Il faut ${lock.digits.length} chiffres.`; msg.className = 'vl-msg'; return; }
      const r = engine.tryCode(lockId, typed);
      if (r.state === 'open') {
        if (r.reward) onReward(r.reward);
        flash = r.reward?.notice || ''; typed = ''; go('memory'); return;
      }
      slots.classList.remove('vl-shake'); void slots.offsetWidth; slots.classList.add('vl-shake');
      msg.className = 'vl-msg vl-bad'; msg.textContent = 'Code refusé.' + (r.hint ? ' ' + r.hint : '');
      typed = ''; paintSlots();
    };
    for (const d of ['1', '2', '3', '4', '5', '6', '7', '8', '9']) { const b = el('button', '', d); b.type = 'button'; b.onclick = () => push(d); pad.append(b); }
    const bk = el('button', '', '⌫'); bk.type = 'button'; bk.setAttribute('aria-label', 'Effacer'); bk.onclick = back;
    const z = el('button', '', '0'); z.type = 'button'; z.onclick = () => push('0');
    const ok = el('button', 'vl-go', 'OK'); ok.type = 'button'; ok.onclick = submit;
    pad.append(bk, z, ok);
    panel.append(pad, msg);
    keyHandler = e => {
      if (tab !== 'lock') return;
      if (/^[0-9]$/.test(e.key)) { push(e.key); e.preventDefault(); e.stopPropagation(); }
      else if (e.key === 'Backspace') { back(); e.preventDefault(); e.stopPropagation(); }
      else if (e.key === 'Enter') { submit(); e.preventDefault(); e.stopPropagation(); }
    };
  }
  function memPanel() {
    if (!engine.hasKey(lock.opens) || !memory) { panel.append(el('p', '', 'Aucune clé mémoire. Ouvre d’abord la réserve d’Inès.')); return; }
    if (flash) { panel.append(el('p', 'vl-msg vl-good', flash)); flash = ''; }
    panel.append(el('p', 'vl-note', keyDef.text));
    const box = el('div', 'vl-holo'), canvas = el('canvas'); canvas.width = 480; canvas.height = 270;
    canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', 'Hologramme : ' + memory.title);
    const line = el('p', 'vl-line'); line.setAttribute('aria-live', 'polite');
    const play = el('button', '', 'Projeter le souvenir'); play.type = 'button';
    box.append(canvas, line, play); panel.append(box);
    const ctx = canvas.getContext('2d');
    drawSkyline(ctx, canvas.width, canvas.height, 0, 0);
    const STEP = 4.4, reduce = reducedMotion();
    function run() {
      cancelAnimationFrame(raf); play.textContent = 'Rejouer'; const t0 = performance.now();
      const frame = now => {
        const t = (now - t0) / 1000, i = Math.min(memory.lines.length - 1, Math.floor(t / STEP)), within = t - i * STEP;
        const last = i === memory.lines.length - 1;
        line.textContent = memory.lines[i];
        const glitch = last ? Math.min(1, within / 3) : (within < .25 ? .3 : 0);
        drawSkyline(ctx, canvas.width, canvas.height, t, glitch);
        if (t < STEP * memory.lines.length) raf = requestAnimationFrame(frame); else { line.textContent = memory.lines.at(-1) + ' — ' + memory.footer; }
      };
      if (reduce) { line.textContent = memory.lines.join(' ') + ' — ' + memory.footer; drawSkyline(ctx, canvas.width, canvas.height, 0, 0); return; }
      raf = requestAnimationFrame(frame);
    }
    play.onclick = run; stopHolo = () => cancelAnimationFrame(raf);
  }

  let keyHandler = null;
  const onKey = e => keyHandler?.(e);
  document.addEventListener('keydown', onKey, true);
  const finish = () => { stopHolo(); document.removeEventListener('keydown', onKey, true); dialog.removeEventListener('close', finish); dialog.classList.remove('vl-open'); onClose(); };
  dialog.addEventListener('close', finish);
  close.onclick = x.onclick = () => dialog.close();

  dialog.replaceChildren(root); dialog.classList.add('vl-open');
  go(engine.isOpen(lockId) ? 'memory' : 'notes');
  dialog.showModal();
  return { close: () => dialog.close(), go };
}
