import {isDesktopPadNeutral,PAD_NEUTRAL_DEADZONE} from './gamepad-neutral.js';
import {installMenuPadNavigation,dedicatedPadMenuOpen,menuDirection,createMenuDirectionRepeat} from './menu-pad-navigation.js';
// Prefer the browser's standard mapping. Raw HID devices must match a known
// DualShock 4 signature: treating a resting trigger as a stick caused drift.
export const DESKTOP_DEADZONE = PAD_NEUTRAL_DEADZONE;
export const DESKTOP_BUTTONS = Object.freeze({ jump: 0, crouch: 1, melee: 2, next: 3, reload: 4, interact: 5,
  aim: 6, fire: 7, pause: 9, sprint: 10, up: 12, down: 13, left: 14, right: 15, journal:17 });
export const desktopAxis = value => Number.isFinite(value) && Math.abs(value) > DESKTOP_DEADZONE ? Math.max(-1, Math.min(1, value)) : 0;
export const desktopButtonPressed = button => !!button?.pressed || (Number.isFinite(button?.value) && button.value > .15);
// WebKit may omit the physical touchpad click (WebKit #266293). Share/View is an
// independent, unbound fallback; Home and touch contact never open the journal.
export const desktopActionPressed = (pad,action) => desktopButtonPressed(pad?.buttons?.[DESKTOP_BUTTONS[action]]) ||
 (action==='journal' && desktopButtonPressed(pad?.buttons?.[8]));
export const readGamepadList = () => { try { return Array.from(globalThis.navigator?.getGamepads?.() || []); } catch { return []; } };
const button = (value = 0, touched = false) => ({ value: Math.max(0, Math.min(1, value)), pressed: value > .15, touched: touched || value > 0 });
const identity = pad => `${pad.index}:${pad.id}:${pad.sourceMapping || pad.mapping}`;
const active = pad => !isDesktopPadNeutral(pad);
const knownDualShock4 = id => /\b054c\b.*\b(?:05c4|09cc|0ba0)\b/i.test(id) || /\bdualshock\s*4\b/i.test(id);

// The macOS HID layout is shared by USB/Bluetooth DS4 revisions. Axis 3/4
// are triggers (-1 at rest), axis 5 is right-stick Y, and axis 9 is the hat.
// Reference: Chromium gamepad_standard_mappings_mac.mm, MapperDualshock4.
// https://chromium.googlesource.com/chromium/src/+/refs/tags/125.0.6422.148/device/gamepad/gamepad_standard_mappings_mac.mm
export function normalizeDesktopGamepad(pad) {
  if (!pad || pad.connected === false || !pad.axes || !pad.buttons) return null;
  if (pad.mapping === 'standard') {
    return pad.axes.length >= 4 && pad.axes.slice(0, 4).every(Number.isFinite) && pad.buttons.length >= 12 ? pad : null;
  }
  // Deliberately do not guess from "Wireless Controller" alone, four axes,
  // trigger positions, or an unrecognised third-party clone's name.
  if (pad.mapping || !knownDualShock4(pad.id || '') || pad.axes.length !== 10 || pad.buttons.length < 12 || pad.buttons.length > 14
    || ![0, 1, 2, 3, 4, 5, 9].every(index => Number.isFinite(pad.axes[index]))) return null;
  const buttons = Array.from({ length: 18 }, () => button());
  const mapping = [1, 2, 0, 3, 4, 5, null, null, 8, 9, 10, 11, null, null, null, null, 12, 13];
  for (let i = 0; i < mapping.length; i++) if (mapping[i] !== null) buttons[i] = pad.buttons[mapping[i]] ?? button();
  buttons[6] = button((pad.axes[3] + 1) / 2);
  buttons[7] = button((pad.axes[4] + 1) / 2);
  // Neutral is outside [-1,1]; rounded sectors tolerate HID quantisation.
  const hat = pad.axes[9], sector = Math.round((hat + 1) * 3.5);
  if (hat >= -1 && hat <= 1 && Math.abs(hat - (sector / 3.5 - 1)) < .09) {
    for (const [index, sectors] of [[12, [7, 0, 1]], [13, [3, 4, 5]], [14, [5, 6, 7]], [15, [1, 2, 3]]]) {
      buttons[index] = button(sectors.includes(sector) ? 1 : 0);
    }
  }
  return { index: pad.index, id: pad.id, connected: pad.connected !== false, timestamp: pad.timestamp,
    mapping: 'standard', sourceMapping: 'dualshock4-macos-hid', axes: [pad.axes[0], pad.axes[1], pad.axes[2], pad.axes[5]],
    buttons, vibrationActuator: pad.vibrationActuator, hapticActuators: pad.hapticActuators };
}

export function createHeldCross(){
 let elapsed=0, sent=false;
 return function tick(held,dt){
  if(!held){elapsed=0;sent=false;return false;}
  elapsed+=Math.max(0,Math.min(.1,Number(dt)||0));
  if(!sent&&elapsed>=.23){sent=true;return true;}
  return false;
 };
}
export const SQUARE_HOLD=.45, TRIANGLE_REPEAT_DELAY=.36, TRIANGLE_REPEAT_INTERVAL=.19;
export function createPadCommandEdges(){
 const previous=new Set(),menuRepeat=createMenuDirectionRepeat();let menuClock=0;let heldSquare=0,squareLong=false,squareBlocked=false,repeatAt=0,nextBlocked=false,source=null,ready=false;
 function reset(){previous.clear();heldSquare=0;squareLong=false;squareBlocked=false;repeatAt=0;nextBlocked=false;source=null;ready=false;menuClock=0;menuRepeat(null,0);}
 function read(pad,dt,{menu=false,armed=false}={}){
  if(!pad){reset();return {actions:{},edges:new Set()};}
  const key=identity(pad),d=Math.max(0,Math.min(.1,Number(dt)||0)),actions={},edges=new Set();
  if(key!==source){reset();source=key;}
  // Only callers using DesktopGamepadInput may pass armed: the selector has
  // already seen this physical device at neutral, even when it hands off.
  if(armed)ready=true;
  if(!ready){if(!active(pad))ready=true;return {actions,edges};}
  for(const a of Object.keys(DESKTOP_BUTTONS)){const down=desktopActionPressed(pad,a);actions[a]=down;if(down&&!previous.has(a)&&a!=='melee')edges.add(a);}
  menuClock+=d;
  // The weapon carousel and journal own their actions; give them stick and
  // held directional navigation without ever turning stick movement into
  // combat shortcuts outside these two visible overlays.
  const menuDir=dedicatedPadMenuOpen()?menuRepeat(menuDirection(pad),menuClock):menuRepeat(null,menuClock);
  if(menuDir)edges.add(menuDir);
  const square=actions.melee,wasSquare=previous.has('melee');
  if(menu&&square)squareBlocked=true;
  if(square&&!squareBlocked){if(!wasSquare){heldSquare=0;squareLong=false;}heldSquare+=d;
   if(!squareLong&&heldSquare+1e-8>=SQUARE_HOLD){squareLong=true;edges.add('charge');}}
  else if(!square){if(wasSquare&&!squareLong&&!squareBlocked&&!menu)edges.add('melee');heldSquare=0;squareLong=false;squareBlocked=false;}
  if(actions.next){
   if(edges.has('crouch')||edges.has('interact')||edges.has('pause')){nextBlocked=true;edges.delete('next');}
   if(!previous.has('next'))repeatAt=TRIANGLE_REPEAT_DELAY;else if(!menu&&!nextBlocked){repeatAt-=d;if(repeatAt<=0){edges.add('next');repeatAt=TRIANGLE_REPEAT_INTERVAL;}}
   if(nextBlocked)edges.delete('next');
  }else{nextBlocked=false;repeatAt=0;}
  previous.clear();for(const a of Object.keys(actions))if(actions[a])previous.add(a);
  return {actions,edges};
 }
 return {read,reset,suppressSquare(){if(previous.has('melee'))squareBlocked=true;}};
}
// Canonical labels for HUD, help and options guide.
export const CONTROLLER_GUIDE=Object.freeze([
 ['left-stick','Stick gauche','Marcher / courir progressivement'],['right-stick','Stick droit','Orienter la caméra'],
 ['cross','✕ Croix','Saut / double saut selon tenue'],['circle','○ Rond','Menu : retour • jeu : accroupi / couvert • valider l’arme'],
 ['square','□ Carré','Appui court : poing/pied • appui long 0,45 s : charge'],
 ['triangle','△ Triangle','Arme suivante (maintenir pour défiler) • ○ valide'],
 ['l1','L1','Recharger'],['r1','R1','Interagir / ouvrir / fermer / valider'],
 ['l2','L2','Viser'],['r2','R2','Tirer'],['l3','L3','Sprint renforcé (optionnel)'],['dpad','Croix directionnelle','Menu : naviguer • jeu : ← Grenade • ↑ Arc • → Grappin • ↓ Bouclier selon tenue'],
 ['options','OPTIONS','Pause'],['share','SHARE / pavé tactile','Journal de mission']
]);
export function createControllerGuide(doc=globalThis.document){
 const guide=doc.createElement('details');guide.className='pw-controller-guide';guide.style.cssText='max-width:100%;margin:12px 0;color:inherit;text-align:left;';
 const title=doc.createElement('summary');title.textContent='MANETTE · Résumé des touches';title.style.cssText='cursor:pointer;font-weight:700;letter-spacing:.04em;font-size:13px;padding:8px 0;';
 const layout=doc.createElement('div');layout.style.cssText='display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start;max-width:100%;';
 const graphic=doc.createElement('div');graphic.style.cssText='flex:1 1 270px;min-width:0;max-width:340px;margin:auto;';
 graphic.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 254" role="img" aria-label="Schéma de la manette et emplacement des touches" style="width:100%;display:block;max-height:238px">
 <defs><linearGradient id="pwPadShell" x2="0" y2="1"><stop stop-color="#424958"/><stop offset="1" stop-color="#171c26"/></linearGradient></defs>
 <path d="M75 41h45v24H59zM240 41h45l16 24h-61z" fill="#19212d" stroke="#8c9aaa" stroke-width="2"/><g fill="#e1e9f4" font-family="system-ui" font-size="12" font-weight="700" text-anchor="middle"><text x="92" y="36">L2</text><text x="268" y="36">R2</text></g>
 <path d="M56 59Q96 44 131 68h98q39-24 75-9l41 115q13 32-6 55-17 16-37-4l-65-62H123l-65 62q-20 20-37 4-19-23-6-55z" fill="url(#pwPadShell)" stroke="#9eacbd" stroke-width="2"/>
 <g fill="#201f29" stroke="#8495aa" stroke-width="1.5"><rect x="58" y="57" width="57" height="19" rx="8"/><rect x="245" y="57" width="57" height="19" rx="8"/><rect x="139" y="77" width="82" height="48" rx="9"/><rect x="121" y="81" width="13" height="18" rx="5"/><rect x="226" y="81" width="13" height="18" rx="5"/></g>
 <g fill="#eaf1fa" font-family="system-ui" font-size="11" font-weight="600" text-anchor="middle"><text x="87" y="70">L1</text><text x="273" y="70">R1</text><text x="180" y="96">PAVÉ</text><text x="180" y="110">TACTILE</text><text x="127" y="77" font-size="8">SHARE</text><text x="232" y="77" font-size="8">OPTIONS</text></g>
 <path d="M78 83h18v18h18v18H96v18H78v-18H60v-18h18z" stroke="#c6d2e0" fill="#1d2330" stroke-width="1.5"/>
 <g fill="#d9e3ee" text-anchor="middle" font-family="system-ui" font-size="10"><text x="87" y="96">↑</text><text x="68" y="114">←</text><text x="105" y="114">→</text><text x="87" y="131">↓</text></g>
 <g stroke-width="1.7" fill="#191f29"><circle cx="273" cy="90" r="13" stroke="#76e7b6"/><circle cx="294" cy="111" r="13" stroke="#ff94b5"/><circle cx="273" cy="132" r="13" stroke="#9fcaff"/><circle cx="252" cy="111" r="13" stroke="#ff9bdd"/></g>
 <g text-anchor="middle" font-family="system-ui" font-size="17" font-weight="600"><text x="273" y="96" fill="#76e7b6">△</text><text x="294" y="117" fill="#ff94b5">○</text><text x="273" y="138" fill="#9fcaff">✕</text><text x="252" y="117" fill="#ff9bdd">□</text></g>
 <g stroke="#91a2ba" fill="#141922"><circle cx="133" cy="153" r="23"/><circle cx="227" cy="153" r="23"/><circle cx="133" cy="153" r="17" fill="#333d4d"/><circle cx="227" cy="153" r="17" fill="#333d4d"/></g>
 <g text-anchor="middle" fill="#e6edf7" font-family="system-ui" font-size="10"><text x="133" y="157">L3</text><text x="227" y="157">R3</text><text x="133" y="188">MOUVEMENT</text><text x="227" y="188">CAMÉRA</text></g>
 <circle cx="180" cy="148" r="9" stroke="#6b8199" fill="#202734"/>
 </svg>`;
 const legend=doc.createElement('div');legend.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,165px),1fr));gap:7px;flex:2 1 280px;min-width:0;';
 for(const [id,key,meaning] of CONTROLLER_GUIDE){const item=doc.createElement('div');item.dataset.binding=id;item.style.cssText='display:flex;align-items:flex-start;gap:7px;padding:6px 0;border-bottom:1px solid #8da6bf33;font-size:12px;line-height:1.35;overflow-wrap:anywhere;';const label=doc.createElement('strong');label.textContent=key;label.style.cssText='flex:0 0 auto;color:#a6d9fc;max-width:47%;';const text=doc.createElement('span');text.textContent=meaning;item.append(label,text);legend.append(item);}
 layout.append(graphic,legend);guide.append(title,layout);return guide;
}

export class DesktopGamepadInput {
  constructor() { this.ready = new Set(); this.activeKey = null; }
  reset() { this.ready.clear(); this.activeKey = null; }
  select(devices, { focused = true } = {}) {
    if (!focused) { this.reset(); return null; }
    const pads = Array.from(devices || []).map(normalizeDesktopGamepad).filter(Boolean);
    const connected = new Set(pads.map(identity));
    for (const key of this.ready) if (!connected.has(key)) this.ready.delete(key);
    for (const pad of pads) {
      // Connect/reconnect, blur and pause all require neutral controls before
      // arming. Crucially, this checks normalized sticks, never raw triggers.
      if (!active(pad)) this.ready.add(identity(pad));
    }
    const eligible = pads.filter(pad => this.ready.has(identity(pad)));
    const previous = eligible.find(pad => identity(pad) === this.activeKey);
    const selected = previous && active(previous) ? previous : eligible.find(active) || previous || eligible[0] || null;
    this.activeKey = selected ? identity(selected) : null;
    return selected;
  }
}

// The independent menu observer is shared even in pages with no running 3D loop.
if(typeof document!=='undefined')installMenuPadNavigation({pads:new DesktopGamepadInput(),readPads:readGamepadList});
