import {ECLIPSE_SLOT} from './eclipse-knife.js';
import {attachControllerJournal} from './controller-journal.js';
import {mountTouchSkills} from './combat-touch-skills.js?v=eclipse-tools-1';
import {hudSuitState,hudWeaponMode} from './combat-hud-loadout.js';
import {nanoRecipes,nanoSnapshot,nanoMagazineCapacity} from './nano-forge.js';
import {createNanoForgePanel} from './nano-forge-ui.js';
// Shared combat HUD for M01, M02, the Arena and the Range (book §11: health and ammunition always on screen,
// everything else contextual). One DOM, one stylesheet: each engine mounts it and feeds it its game state.
// The legacy readouts of each engine stay in the page, hidden by `body.pw-unified-hud`, so their logic is untouched.
import {hudIcon,restoreHudContrast,skinCombatControls} from './hud-appearance.js';
import {WEAPONS,weaponCycleOrder} from './game-logic.js';
import {paintCompanionPortrait} from './companion-portrait.js';
let activeCombatHud = null;
export const getActiveCombatHud = () => activeCombatHud;
const STYLESHEET = 'combat-hud.css?v=eclipse-tools-1';
const HEROES = Object.freeze({ ghju: 'GHJU', lylu: 'LYLU' });
export const HUD_SEGMENTS = 10;

// Side silhouettes of the arsenal (48 × 16), drawn in the weapon readout and the equipment list.
const GLYPHS=Object.freeze({
  pistol:'M14 4h21v4H25l-2 7h-6l1-7h-4z',
  dual:'M8 3h17v3h-8l-2 6h-5l1-6H8zM22 8h19v3h-9l-2 5h-5l1-5h-4z',
  rifle:'M1 7h7l2-2h15l1-2h5v2h12v3H30l-1 2h-4l-1 5h-4l1-5h-4l-3 4h-5l2-4H1z',
  sniper:'M1 7h6l2-2h13l1-1h4v1h20v2H27l-1 2h-3l-1 5h-3l1-5h-5l-3 3H8l1-3H1zM14 1h11v3H14z',
  shotgun:'M2 6h8l2-1h33v4H27l-2 2h-6l-4 4H9l3-4H2z',
  heavy:'M3 5h28l3-2h11v9H34l-3-2H22l-2 5h-5l1-5H3z',
  blade:'M2 9h9l2-2h3v5h-3l-2-2H2zM17 8l29-4-27 7z'});
const GLYPH_OF=Object.freeze({r9:'pistol',duor9:'dual',bloom:'rifle',vortex:'rifle',groza40:'rifle',lance:'sniper',m12:'shotgun',thorn:'heavy',nova:'heavy',aurora:'blade'});
export function weaponGlyph(index){
  const id=WEAPONS[index]?.id;return `<svg class="pw-hud-glyph" viewBox="0 0 48 16" aria-hidden="true"><path d="${GLYPHS[GLYPH_OF[id]]||GLYPHS.rifle}"/></svg>`;
}
const BULLET='<svg class="pw-hud-bullet" viewBox="0 0 8 20" aria-hidden="true"><path d="M2 7c0-4 2-6 2-6s2 2 2 6v10H2zM1.5 18h5v2h-5z"/></svg>';

export function combatEquipmentState(game,hero='ghju'){
 const owned=game?.ownedWeapons instanceof Set?game.ownedWeapons:new Set();
 const carried=game?.carriedWeapons||weaponCycleOrder(owned,game?.characterId||hero);
 const visible=game?.canEquipWeapon?.(ECLIPSE_SLOT)?[...new Set([...carried,ECLIPSE_SLOT])]:carried;
 return {hero:hero==='lylu'?'lylu':'ghju',weaponIndex:game?.weaponIndex??-1,charges:Math.max(0,Number(game?.charges)||0),
  weapons:visible.filter(index=>WEAPONS[index]&&(game?.canEquipWeapon?.(index)??(game?.isWeaponAvailable?.(index)!==false))).map(index=>({index,name:WEAPONS[index].name,
   ammo:game?.ammo?.[index]??0,capacity:game?.nanoWeapons?nanoMagazineCapacity(game,index):WEAPONS[index].capacity,melee:!!WEAPONS[index].melee}))};
}


// Pure reading of an ArenaGame-like state (the three engines share these fields).
export function combatHudState(game) {
  const player = game?.player || {}, weapon = game?.weapon || {};
  const hp = Math.max(0, Math.min(100, Number(player.hp) || 0));
  const capacity = weapon.melee ? 0 : Math.max(0, Number(weapon.capacity) || 0);
  const ammo = weapon.melee ? 0 : Math.max(0, Number(game?.ammo?.[game?.weaponIndex]) || 0);
  const reloadTime = Math.max(.001, Number(weapon.reload) || 1), reloading = (Number(game?.reloadRemaining) || 0) > 0;
  const mode=hudWeaponMode(game,weapon);
  return {
    mode, hp, critical: hp > 0 && hp < 30, regenerating: !!game?.regenerating && hp < 100,
    weapon: weapon.name || weapon.id || '', melee: !!weapon.melee, ammo, capacity,
    reloading, reloadProgress: reloading ? Math.max(0, Math.min(1, 1 - game.reloadRemaining / reloadTime)) : 0,
    empty: !weapon.melee && capacity > 0 && ammo === 0 && !reloading,
    // Armour layer (3.63): shield over health, impulse charges, and the direction of the last hit.
    shieldCapacity: Math.max(0, Number(game?.shieldCapacity) || 0), shield: Math.max(0, Number(player.shield) || 0),
    shieldCharging: !!game?.shieldCharging, charges: Math.max(0, Number(game?.charges) || 0),
    launcher40:mode.kind==='launcher',launcherRemaining:Math.ceil(mode.cooldown),
    hit: hitBearing(game)
  };
}

// Where the last hit came from, relative to where the player looks: 0 = ahead (top of the screen), PI/2 = right.
// Fades over HIT_MEMORY seconds of game time.
export const HIT_MEMORY = 1.1;
export function hitBearing(game) {
  const hit = game?.lastHit, p = game?.player;
  if (!hit || !p || !Number.isFinite(game.time) || game.time - hit.time > HIT_MEMORY) return null;
  const vx = hit.x - p.x, vz = hit.z - p.z, yaw = p.yaw || 0;
  if (Math.hypot(vx, vz) < .05) return null;
  const ahead = -Math.sin(yaw) * vx - Math.cos(yaw) * vz, right = Math.cos(yaw) * vx - Math.sin(yaw) * vz;
  return { angle: Math.atan2(right, ahead), strength: 1 - (game.time - hit.time) / HIT_MEMORY };
}

function ensureStylesheet(doc) {
  if (doc.querySelector('link[data-pw-hud]')) return;
  const link = doc.createElement('link'); link.rel = 'stylesheet'; link.href = new URL(STYLESHEET, import.meta.url).href; link.dataset.pwHud = '';
  doc.head.append(link);
  const glass=doc.createElement('link');glass.rel='stylesheet';glass.href=new URL('./combat-liquid-glass.css?v=verre-clair-1',import.meta.url).href;glass.dataset.pwHudGlass='';
  doc.head.append(glass);
}

export function mountCombatHud({ characterId = 'ghju', parent = null, lobbyPage = false, onAction = null, onWeaponChange = null } = {}) {
  const doc=document;ensureStylesheet(doc);restoreHudContrast(doc);skinCombatControls(doc);
  const root=doc.createElement('section');root.className='pw-hud';root.dataset.layout='immersion';root.setAttribute('aria-label','État de combat');
  root.innerHTML=`<button type="button" class="pw-hud-mission pw-glass" aria-expanded="false" aria-label="Afficher l’objectif">${hudIcon('objective')}<span></span></button>
    <section class="pw-hud-guide pw-glass" hidden aria-label="Guidage de mission"><div class="pw-guide-heading"><small></small><span class="pw-guide-route"><i aria-hidden="true">↑</i><b></b></span></div><p class="pw-guide-title"></p><p class="pw-guide-instruction"></p><progress max="1" hidden aria-label="Avancement de la manœuvre"></progress></section><section class="pw-hud-objective pw-glass" hidden aria-label="Objectif actuel"><small></small><p></p></section>
    <div class="pw-hud-vitals pw-glass" role="status" aria-label="Santé et bouclier"><span class="pw-hud-tag" hidden></span><button type="button" class="pw-hud-suit pw-glass" hidden aria-label="Voir la tenue"></button><div class="pw-hud-numbers"><span class="pw-shield-number">${hudIcon('shield')}<b class="pw-hud-shield-value">60</b></span><span>${hudIcon('health')}<b class="pw-hud-value">100</b></span></div><div class="pw-hud-shield" hidden><i></i></div><div class="pw-hud-bar"><i></i></div><span class="pw-hud-note"></span></div>
    <div class="pw-hud-arms pw-glass"><button type="button" class="pw-hud-reload" data-hud-action="reload" aria-label="Recharger l’arme"><span class="pw-hud-weapon-glyph"></span><span class="pw-hud-weapon"></span><span class="pw-hud-ammo-row"><b class="pw-hud-ammo">0</b><small class="pw-hud-capacity"></small>${BULLET}</span><span class="pw-hud-weapon-mode"></span><span class="pw-hud-reload-track"><i></i></span></button><button type="button" class="pw-hud-swap" data-hud-action="next" aria-label="Arme suivante">${hudIcon('swap')}</button><span class="pw-hud-note" role="status"></span></div>
    <button type="button" class="pw-hud-companion pw-glass" aria-label="Équipement GAB-1" aria-expanded="false" aria-controls="pw-tactical-gear"><canvas width="128" height="128" aria-hidden="true"></canvas><span class="pw-hud-companion-name">GAB-1</span><span class="pw-hud-companion-chevron">›</span></button>
    <section class="pw-hud-gear pw-glass" id="pw-tactical-gear" role="dialog" aria-label="Équipement tactique" hidden><header><strong>ÉQUIPEMENT</strong><button type="button" class="pw-hud-gear-close" aria-label="Fermer l'équipement">×</button></header><nav class="pw-hud-gear-tabs" role="tablist" aria-label="Catégories"><button type="button" role="tab" data-gear-tab="armes" aria-selected="true">Armes</button><button type="button" role="tab" data-gear-tab="tenue" aria-selected="false">Tenue</button><button type="button" role="tab" data-gear-tab="grenades" aria-selected="false">Grenades</button><button type="button" role="tab" data-gear-tab="nano" aria-selected="false">Atelier nano</button><button type="button" role="tab" data-gear-tab="options" aria-selected="false">Options</button></nav><div class="pw-hud-gear-pane" data-gear-pane="armes"><small class="pw-hud-gear-hint">Sélectionner une arme débloquée</small><div class="pw-hud-weapon-list" role="group" aria-label="Armes disponibles"></div></div><div class="pw-hud-gear-pane pw-hud-suit-pane" data-gear-pane="tenue" hidden><strong></strong><p></p><ul></ul><small></small><button type="button" class="pw-hud-suit-shield" hidden></button></div><div class="pw-hud-gear-pane" data-gear-pane="grenades" hidden><button type="button" class="pw-hud-gear-grenade">${hudIcon('grenade')}<span><strong></strong><small>Lancer · touche B</small></span><b class="pw-hud-gear-charges">0</b></button></div><div class="pw-hud-gear-pane" data-gear-pane="nano" hidden></div><div class="pw-hud-gear-pane" data-gear-pane="options" hidden><button type="button" class="pw-hud-gear-skills" hidden>COMPÉTENCES DU COMPAGNON</button><small class="pw-hud-gear-locked">Compétences avancées du compagnon : mission 7.</small></div></section>
    <div class="pw-hud-hit" aria-hidden="true"><i></i></div>
    <div class="pw-hud-touch"><button type="button" class="pw-hud-more" aria-label="Actions secondaires" aria-expanded="false">${hudIcon('more')}</button><div class="pw-hud-palette pw-glass" hidden role="group" aria-label="Actions secondaires"><button type="button" data-armor="charge" aria-label="Lancer une charge à impulsion">${hudIcon('charge')}<span>Charge <b class="pw-hud-charges">2</b></span></button><button type="button" data-hud-action="crouch" aria-pressed="false">${hudIcon('down-double')}<span>Accroupi</span></button><button type="button" data-hud-action="sprint" aria-pressed="false">${hudIcon('sprint')}<span>Course</span></button></div></div>
    <button type="button" class="pw-hud-context pw-glass" data-hud-action="interact" hidden>${hudIcon('interact')}<span></span><kbd>F</kbd></button>`;
  (parent||doc.body).append(root);doc.body.classList.add('pw-unified-hud','pw-immersion-hud');if(lobbyPage)doc.body.classList.add('pw-hud-lobby-page');
  const $=s=>root.querySelector(s),vitals=$('.pw-hud-vitals'),arms=$('.pw-hud-arms'),palette=$('.pw-hud-palette'),more=$('.pw-hud-more'),mission=$('.pw-hud-mission'),objective=$('.pw-hud-objective'),context=$('.pw-hud-context');
  const guide=$('.pw-hud-guide');let guideSignature='';
  // The guide is only a small arrow and a distance. The wording of the objective stays in the aria-label.
  function setGuidance(info){
    const shown=!!info&&!!info.route;root.classList.toggle('pw-guided',!!info);guide.hidden=!shown;if(!shown)return;
    info={...info,bearing:Math.round((info.bearing||0)/2)*2};
    const signature=JSON.stringify([info.route,info.bearing,info.title]);if(signature===guideSignature)return;guideSignature=signature;
    const distance=/(\d+\s*m)\s*$/.exec(info.route);
    guide.querySelector('.pw-guide-route b').textContent=distance?distance[1].replace(/\s+/,' '):'';
    const arrow=guide.querySelector('.pw-guide-route i');arrow.hidden=false;arrow.style.transform='rotate('+(info.bearing||0)+'deg)';
    guide.setAttribute('aria-label','Objectif : '+(info.title||info.label||'')+(distance?' · '+distance[1]:'')+' · flèche à '+Math.round(info.bearing||0)+' degrés');
  }
  const nodes={tag:$('.pw-hud-tag'),hp:$('.pw-hud-value'),shield:$('.pw-hud-shield-value'),vitalNote:$('.pw-hud-vitals .pw-hud-note'),weapon:$('.pw-hud-weapon'),ammo:$('.pw-hud-ammo'),capacity:$('.pw-hud-capacity'),armsNote:$('.pw-hud-arms .pw-hud-note'),charges:$('.pw-hud-charges')};
  const shieldBar=$('.pw-hud-shield'),shieldNumber=$('.pw-shield-number'),hitRing=$('.pw-hud-hit'),chargeButton=$('[data-armor=charge]'),crouchButton=$('[data-hud-action=crouch]'),sprintButton=$('[data-hud-action=sprint]');
  // The right-side charge is the single direct action above fire.
  const touchActionLayer=$('.pw-hud-touch');
  // Grenade uses the actual impulse-charge stock. No duplicate game inventory.
  const grenadeButton=doc.createElement('button');grenadeButton.type='button';
  grenadeButton.className='pw-hud-grenade-direct pw-glass';
  grenadeButton.dataset.hudAction='grenade';
  grenadeButton.setAttribute('aria-label','Lancer une grenade à impulsion');
  grenadeButton.innerHTML=hudIcon('grenade')+'<span class="pw-hud-grenade-count" aria-hidden="true">0</span>';
  const eclipseButton=doc.createElement('button');eclipseButton.type='button';
  eclipseButton.className='pw-hud-eclipse-direct pw-glass';eclipseButton.hidden=true;
  eclipseButton.setAttribute('aria-label','Équiper ÉCLIPSE-01');eclipseButton.title='ÉCLIPSE-01';
  eclipseButton.innerHTML=weaponGlyph(ECLIPSE_SLOT);
  let eclipsePressAt=-1e4;
  const equipEclipse=()=>active&&!root.hidden&&!gearOpen&&!journal.open&&!doc.querySelector('dialog[open]')&&chooseWeapon(ECLIPSE_SLOT);
  eclipseButton.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.pointerType==='touch'&&!eclipseButton.disabled){e.preventDefault();eclipsePressAt=performance.now();equipEclipse();}});
  eclipseButton.onclick=e=>{e.preventDefault();e.stopPropagation();if(e.detail===0||performance.now()-eclipsePressAt>700)equipEclipse();};
  touchActionLayer.append(crouchButton,grenadeButton,chargeButton,eclipseButton);
  const touchSkills=mountTouchSkills(doc,root,{grenade:grenadeButton,charge:chargeButton,eclipse:{icon:weaponGlyph(ECLIPSE_SLOT),equip:equipEclipse}});
  crouchButton.classList.add('pw-hud-crouch-direct');
  sprintButton.remove();more.hidden=true;palette.hidden=true;
  const gear=$('.pw-hud-gear'),portrait=$('.pw-hud-companion'),gearList=$('.pw-hud-weapon-list'),gearGrenade=$('.pw-hud-gear-grenade'),gearSkills=$('.pw-hud-gear-skills');
  // Preserve the engine button and original pointerdown / pointerup fire events.
  // Relocating outside transformed legacy touch wrappers fixes iPhone positioning.
  let engineFire=null,engineFireHome=null,engineFireNext=null;
  function dockEngineFire(){
    const button=engineFire||doc.querySelector('#fire-button,#btnFireMobile,[data-m02="fire"]');
    if(!button||(button===engineFire&&root.contains(button)))return;
    if(!engineFire){engineFire=button;engineFireHome=button.parentNode;engineFireNext=button.nextSibling;}
    skinCombatControls(doc); // M01 injects its engine-owned fire button after mount.
    button.classList.add('pw-hud-engine-fire');
    root.append(button);
  }
  dockEngineFire();
  let gearOpen=false,currentGame=null,gearSignature='',portraitHero=null;
  const nanoPanel=createNanoForgePanel({parent:root.querySelector('[data-gear-pane=nano]'),getGame:()=>currentGame,onRefresh:()=>{gearSignature='';refreshEquipment();}});
  function equipmentState(){return combatEquipmentState(currentGame,root.dataset.hero);}
  function setGearOpen(value){
    gearOpen=!!value&&!root.hidden&&active;
    if(gearOpen){setOpen(false);touchSkills.setOpen(false);}
    gear.hidden=!gearOpen;portrait.setAttribute('aria-expanded',String(gearOpen));root.classList.toggle('pw-gear-open',gearOpen);
    if(gearOpen){objective.hidden=true;mission.setAttribute('aria-expanded','false');doc.exitPointerLock?.();refreshEquipment();gear.querySelector('.pw-hud-gear-close').focus({preventScroll:true});}
    else if(!root.hidden&&doc.activeElement?.closest?.('.pw-hud-gear'))portrait.focus({preventScroll:true});
  }
  function chooseWeapon(index){
    const game=currentGame;if(!game||game.state!=='playing')return false;
    if(index===game.weaponIndex){setGearOpen(false);return true;}
    if(!game.selectWeapon(index))return false;
    onWeaponChange?.(index,game);setGearOpen(false);refreshEquipment();return true;
  }
  let companionAvailable=true;
  const suitButton=$('.pw-hud-suit'),suitPane=$('.pw-hud-suit-pane'),shieldCommand=$('.pw-hud-suit-shield');
  let suitSignature='',suitNow=null,actionCombat=true;
  function paintSuit(s){
    const signature=JSON.stringify([s.level,s.name,s.cap,s.duration,s.resistance,s.fabrication,s.progression,s.shieldOn,s.shieldReady]);
    suitPane.dataset.level=String(s.level);
    if(signature===suitSignature)return;
    suitSignature=signature;suitButton.hidden=!s.level;
    suitButton.textContent=s.level?'TENUE '+s.level:'';
    suitButton.title=s.name;
    suitButton.setAttribute('aria-label','Voir la tenue équipée : '+s.name);
    suitPane.querySelector('strong').textContent=s.level?'TENUE '+s.level+' / 6 · '+s.name:s.name.toUpperCase();
    suitPane.querySelector('p').textContent=s.resistance?'Dégâts à la santé réduits de '+s.resistance+' %.':'Protection de base.';
    const labels=[s.cap.doubleJump?'Double saut':'Saut simple',
      ...(s.cap.jetpack?['NPS-03 · '+s.duration+' s']:[]),...(s.cap.shield?['Bouclier projetable']:[]),
      ...(s.cap.grapple?['Grappin']:[]),...(s.cap.arc?['Canon à énergie']:[]),...(s.cap.lock?['Verrouillage en visant']:[])];
    suitPane.querySelector('ul').replaceChildren(...labels.map(label=>{const el=doc.createElement('li');el.textContent=label;return el;}));
    const progress=suitPane.querySelector('small');
    progress.textContent=(s.fabrication>s.level&&s.level?'Tenue '+s.fabrication+' fabriquée mais non équipée. ':'')+s.progression;
    progress.hidden=!progress.textContent;
    shieldCommand.hidden=!s.cap.shield;shieldCommand.disabled=!s.shieldReady;
    shieldCommand.textContent=s.shieldOn?'Ranger le bouclier':'Déployer le bouclier';
  }
  shieldCommand.onclick=()=>{if(active&&suitNow?.shieldReady&&currentGame?.toggleProjectedShield?.()){suitSignature='';setGearOpen(false);}};
  suitButton.onclick=e=>{e.stopPropagation();setGearOpen(true);showGearTab('tenue');};

  const canLaunch=()=>{
    const g=currentGame;if(!actionCombat||g?.state!=='playing')return false;
    const time=Number(g.time)||0;
    if(g.weapon?.id==='groza40')return g.isWeaponAvailable?.(g.weaponIndex)!==false&&time>=(Number(g.grenade40ReadyAt)||0);
    return (Number(g.charges)||0)>0&&time>=(Number(g.chargeReadyAt)||0);
  };
  function refreshEquipment(){
    if(!gearOpen)return;
    nanoPanel.refresh();
    const s=equipmentState(),game=currentGame,unlocked=companionAvailable&&doc.querySelector('.pw-companion')?.dataset.unlocked==='true';
    const signature=JSON.stringify([s.hero,s.weaponIndex,s.charges,game?.weapon?.id==='groza40'?Math.max(0,Math.ceil((game.grenade40ReadyAt||0)-(game.time||0))):null,s.weapons.map(w=>[w.index,w.ammo,w.capacity]),unlocked,canLaunch()]);
    if(signature===gearSignature)return;gearSignature=signature;
    gearList.replaceChildren();
    for(const w of s.weapons){
      const b=doc.createElement('button');b.type='button';b.className='pw-hud-gear-weapon';b.dataset.weaponIndex=String(w.index);
      b.setAttribute('aria-pressed',String(w.index===s.weaponIndex));
      const name=doc.createElement('strong'),amount=doc.createElement('span');
      name.textContent=w.name;amount.textContent=w.melee?'LAME':w.ammo+' / '+w.capacity;
      const glyph=doc.createElement('i');glyph.className='pw-hud-gear-glyph';glyph.innerHTML=weaponGlyph(w.index);
      const check=doc.createElement('b');check.className='pw-hud-gear-check';check.setAttribute('aria-hidden','true');check.textContent=w.index===s.weaponIndex?'✓':'';
      b.append(glyph,name,amount,check);b.onclick=()=>chooseWeapon(w.index);gearList.append(b);
    }
    $('.pw-hud-gear-charges').textContent=game?.weapon?.id==='groza40'?Math.max(0,Math.ceil((game.grenade40ReadyAt||0)-(game.time||0)))+' S':String(s.charges);gearGrenade.disabled=!canLaunch()||game?.state!=='playing';
    gearGrenade.querySelector('strong').textContent=game?.weapon?.id==='groza40'?'Lance-grenades 40 mm':'Grenade à impulsion';
    gearSkills.hidden=!unlocked;$('.pw-hud-gear-locked').hidden=unlocked||!companionAvailable;
  }
  const gearTabs=[...root.querySelectorAll('[data-gear-tab]')];
  function showGearTab(name){root.classList.toggle('pw-nano-open',name==='nano');for(const t of gearTabs)t.setAttribute('aria-selected',String(t.dataset.gearTab===name));for(const pane of root.querySelectorAll('[data-gear-pane]'))pane.hidden=pane.dataset.gearPane!==name;}
  const openNano=()=>{if(currentGame?.state==='playing'&&active&&!root.hidden){setGearOpen(true);showGearTab('nano');nanoPanel.refresh();}};doc.addEventListener('pw-open-nanoforge',openNano);
  for(const t of gearTabs)t.onclick=e=>{e.stopPropagation();showGearTab(t.dataset.gearTab);};
  portrait.addEventListener('pointerdown',e=>e.stopPropagation());
  portrait.onclick=e=>{e.preventDefault();e.stopPropagation();setGearOpen(!gearOpen);};
  gear.addEventListener('pointerdown',e=>e.stopPropagation());
  $('.pw-hud-gear-close').onclick=()=>setGearOpen(false);
  gearGrenade.onclick=()=>{if(canLaunch()){setGearOpen(false);command('charge');}};
  gearSkills.onclick=()=>{setGearOpen(false);doc.dispatchEvent(new CustomEvent('pw-hud-open-skills'));};
  let open=false,sprinting=false,disposed=false,active=true,objectiveKey='',contextLabel='';
  const last=new Map();
  const text=(k,v)=>{if(last.get(k)!==v){last.set(k,v);nodes[k].textContent=v;}};
  const prop=(element,k,v)=>{if(element.style.getPropertyValue(k)!==v)element.style.setProperty(k,v);};
  const flag=(element,name,on)=>{if(element.classList.contains(name)!==on)element.classList.toggle(name,on);};
  function setOpen(value){open=!!value&&!root.hidden&&active;palette.hidden=!open;more.setAttribute('aria-expanded',String(open));root.classList.toggle('pw-actions-open',open);if(open){objective.hidden=true;mission.setAttribute('aria-expanded','false');}}
  const journal=attachControllerJournal(root,()=>({active:active&&!root.hidden&&!gearOpen&&currentGame?.state==='playing'&&!doc.querySelector('dialog[open]'),combat:actionCombat,game:currentGame,equipment:equipmentState(),objective:[objective.querySelector('small').textContent,objective.querySelector('p').textContent]}),kind=>command(kind));
  function reset(){journal.close();touchSkills.setOpen(false);setGearOpen(false);setOpen(false);objective.hidden=true;mission.setAttribute('aria-expanded','false');if(sprinting){sprinting=false;onAction?.('sprint',false);}sprintButton.setAttribute('aria-pressed','false');root.classList.remove('pw-sprinting');}
  function command(kind){if(!active||root.hidden||disposed)return;setOpen(false);if(kind==='sprint'){sprinting=!sprinting;sprintButton.setAttribute('aria-pressed',String(sprinting));root.classList.toggle('pw-sprinting',sprinting);onAction?.(kind,sprinting);}else if(kind==='grenade'){if(canLaunch())onAction?.('charge');}else onAction?.(kind);}
  // Native click provides one command per tap and keyboard/screen-reader activation.
  // Held fire/aim keep their original captured pointer handlers in each engine.
  for(const button of root.querySelectorAll('[data-armor],[data-hud-action]')){
    // Crouch (and so the slide) acts on the press itself: with a thumb already on the joystick, iOS does not reliably deliver
    // the click of a second finger, so the button looked dead exactly when running. The click that may follow is ignored.
    const pressNow=button.dataset.hudAction==='crouch';
    const immediate=button===grenadeButton||button===chargeButton;let pressedAt=-1e4;
    button.addEventListener('pointerdown',e=>{e.stopPropagation();if(pressNow){window.__pwCrouchPressAt=performance.now();command('crouch');}else if(immediate&&e.pointerType==='touch'&&!button.disabled){pressedAt=performance.now();e.preventDefault();command(button.dataset.armor||button.dataset.hudAction);}});
    button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(immediate&&e.detail!==0&&performance.now()-pressedAt<700)return;if(pressNow&&performance.now()-(window.__pwCrouchPressAt||-1e4)<900)return;command(button.dataset.armor||button.dataset.hudAction);if(e.detail>0)button.blur();});
  }
  root.addEventListener('keydown',e=>{if(['Space','Enter'].includes(e.code))e.stopPropagation();});
  more.onclick=e=>{e.stopPropagation();setOpen(!open);};
  mission.onclick=e=>{e.stopPropagation();setOpen(false);objective.hidden=!objective.hidden;mission.setAttribute('aria-expanded',String(!objective.hidden));};
  const outside=e=>{if(root.contains(e.target))return;const wasOpen=open||gearOpen;setGearOpen(false);setOpen(false);objective.hidden=true;mission.setAttribute('aria-expanded','false');if(wasOpen&&e.target.tagName==='CANVAS'){e.preventDefault();e.stopImmediatePropagation();}};
  // Shared input feedback: one delegated listener covers every combat mode, including
  // engine-owned buttons added after HUD initialization. Does not synthesize game input.
  const feedbackSelector='[data-pw-immersion],.pw-hud-companion,.pw-hud-gear button,.pw-hud-reload,.pw-hud-crouch-direct,.pw-hud-grenade-direct,.pw-hud-eclipse-direct,.pw-mobile-combat button,.pw-mobile-charge,.pw-hud-context,.pw-hud-mission';
  const pressedPointers=new Map();
  const pressStart=e=>{
    if(!active||disposed)return;
    const button=e.target?.closest?.(feedbackSelector);
    if(!button||button.disabled)return;
    pressedPointers.set(e.pointerId,button);
    button.dataset.pwPressed='true';
  };
  const pressEnd=e=>{
    const button=pressedPointers.get(e.pointerId);
    if(!button)return;
    pressedPointers.delete(e.pointerId);
    if(![...pressedPointers.values()].includes(button))delete button.dataset.pwPressed;
  };
  const clearPresses=()=>{
    for(const button of pressedPointers.values())delete button.dataset.pwPressed;
    pressedPointers.clear();
  };
  doc.addEventListener('pointerdown',pressStart,true);
  for(const event of ['pointerup','pointercancel','lostpointercapture'])doc.addEventListener(event,pressEnd,true);
  doc.defaultView.addEventListener('blur',clearPresses);
  doc.addEventListener('visibilitychange',clearPresses);
  const key=e=>{if(e.code==='Escape'&&journal.open){e.preventDefault();e.stopImmediatePropagation();journal.close();return;}if(e.code==='Escape'&&touchSkills.open){e.preventDefault();e.stopImmediatePropagation();touchSkills.setOpen(false,{focus:true});return;}if(e.code==='Escape'&&(open||gearOpen||!objective.hidden)){e.preventDefault();e.stopImmediatePropagation();setGearOpen(false);setOpen(false);objective.hidden=true;mission.setAttribute('aria-expanded','false');portrait.focus({preventScroll:true});}};
  const blur=()=>reset(),visibility=()=>{if(doc.hidden)reset();};
  doc.addEventListener('pointerdown',outside,true);doc.addEventListener('keydown',key,true);doc.addEventListener('pw-hud-overlay',blur);doc.defaultView.addEventListener('blur',blur);doc.addEventListener('visibilitychange',visibility);
  const api={root,setOpen,setGearOpen,reset,equipmentState,chooseWeapon,hasNanoForge(){return !!currentGame?.nano;},nanoState(){return currentGame?.nano?{...nanoSnapshot(currentGame),weapon:currentGame.weapon.name,weaponIndex:currentGame.weaponIndex,recipes:nanoRecipes(currentGame)}:null;},fabricateNano(id){return currentGame?.fabricateNano(id)||false;},setNanoConfiguration(mode){return currentGame?.setNanoConfiguration(mode)||false;},throwGrenade(){if(canLaunch()&&active){command('charge');return true;}return false;},get isOpen(){return open||gearOpen||journal.open;},
    setCharacter(id){const hero=id==='lylu'?'lylu':'ghju';root.dataset.hero=hero;doc.body.dataset.pwHero=hero;text('tag',HEROES[hero]);
      if(portraitHero!==hero){portraitHero=hero;paintCompanionPortrait(portrait.querySelector('canvas').getContext('2d'),hero,128);
        const label=hero==='lylu'?'CAR-14':'GAB-1';$('.pw-hud-companion-name').textContent=label;portrait.setAttribute('aria-label','Ouvrir les armes et grenades de '+label);gearSignature='';}
    },
    setCompanionAvailable(available){
      available=!!available;if(available===companionAvailable)return;
      companionAvailable=available;gearSignature='';
      const canvas=portrait.querySelector('canvas'),name=$('.pw-hud-companion-name');
      canvas.style.display=available?'':'none';
      name.textContent=available?(portraitHero==='lylu'?'CAR-14':'GAB-1'):'SAC';
      portrait.setAttribute('aria-label',available?'Ouvrir les armes et grenades de '+name.textContent:'Ouvrir l’équipement');
      portrait.dataset.companionAbsent=String(!available);
      refreshEquipment();
    },
    setObjective({label='',detail='',guided=false,guidance=null}={}){setGuidance(guided?{label,title:detail,instruction:'',...guidance}:null);const signature=label+'|'+detail;mission.hidden=!label;if(signature===objectiveKey)return;objectiveKey=signature;mission.querySelector('span').textContent=label;objective.querySelector('small').textContent=label;objective.querySelector('p').textContent=detail;mission.setAttribute('aria-label',label+' : afficher l’objectif');objective.hidden=true;mission.setAttribute('aria-expanded','false');},
    setContext(label){label=label||'';if(contextLabel===label)return;contextLabel=label;context.hidden=!label;context.querySelector('span').textContent=label;context.setAttribute('aria-label',label||'Interagir');},
    update(game,{capabilities={},combatActions=true,journalPosition=null}={}){
      actionCombat=combatActions;currentGame=game;journal.update(game,journalPosition);
      eclipseButton.hidden=typeof game?.selectWeapon!=='function'||game?.canEquipWeapon?.(ECLIPSE_SLOT)!==true;
      eclipseButton.disabled=!active||game?.state!=='playing';
      eclipseButton.setAttribute('aria-pressed',String(game?.weaponIndex===ECLIPSE_SLOT));
      const suit=hudSuitState(game,capabilities);suitNow=suit;paintSuit(suit);
      if(last.get('fuel')!==suit.fuel){last.set('fuel',suit.fuel);suitButton.dataset.fuel=suit.fuel===null?'':String(Math.ceil(suit.fuel*100));
        prop(suitButton,'--pw-fuel',suit.fuel===null?'100%':Math.ceil(suit.fuel*100)+'%');}
      const jumpButton=doc.querySelector('#m02-touch-controls [data-m02=jump],#jump-button,#btnJump');
      const jumpMode=suit.cap.jetpack?'jetpack':suit.cap.doubleJump?'double':'simple';
      const jumpKey=jumpMode+'|'+suit.duration;
      if(jumpButton&&jumpButton.dataset.jumpKey!==jumpKey){
        const label=jumpMode==='jetpack'?'NPS-03 : maintenir le deuxième appui pour voler jusqu’à '+suit.duration+' secondes':jumpMode==='double'?'Deux appuis pour le double saut':'Saut simple · le double saut nécessite la tenue Céramique';
        jumpButton.dataset.jumpMode=jumpMode;jumpButton.dataset.jumpKey=jumpKey;
        const jumpText=jumpMode==='simple'?'SAUT':jumpMode==='double'?'SAUT ×2':'NPS-03';
        if(jumpButton.matches('[data-m02=jump]')&&!jumpButton.querySelector('svg'))jumpButton.textContent=jumpText;
        else jumpButton.dataset.jumpLabel=jumpText;
        jumpButton.setAttribute('aria-label',label);jumpButton.title=label;
      }

      dockEngineFire();const s=combatHudState(game);active=game.state!=='paused'&&game.state!=='lost'&&game.state!=='won'&&s.hp>0;if(!active)reset();
      const hpLabel=String(Math.ceil(s.hp)),shieldLabel=String(Math.ceil(s.shield));
      text('hp',hpLabel);text('shield',shieldLabel);
      const digitFit=hpLabel.length+(s.shieldCapacity>0?shieldLabel.length:0)>6?'wide':'normal';
      if(last.get('digits')!==digitFit){last.set('digits',digitFit);$('.pw-hud-numbers').dataset.digits=digitFit;}
      prop(vitals,'--fill',(s.hp/100).toFixed(3));
      flag(vitals,'critical',s.critical);flag(vitals,'regenerating',s.regenerating);
      const shielded=s.shieldCapacity>0,broken=shielded&&s.shield<=0;shieldBar.hidden=shieldNumber.hidden=!shielded;
      if(shielded)prop(shieldBar,'--fill',(s.shield/s.shieldCapacity).toFixed(3));
      flag(vitals,'shield-broken',broken);flag(vitals,'shield-charging',s.shieldCharging);
      text('vitalNote',s.critical?'CRITIQUE':broken?'BOUCLIER ROMPU':'');text('charges',String(s.charges));
      const ready=!s.launcher40||s.launcherRemaining===0,can=canLaunch();
      touchSkills.update(active&&combatActions,{eclipseAvailable:!eclipseButton.hidden,eclipseEquipped:game.weaponIndex===ECLIPSE_SLOT});chargeButton.hidden=!active||!combatActions;grenadeButton.hidden=!combatActions;
      chargeButton.disabled=!active||!can;chargeButton.setAttribute('aria-label',s.launcher40?'Tirer une grenade 40 mm · '+(ready?'prête':'rechargement '+s.launcherRemaining+' secondes'):'Lancer une charge à impulsion · '+s.charges+' disponibles');
      grenadeButton.disabled=!active||!can;
      grenadeButton.querySelector('.pw-hud-grenade-count').textContent=s.launcher40?(ready?'40':String(s.launcherRemaining)):String(s.charges);
      grenadeButton.setAttribute('aria-label',s.launcher40?'Lance-grenades 40 mm · '+(ready?'PRÊT':'Recharge dans '+s.launcherRemaining+' secondes'):'Lancer une grenade à impulsion · '+s.charges+' disponibles');
      crouchButton.setAttribute('aria-pressed',String(!!game.player?.crouched));
      const arc=s.hit?(s.hit.angle*180/Math.PI).toFixed(0)+'|'+s.hit.strength.toFixed(2):'';
      if(last.get('arc')!==arc){last.set('arc',arc);hitRing.style.opacity=s.hit?s.hit.strength.toFixed(2):'0';if(s.hit)hitRing.style.setProperty('--angle',(s.hit.angle*180/Math.PI).toFixed(1)+'deg');}
      if(last.get('glyph')!==game.weaponIndex){last.set('glyph',game.weaponIndex);$('.pw-hud-weapon-glyph').innerHTML=s.melee&&!WEAPONS[game.weaponIndex]?'':weaponGlyph(game.weaponIndex);}text('weapon',s.weapon.toUpperCase());text('ammo',s.melee?(game.hasEclipseCore?.()===false?(game.eclipseDrop?'AU SOL':game.bullets?.some(b=>b.phaseKnife)?'EN VOL':'À RECRÉER'):'LAME'):String(s.ammo));text('capacity',s.melee?'':'/ '+s.capacity);
      const modeLabel=s.mode.label;if(last.get('mode')!==modeLabel){last.set('mode',modeLabel);$('.pw-hud-weapon-mode').textContent=modeLabel;arms.title=modeLabel;}
      arms.dataset.weaponMode=s.mode.kind;
      prop(arms,'--fill',(s.reloading?s.reloadProgress:s.mode.chargeRatio>0?s.mode.chargeRatio:s.melee?1:s.capacity?s.ammo/s.capacity:0).toFixed(3));
      flag(arms,'reloading',s.reloading);flag(arms,'empty',s.empty);flag(arms,'low',!s.melee&&!s.reloading&&s.capacity>0&&s.ammo>0&&s.ammo<=s.capacity*.25);
      text('armsNote',s.reloading?'RECHARGE':s.empty?'VIDE':'');$('.pw-hud-reload').disabled=s.melee||s.reloading;refreshEquipment();
      return s;
    },
    setVisible(visible){if(!visible)reset();root.hidden=!visible;},
    dispose(){if(disposed)return;reset();disposed=true;clearPresses();doc.removeEventListener('pointerdown',pressStart,true);for(const event of ['pointerup','pointercancel','lostpointercapture'])doc.removeEventListener(event,pressEnd,true);doc.defaultView.removeEventListener('blur',clearPresses);doc.removeEventListener('visibilitychange',clearPresses);doc.removeEventListener('pointerdown',outside,true);doc.removeEventListener('keydown',key,true);doc.removeEventListener('pw-hud-overlay',blur);doc.defaultView.removeEventListener('blur',blur);doc.removeEventListener('visibilitychange',visibility);if(engineFire&&engineFireHome?.isConnected){engineFire.classList.remove('pw-hud-engine-fire');engineFireHome.insertBefore(engineFire,engineFireNext?.parentNode===engineFireHome?engineFireNext:null);}doc.removeEventListener('pw-open-nanoforge',openNano);nanoPanel.dispose();touchSkills.dispose();journal.dispose();root.remove();if(activeCombatHud===api)activeCombatHud=null;doc.body.classList.remove('pw-unified-hud','pw-immersion-hud','pw-hud-lobby-page');}
  };api.setCharacter(characterId);activeCombatHud=api;return api;
}
