// Écran du poste de veille : notes, tableau d'enquête, serrure à code, souvenir holographique.
// Il s'installe dans la boîte de dialogue du journal de la page (même blocage des commandes, même fermeture) et ne
// connaît que le moteur d'enquête (`investigation-engine.js`) : aucune scène, aucune lumière ajoutée.
import { ENQUETES, MEMORIES } from './investigation-data.js';
import { normalizeDesktopGamepad, desktopActionPressed } from './desktop-input.js';

const STYLE_ID = 'vl-style';
const CSS = `
dialog.vl-open{color:#e9dfcf;background:#1a1e2a;border:1px solid #a68d81;border-radius:10px;width:min(34rem,90vw);max-height:80vh;padding:1.3rem;overflow:auto}dialog.vl-open::backdrop{background:#0009}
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

// ----- Scène du hall d'essai : une cible, des étincelles, une grue qui descend -----
export function drawFoundry(ctx, w, h, t, glitch = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a0706'); g.addColorStop(.65, '#1c0d07'); g.addColorStop(1, '#2b1409');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // Lueur du four, à gauche.
  const glow = ctx.createRadialGradient(w * .06, h * .55, 4, w * .06, h * .55, w * .6); glow.addColorStop(0, '#ff7a2a66'); glow.addColorStop(1, '#ff7a2a00');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
  let seed = 31; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // Charpente et rail de la grue.
  ctx.strokeStyle = '#3a2a22'; ctx.lineWidth = 2;
  for (let x = 0; x <= w; x += w / 8) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + w / 16, h * .12); ctx.lineTo(x + w / 8, 0); ctx.stroke(); }
  ctx.fillStyle = '#2a1f1a'; ctx.fillRect(0, h * .12, w, 6);
  const floor = h * .86; ctx.fillStyle = '#150b07'; ctx.fillRect(0, floor, w, h - floor);
  ctx.fillStyle = '#ff7a2a22'; ctx.fillRect(0, floor, w, 2);
  // Cibles d'essai : piquets à disque, de part et d'autre.
  for (const cx of [w * .22, w * .36, w * .66, w * .8]) {
    ctx.fillStyle = '#2d2420'; ctx.fillRect(cx - 2, floor - h * .3, 4, h * .3);
    ctx.beginPath(); ctx.arc(cx, floor - h * .3, h * .06, 0, Math.PI * 2); ctx.fillStyle = '#3a2d27'; ctx.fill();
    ctx.strokeStyle = '#7a4a2e'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, floor - h * .3, h * .035, 0, Math.PI * 2); ctx.stroke();
  }
  // NX-1, au centre : tronc, tête, bras, jambes ; une diode qui clignote.
  const rx = w * .51, top = floor - h * .42;
  const lift = Math.max(0, Math.min(1, (t - 14) / 7)) * h * .34;       // la grue le soulève dans la dernière scène
  ctx.save(); ctx.translate(0, -lift);
  ctx.fillStyle = '#4a4540'; ctx.fillRect(rx - 16, top + 34, 32, 54);                  // tronc
  ctx.fillRect(rx - 22, top + 40, 8, 40); ctx.fillRect(rx + 14, top + 44, 8, 34);       // bras
  ctx.fillRect(rx - 14, top + 88, 10, 38); ctx.fillRect(rx + 4, top + 88, 10, 38);      // jambes
  ctx.fillStyle = '#5b554f'; ctx.fillRect(rx - 13, top + 8, 26, 26);                    // tête
  ctx.fillStyle = '#e9dfcf'; ctx.fillRect(rx - 11, top + 54, 22, 9);                    // étiquette REBUT
  ctx.fillStyle = '#a2362a'; ctx.fillRect(rx - 9, top + 57, 18, 2);
  const on = Math.sin(t * 5) > 0; ctx.fillStyle = on ? '#ff3b30' : '#3a1210'; ctx.beginPath(); ctx.arc(rx + 6, top + 14, 3, 0, Math.PI * 2); ctx.fill();
  // Câble et crochet de la grue.
  ctx.strokeStyle = '#6b5a4e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(rx, h * .12 - lift); ctx.lineTo(rx, top - 4); ctx.stroke();
  ctx.fillStyle = '#6b5a4e'; ctx.fillRect(rx - 7, top - 8, 14, 7);                     // crochet
  ctx.restore();
  // Étincelles.
  for (let i = 0; i < 46; i++) {
    const sx = rnd() * w, sp = .3 + rnd() * .7, ph = rnd() * 6, y = floor - ((t * sp * 28 + ph * 40) % (h * .7)), a = .25 + .6 * rnd();
    ctx.globalAlpha = a; ctx.fillStyle = rnd() > .5 ? '#ffb347' : '#ff7a2a'; ctx.fillRect(sx + Math.sin(t + ph) * 4, y, 1.6, 1.6);
  }
  ctx.globalAlpha = 1;
  if (glitch > 0) {
    for (let i = 0; i < 6; i++) { const y = rnd() * h, bh = 4 + rnd() * 14, dx = (rnd() - .5) * 40 * glitch; ctx.drawImage(ctx.canvas, 0, y, w, bh, dx, y, w, bh); }
    ctx.fillStyle = '#050403'; ctx.globalAlpha = Math.min(.92, glitch); ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1;
  }
  ctx.fillStyle = '#ffb34712'; for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
}
// Souvenir du chapitre 10 « Le lot T-2 » : une paillasse, deux berceaux, deux petites sphères (rose et bleue) qui s'allument l'une après l'autre.
export function drawLab(ctx, w, h, t, glitch = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#060b14'); g.addColorStop(1, '#0d1b2c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // Baie vitrée et lumière froide du plafond.
  ctx.fillStyle = '#12263c'; ctx.fillRect(w * .08, h * .1, w * .84, h * .38);
  ctx.strokeStyle = '#2f5b82'; ctx.lineWidth = 2; for (let x = w * .08; x <= w * .92 + 1; x += w * .84 / 6) { ctx.beginPath(); ctx.moveTo(x, h * .1); ctx.lineTo(x, h * .48); ctx.stroke(); }
  const cold = ctx.createLinearGradient(0, 0, 0, h * .6); cold.addColorStop(0, '#8fd6ff22'); cold.addColorStop(1, '#8fd6ff00');
  ctx.fillStyle = cold; ctx.fillRect(0, 0, w, h * .6);
  // Paillasse.
  const top = h * .66; ctx.fillStyle = '#1b2a3a'; ctx.fillRect(w * .12, top, w * .76, 8);
  ctx.fillStyle = '#101a26'; ctx.fillRect(w * .14, top + 8, w * .72, h - top);
  ctx.fillStyle = '#243649'; ctx.fillRect(w * .12, top - 2, w * .76, 2);
  // Deux berceaux et deux sphères : la 01 (rose) s'allume à t = 1,5 s, la 14 (bleue) clignote tout de suite et trop vite.
  const cradles = [[w * .38, '#ff67b6', '01', t > 1.5], [w * .62, '#5fd4ff', '14', true]];
  for (const [cx, color, label, lit] of cradles) {
    ctx.fillStyle = '#2a3b4f'; ctx.fillRect(cx - 24, top - 10, 48, 10); ctx.fillRect(cx - 4, top - 18, 8, 10);
    const pulse = label === '14' ? (Math.sin(t * 9) > 0 ? 1 : .35) : lit ? .75 + .25 * Math.sin(t * 2) : .12;
    ctx.globalAlpha = pulse; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(cx, top - 38, 20, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = pulse * .25; ctx.beginPath(); ctx.arc(cx, top - 38, 34, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1; ctx.fillStyle = '#0a131d'; ctx.beginPath(); ctx.arc(cx - 6, top - 44, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8f1ff'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(label, cx, top + 26);
  }
  // Étiquette du lot, qui se détache quand la scène avance ; ligne « ne pas séparer » à la fin.
  ctx.fillStyle = '#e8f1ff'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('T-2', w * .5, top + 14);
  if (t > 12) { ctx.globalAlpha = Math.min(1, (t - 12) / 3); ctx.fillStyle = '#ffd3e4'; ctx.fillText('NE PAS SÉPARER', w * .5, top + 42); ctx.globalAlpha = 1; }
  // Poussière en suspension.
  let seed = 17; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 40; i++) { const x = rnd() * w, y = (rnd() * h * .7 + t * 4 * (.3 + rnd())) % (h * .7); ctx.globalAlpha = .2 + .3 * rnd(); ctx.fillStyle = '#bfe6ff'; ctx.fillRect(x, y, 1.4, 1.4); }
  ctx.globalAlpha = 1;
  if (glitch > 0) { for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(95,212,255,${.08 * glitch})`; ctx.fillRect(0, Math.random() * h, w, 2 + Math.random() * 4); } }
}

// « Les quatre » : une cuisine de Vesper un soir d'hiver, quatre enfants, une photo prise sans que personne regarde l'objectif.
// Après la photo (t > 13,2 s), l'image se fige dans un cadre et un voile ferme le reste : « verrouillé ».
export function drawFamily(ctx, w, h, t, glitch = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1a1018'); g.addColorStop(1, '#2a1b20');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // Fenêtre sur la ville : néons roses et bleus, quelques toits.
  ctx.fillStyle = '#10182a'; ctx.fillRect(w * .62, h * .12, w * .3, h * .36);
  ctx.strokeStyle = '#4a3a52'; ctx.lineWidth = 3; ctx.strokeRect(w * .62, h * .12, w * .3, h * .36);
  ctx.beginPath(); ctx.moveTo(w * .77, h * .12); ctx.lineTo(w * .77, h * .48); ctx.moveTo(w * .62, h * .3); ctx.lineTo(w * .92, h * .3); ctx.stroke();
  for (let i = 0; i < 7; i++) { const bx = w * (.64 + i * .038), bh = h * (.08 + ((i * 37) % 11) / 100); ctx.fillStyle = '#0b1120'; ctx.fillRect(bx, h * .48 - bh, w * .03, bh); ctx.globalAlpha = .6 + .4 * Math.sin(t * 2 + i); ctx.fillStyle = i % 2 ? '#ff67b6' : '#5fd4ff'; ctx.fillRect(bx + 2, h * .48 - bh + 3, w * .012, 2); ctx.globalAlpha = 1; }
  // Lampe de cuisine : la lumière chaude de la pièce.
  const warm = ctx.createRadialGradient(w * .3, h * .18, 4, w * .3, h * .3, w * .46); warm.addColorStop(0, '#ffcf9a55'); warm.addColorStop(1, '#ffcf9a00');
  ctx.fillStyle = warm; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#e8c89a'; ctx.beginPath(); ctx.arc(w * .3, h * .14, 7, 0, Math.PI * 2); ctx.fill();
  // Table.
  const top = h * .66; ctx.fillStyle = '#3a2a2c'; ctx.fillRect(w * .08, top, w * .84, 7); ctx.fillStyle = '#251a1d'; ctx.fillRect(w * .1, top + 7, w * .8, h - top);
  // Les quatre : Ghjulia (rose), Lisandru (bleu), Gabrielle et Carla, plus petites.
  const kids = [[.26, 1, '#ff67b6', 'G'], [.40, 1, '#5fd4ff', 'L'], [.56, .62, '#ff9ccd', 'g'], [.68, .62, '#8fe0ff', 'c']];
  kids.forEach(([fx, sc, color, id], i) => {
    const cx = w * fx, bob = Math.sin(t * 1.3 + i * 1.7) * 1.5 * (t < 13.2 ? 1 : 0), base = top;
    ctx.fillStyle = '#2d2230'; ctx.fillRect(cx - 14 * sc, base - 44 * sc + bob, 28 * sc, 44 * sc);
    ctx.fillStyle = color; ctx.fillRect(cx - 15 * sc, base - 44 * sc + bob, 30 * sc, 6 * sc);
    ctx.fillStyle = '#e8c9ad'; ctx.beginPath(); ctx.arc(cx + (i === 3 ? 1 : 0), base - 56 * sc + bob, 10 * sc, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241a20'; ctx.beginPath(); ctx.arc(cx, base - 61 * sc + bob, 10.5 * sc, Math.PI, 0); ctx.fill();
  });
  // Objets sur la table : une radio ouverte (Lisandru), des crayons de couleur (Gabrielle, Carla), un bol qui fume.
  ctx.fillStyle = '#4a4040'; ctx.fillRect(w * .36, top - 9, 22, 9); ctx.fillStyle = '#ff9a3c'; ctx.fillRect(w * .37, top - 7, 4, 4);
  ['#ff67b6', '#5fd4ff', '#ffd36b', '#9be08a'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(w * .6 + i * 6 + (t > 4.4 ? (i % 2) * 8 : 0), top - 4, 3, 4); });
  ctx.fillStyle = '#d8d2c8'; ctx.fillRect(w * .5, top - 10, 14, 10);
  for (let i = 0; i < 3; i++) { ctx.globalAlpha = .25; ctx.fillStyle = '#fff'; ctx.fillRect(w * .5 + 4 + i * 3, top - 20 - ((t * 9 + i * 7) % 18), 1.5, 8); ctx.globalAlpha = 1; }
  // La berceuse : quelques notes qui montent de la gauche, de t = 8,8 à t = 13,2.
  if (t > 8.8 && t < 13.2) for (let i = 0; i < 4; i++) { const k = (t * .5 + i * .25) % 1; ctx.globalAlpha = Math.sin(k * Math.PI) * .7; ctx.fillStyle = '#ffd3e4'; ctx.font = '14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(i % 2 ? '♩' : '♪', w * (.12 + i * .03), h * .55 - k * h * .3); ctx.globalAlpha = 1; }
  // La photo : un éclair à t = 13,2 s, puis l'image reste dans un cadre blanc ; le voile ferme le reste.
  if (t > 13.2) {
    const f = Math.min(1, (t - 13.2) / .4); ctx.globalAlpha = Math.max(0, 1 - (t - 13.2) * 2.2); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1;
    ctx.strokeStyle = '#f4efe6'; ctx.lineWidth = 8 * f; ctx.strokeRect(6, 6, w - 12, h - 12);
    if (t > 17.6) { ctx.globalAlpha = Math.min(.8, (t - 17.6) / 3); ctx.fillStyle = '#10080c'; ctx.fillRect(0, h * .72, w, h * .28); ctx.globalAlpha = 1; ctx.fillStyle = '#ffd3e4'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('SOUVENIR VERROUILLÉ', w * .5, h * .9); }
  }
  // Poussière dans la lumière de la lampe.
  let seed = 29; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 30; i++) { const x = rnd() * w * .6, y = (rnd() * h * .6 + t * 3 * (.3 + rnd())) % (h * .6); ctx.globalAlpha = .15 + .3 * rnd(); ctx.fillStyle = '#ffe6c4'; ctx.fillRect(x, y, 1.3, 1.3); }
  ctx.globalAlpha = 1;
  if (glitch > 0) { for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(255,103,182,${.08 * glitch})`; ctx.fillRect(0, Math.random() * h, w, 2 + Math.random() * 4); } }
}

// « Le guichet des départs » : une table à tréteaux au coin d'une place de Vesper à l'aube, une file de silhouettes, un tas de badges gris qui grandit.
// Au bout de la dernière ligne (t > 17,6 s) un compteur de remises s'affiche : 213.
export function drawGuichet(ctx, w, h, t, glitch = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1d2230'); g.addColorStop(.55, '#6a5a58'); g.addColorStop(1, '#2a2226');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // Immeubles à contre-jour, fenêtres éteintes, quelques-unes allumées.
  for (let i = 0; i < 9; i++) { const bx = i * w / 8.2 - 6, bh = h * (.28 + ((i * 41) % 17) / 100); ctx.fillStyle = '#141824'; ctx.fillRect(bx, h * .62 - bh, w / 8.6, bh); ctx.fillStyle = i % 3 ? '#ffcf8a33' : '#ffcf8a99'; ctx.fillRect(bx + 6, h * .62 - bh + 10, 4, 4); ctx.fillRect(bx + 18, h * .62 - bh + 26, 4, 4); }
  // Sol de la place.
  ctx.fillStyle = '#2d2628'; ctx.fillRect(0, h * .62, w, h * .38);
  // Table à tréteaux et carton.
  const tx = w * .62, ty = h * .7; ctx.fillStyle = '#4a3b33'; ctx.fillRect(tx - 54, ty, 108, 6); ctx.fillRect(tx - 48, ty + 6, 5, 26); ctx.fillRect(tx + 43, ty + 6, 5, 26);
  ctx.fillStyle = '#d9cfba'; ctx.fillRect(tx - 30, ty - 52, 60, 26); ctx.fillStyle = '#2b2a28'; ctx.font = '9px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('ON REND,', tx, ty - 40); ctx.fillText('ON PART.', tx, ty - 30);
  ctx.strokeStyle = '#4a3b33'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx - 22, ty - 26); ctx.lineTo(tx - 22, ty); ctx.moveTo(tx + 22, ty - 26); ctx.lineTo(tx + 22, ty); ctx.stroke();
  // Lanterne : halo chaud qui respire.
  const lx = tx + 40, ly = ty - 14, glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 60); glow.addColorStop(0, `rgba(255,200,120,${.55 + .1 * Math.sin(t * 3)})`); glow.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = glow; ctx.fillRect(lx - 60, ly - 60, 120, 120); ctx.fillStyle = '#f3c887'; ctx.fillRect(lx - 3, ly - 6, 6, 9);
  // Le tas de badges : il grandit avec les remises (jusqu'à 18 badges), puis ne bouge plus.
  const piled = Math.min(18, Math.floor(t * 1.1)); ctx.fillStyle = '#6f7378';
  for (let i = 0; i < piled; i++) { ctx.fillRect(tx - 24 + (i % 6) * 6 + ((i * 7) % 3), ty - 3 - Math.floor(i / 6) * 3, 5, 3); }
  // La file : cinq silhouettes arrivent de la gauche, chacune rend son badge puis s'assoit ou s'éloigne vers le bas de l'image.
  const walkers = [[0, '#3a3440', 1], [3.6, '#4a3e42', 1], [7.2, '#2f3a44', .62], [8.2, '#2f3a44', .62], [10.5, '#403a30', 1]];
  walkers.forEach(([t0, color, sc], i) => {
    const age = t - t0; if (age < 0) return;
    const stop = tx - 70 - i * 3, x = age < 3 ? -20 + (stop + 20) * (age / 3) : age < 5 ? stop : stop + (age - 5) * (i % 2 ? 28 : -22), base = h * .86 - (age > 5 ? (age - 5) * 3 : 0);
    if (x < -40 || x > w + 40) return;
    ctx.globalAlpha = age > 9 ? Math.max(.25, 1 - (age - 9) / 6) : 1;
    ctx.fillStyle = color; ctx.fillRect(x - 7 * sc, base - 30 * sc, 14 * sc, 30 * sc); ctx.fillStyle = '#e1c4a8'; ctx.beginPath(); ctx.arc(x, base - 36 * sc, 6 * sc, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  });
  // Compteur final et poussière.
  if (t > 17.6) { ctx.globalAlpha = Math.min(1, (t - 17.6) / 2); ctx.fillStyle = '#10080c'; ctx.fillRect(w * .3, h * .08, w * .4, 34); ctx.fillStyle = '#ffe2b8'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('213 REMISES', w * .5, h * .08 + 21); ctx.globalAlpha = 1; }
  let seed = 41; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) { const x = rnd() * w, y = (rnd() * h * .8 + t * 2.5 * (.3 + rnd())) % (h * .8); ctx.globalAlpha = .12 + .25 * rnd(); ctx.fillStyle = '#ffe9c8'; ctx.fillRect(x, y, 1.3, 1.3); }
  ctx.globalAlpha = 1;
  if (glitch > 0) { for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(224,201,166,${.08 * glitch})`; ctx.fillRect(0, Math.random() * h, w, 2 + Math.random() * 4); } }
}

// « Les tours de veille » : la chambre du fond à Vesper, une veilleuse en forme de lune, quatre lits, un carnet à quatre colonnes.
// Les coches se posent au rythme des lignes (4,4 s) ; à t > 17,6 s la dernière case de la dernière colonne reste vide et clignote.
export function drawVeille(ctx, w, h, t, glitch = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1020'); g.addColorStop(1, '#1b1724');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // Fenêtre, étoiles, lune.
  ctx.fillStyle = '#0e1630'; ctx.fillRect(w * .06, h * .08, w * .3, h * .36); ctx.strokeStyle = '#3a3a58'; ctx.lineWidth = 3; ctx.strokeRect(w * .06, h * .08, w * .3, h * .36);
  ctx.beginPath(); ctx.moveTo(w * .21, h * .08); ctx.lineTo(w * .21, h * .44); ctx.moveTo(w * .06, h * .26); ctx.lineTo(w * .36, h * .26); ctx.stroke();
  let seed = 53; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 18; i++) { ctx.globalAlpha = .4 + .5 * Math.abs(Math.sin(t * .8 + i)); ctx.fillStyle = '#dfe8ff'; ctx.fillRect(w * (.07 + rnd() * .28), h * (.09 + rnd() * .34), 1.4, 1.4); }
  ctx.globalAlpha = 1;
  // Veilleuse en forme de lune : halo doux qui respire.
  const lx = w * .78, ly = h * .24, halo = ctx.createRadialGradient(lx, ly, 3, lx, ly, w * .3); halo.addColorStop(0, `rgba(255,226,160,${.5 + .08 * Math.sin(t * 1.6)})`); halo.addColorStop(1, 'rgba(255,226,160,0)');
  ctx.fillStyle = halo; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#ffe2a0'; ctx.beginPath(); ctx.arc(lx, ly, 9, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#1b1724'; ctx.beginPath(); ctx.arc(lx + 4, ly - 2, 8, 0, Math.PI * 2); ctx.fill();
  // Quatre lits : deux grands (rose, bleu), deux petits ; la veilleuse du tour en cours éclaire le lit qui veille.
  const beds = [[.12, 1, '#ff67b6'], [.32, 1, '#5fd4ff'], [.54, .66, '#ff9ccd'], [.70, .66, '#8fe0ff']], watch = Math.min(3, Math.floor(t / 4.4 - .5 + 1e-9));
  beds.forEach(([fx, sc, c], i) => {
    const bx = w * fx, by = h * .62; ctx.fillStyle = '#2c2434'; ctx.fillRect(bx - 28 * sc, by, 56 * sc, 18 * sc); ctx.fillStyle = c; ctx.globalAlpha = i === watch ? .9 : .45; ctx.fillRect(bx - 26 * sc, by - 6 * sc, 52 * sc, 10 * sc); ctx.globalAlpha = 1;
    if (i === watch) { ctx.fillStyle = '#e1c4a8'; ctx.beginPath(); ctx.arc(bx - 14 * sc, by - 12 * sc, 6 * sc, 0, Math.PI * 2); ctx.fill(); }
  });
  // Carnet des veilles : quatre colonnes, trois lignes ; une coche par tour tenu.
  const cx0 = w * .12, cy0 = h * .74, cw = w * .19, rh = h * .075;
  ctx.fillStyle = '#d9d2c2'; ctx.fillRect(cx0 - 8, cy0 - 14, cw * 4 + 12, rh * 3 + 20);
  ctx.fillStyle = '#2b2a28'; ctx.font = '8px sans-serif'; ctx.textAlign = 'center';
  ['G', 'L', 'g', 'c'].forEach((n, i) => ctx.fillText(n, cx0 + cw * (i + .5), cy0 - 4));
  ctx.strokeStyle = '#8a8374'; ctx.lineWidth = 1; for (let i = 0; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(cx0 + cw * i, cy0); ctx.lineTo(cx0 + cw * i, cy0 + rh * 3); ctx.stroke(); }
  for (let r = 0; r <= 3; r++) { ctx.beginPath(); ctx.moveTo(cx0, cy0 + rh * r); ctx.lineTo(cx0 + cw * 4, cy0 + rh * r); ctx.stroke(); }
  const ticks = Math.min(11, Math.max(0, Math.floor((t - 4.4) / 1.6) + 1));
  for (let k = 0; k < ticks; k++) { const col = k % 4, row = Math.floor(k / 4); if (col === 3 && row === 2) continue; ctx.strokeStyle = col % 2 ? '#2f5f9a' : '#a03b78'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(cx0 + cw * col + cw * .3, cy0 + rh * row + rh * .5); ctx.lineTo(cx0 + cw * col + cw * .45, cy0 + rh * row + rh * .8); ctx.lineTo(cx0 + cw * col + cw * .72, cy0 + rh * row + rh * .2); ctx.stroke(); }
  // Dernière case de la dernière colonne : vide, « à décider », elle clignote.
  if (t > 17.6) { const bl = .5 + .5 * Math.sin(t * 4); ctx.globalAlpha = Math.min(1, (t - 17.6) / 1.5) * (.55 + .45 * bl); ctx.strokeStyle = '#2b2a28'; ctx.lineWidth = 1.4; ctx.strokeRect(cx0 + cw * 3 + 3, cy0 + rh * 2 + 3, cw - 6, rh - 6); ctx.fillStyle = '#2b2a28'; ctx.font = '7px sans-serif'; ctx.fillText('à décider', cx0 + cw * 3.5, cy0 + rh * 2.62); ctx.globalAlpha = 1; }
  // Poussière dans la lumière de la lune.
  for (let i = 0; i < 22; i++) { const x = w * .5 + rnd() * w * .5, y = (rnd() * h * .6 + t * 2.2 * (.3 + rnd())) % (h * .6); ctx.globalAlpha = .12 + .25 * rnd(); ctx.fillStyle = '#fff0cc'; ctx.fillRect(x, y, 1.3, 1.3); }
  ctx.globalAlpha = 1;
  if (glitch > 0) { for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(143,224,255,${.08 * glitch})`; ctx.fillRect(0, Math.random() * h, w, 2 + Math.random() * 4); } }
}

const SCENES = { skyline: drawSkyline, foundry: drawFoundry, lab: drawLab, family: drawFamily, guichet: drawGuichet, veille: drawVeille };

// ----- Écran principal -----
// opts : { dialog, engine, enqueteId, onReward(reward), onClose() }
// pad : true quand la page ne transmet pas la manette à la boîte (chapitre 6) : l'écran lit alors la manette lui-même.
export function openVeille({ dialog, engine, enqueteId = 'ch2-enclave', onReward = () => {}, onClose = () => {}, pad = false }) {
  const def = ENQUETES[enqueteId]; if (!def || !dialog) return null;
  ensureStyle();
  const lockId = Object.keys(def.locks)[0], lock = def.locks[lockId], keyDef = def.keys[lock.opens], memory = MEMORIES[keyDef?.memory];
  let tab = 'notes', typed = '', raf = 0, flash = '', stopHolo = () => {};
  const root = el('div', 'vl'); root.setAttribute('role', 'region'); root.setAttribute('aria-label', def.kicker || 'Poste de veille');
  const head = el('div', 'vl-head'); head.append(el('span', 'vl-kicker', def.kicker || 'Poste de veille'), el('h2', '', def.title.replace(/^POSTE DE [A-ZÉ]+ · /, '')));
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
      card.append(el('strong', '', c.found ? c.label : 'Indice à trouver'), el('span', '', c.found ? c.text : def.searchHint || 'Cherche dans le dispensaire et la radio : un document n’a pas encore été lu.'));
      cards.append(card);
    }
    panel.append(cards);
    // Poste ultime : rappel des postes de la campagne (ouvert = la clé a été gagnée, fermé = personne ne l'ouvrira à la place du joueur).
    if (def.recap?.length) {
      const solved = id => engine.progress(id).solved, n = def.recap.filter(solved).length;
      panel.append(el('p', 'vl-count', `Postes ouverts : ${n} / ${def.recap.length}`));
      const rc = el('div', 'vl-cards');
      for (const id of def.recap) {
        const r = ENQUETES[id]; if (!r) continue;
        const ok = solved(id), key = Object.values(r.keys)[0], card = el('div', 'vl-card' + (ok ? '' : ' vl-empty'));
        card.append(el('strong', '', `Chapitre ${r.level} · ${r.kicker || 'Poste de veille'}`), el('span', '', ok ? `Ouvert : ${key.label}. Souvenir : « ${MEMORIES[key.memory]?.title || ''} ».` : 'Fermé : ce poste n’a pas été ouvert.'));
        rc.append(card);
      }
      panel.append(rc);
    }
    panel.append(el('p', 'vl-note', 'Le code n’est écrit nulle part : il se déduit des indices, dans l’ordre indiqué par les notes.'));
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
    const ctx = canvas.getContext('2d'), draw = SCENES[memory.scene] || drawSkyline;
    draw(ctx, canvas.width, canvas.height, 0, 0);
    const STEP = 4.4, reduce = reducedMotion();
    function run() {
      cancelAnimationFrame(raf); play.textContent = 'Rejouer'; const t0 = performance.now();
      const frame = now => {
        const t = (now - t0) / 1000, i = Math.min(memory.lines.length - 1, Math.floor(t / STEP)), within = t - i * STEP;
        const last = i === memory.lines.length - 1;
        line.textContent = memory.lines[i];
        const glitch = last ? Math.min(1, within / 3) : (within < .25 ? .3 : 0);
        draw(ctx, canvas.width, canvas.height, t, glitch);
        if (t < STEP * memory.lines.length) raf = requestAnimationFrame(frame); else { line.textContent = memory.lines.at(-1) + ' — ' + memory.footer; }
      };
      if (reduce) { line.textContent = memory.lines.join(' ') + ' — ' + memory.footer; draw(ctx, canvas.width, canvas.height, 0, 0); return; }
      raf = requestAnimationFrame(frame);
    }
    play.onclick = run; stopHolo = () => cancelAnimationFrame(raf);
  }

  let keyHandler = null;
  const onKey = e => keyHandler?.(e);
  // Manette : la croix déplace le focus vers le bouton le plus proche dans la direction voulue (le clavier à l'écran est
  // une grille, pas une liste) ; la croix « action » de la page clique le bouton qui a le focus.
  dialog.padNav = c => {
    const dir = c.up ? 'up' : c.down ? 'down' : c.left ? 'left' : c.right ? 'right' : null; if (!dir) return;
    const items = [...dialog.querySelectorAll('button:not(:disabled)')], cur = document.activeElement;
    if (!items.includes(cur)) { items[0]?.focus(); return; }
    const r = cur.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let best = null, bd = Infinity;
    for (const b of items) {
      if (b === cur) continue;
      const q = b.getBoundingClientRect(), dx = q.left + q.width / 2 - cx, dy = q.top + q.height / 2 - cy;
      const along = dir === 'up' ? -dy : dir === 'down' ? dy : dir === 'left' ? -dx : dx;
      const across = dir === 'up' || dir === 'down' ? Math.abs(dx) : Math.abs(dy);
      if (along <= 4) continue;
      const d = along + across * 2; if (d < bd) { bd = d; best = b; }
    }
    (best || cur).focus();
  };
  document.addEventListener('keydown', onKey, true);
  let padRaf = 0;
  if (pad) {
    const held = new Set();
    const edge = (k, down) => { const fresh = down && !held.has(k); if (down) held.add(k); else held.delete(k); return fresh; };
    const loop = () => {
      padRaf = requestAnimationFrame(loop);
      let raw = null; try { raw = Array.from(navigator.getGamepads?.() || []).find(g => g?.connected); } catch { /* pas de manette */ }
      const p = normalizeDesktopGamepad(raw); if (!p) { held.clear(); return; }
      const ax = p.axes[0] || 0, ay = p.axes[1] || 0, down = a => desktopActionPressed(p, a);
      const c = { up: edge('u', down('up') || ay < -.6), down: edge('d', down('down') || ay > .6), left: edge('l', down('left') || ax < -.6), right: edge('r', down('right') || ax > .6) };
      if (c.up || c.down || c.left || c.right) dialog.padNav(c);
      if (edge('a', down('interact'))) { const f = document.activeElement; if (dialog.contains(f) && f.matches('button:not(:disabled)')) f.click(); }
    };
    padRaf = requestAnimationFrame(loop);
  }
  const finish = () => { cancelAnimationFrame(padRaf); stopHolo(); document.removeEventListener('keydown', onKey, true); dialog.removeEventListener('close', finish); delete dialog.padNav; dialog.classList.remove('vl-open'); onClose(); };
  dialog.addEventListener('close', finish);
  close.onclick = x.onclick = () => dialog.close();

  dialog.replaceChildren(root); dialog.classList.add('vl-open');
  go(engine.isOpen(lockId) ? 'memory' : 'notes');
  dialog.showModal();
  tabs.querySelector('[aria-selected="true"]')?.focus?.({ preventScroll: true }); // showModal() donne le focus au premier bouton : on le remet sur l'onglet actif
  return { close: () => dialog.close(), go };
}
