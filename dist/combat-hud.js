import {buzz} from './haptics.js';
import {publishGuide} from './guide-point.js';
import {mountEnemyAlerts} from './enemy-alerts-hud.js';
import {mountPinkWarsIdentification} from './target-identification-v214.js?v=214-ot01';
import {ECLIPSE_SLOT} from './eclipse-knife.js';
import {attachControllerJournal,setWeaponMenuRoute} from './controller-journal.js';
import {mountHudHelmet} from './helmet-hud.js?v=casque-dock-5';
import {createWeaponCarousel} from './weapon-carousel.js?v=carrousel-1';
import {mountTouchSkills} from './combat-touch-skills.js?v=eclipse-tools-1';
import {hudSuitState,hudWeaponMode} from './combat-hud-loadout.js';
import {nanoRecipes,nanoSnapshot,nanoMagazineCapacity} from './nano-forge.js';
// Shared combat HUD for M01, M02, the Arena and the Range (book §11: health and ammunition always on screen,
// everything else contextual). One DOM, one stylesheet: each engine mounts it and feeds it its game state.
// The legacy readouts of each engine stay in the page, hidden by `body.pw-unified-hud`, so their logic is untouched.
import {installHudInputMode} from './hud-input-mode.js?v=pad-1';
import {hudIcon,restoreHudContrast,skinCombatControls} from './hud-appearance.js';
import {WEAPONS,weaponCycleOrder} from './game-logic.js';
import {paintCompanionPortrait} from './companion-portrait.js?v=phase-shell-v2-face-1';
import {mountCombatVitals} from './combat-vitals-disc.js?v=anneaux-verre-3';
import {mountAmmoDisc} from './combat-ammo-disc.js?v=munitions-pointilles-2';
let activeCombatHud = null;
// Réécrire un attribut ou un texte identique invalide quand même l'affichage : on ne touche au DOM que s'il change.
function writeAttr(el,name,value){const v=String(value);if(el.getAttribute(name)!==v)el.setAttribute(name,v);}
function writeText(el,value){const v=String(value);if(el.textContent!==v)el.textContent=v;}
export const getActiveCombatHud = () => activeCombatHud;
const STYLESHEET = 'combat-hud.css?v=voile-leger-2';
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


export function combatEquipmentState(game,hero='ghju'){
 const owned=game?.ownedWeapons instanceof Set?game.ownedWeapons:new Set();
 const carried=game?.fullArsenal?game.equippableSlots():game?.carriedWeapons||weaponCycleOrder(owned,game?.characterId||hero);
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
  const glass=doc.createElement('link');glass.rel='stylesheet';glass.href=new URL('./combat-liquid-glass.css?v=anneaux-munitions-1',import.meta.url).href;glass.dataset.pwHudGlass='';
  doc.head.append(glass);
  const carouselStyle=doc.createElement('link');carouselStyle.rel='stylesheet';carouselStyle.href=new URL('./weapon-carousel.css?v=carrousel-1',import.meta.url).href;carouselStyle.dataset.pwWeaponCarousel='';doc.head.append(carouselStyle);
  const idStyle=doc.createElement('link');idStyle.rel='stylesheet';idStyle.href=new URL('./target-identification-v214.css?v=214',import.meta.url).href;idStyle.dataset.pwTargetIdentity='';doc.head.append(idStyle);
}

// « CHAPITRE 06 · Fonderie » → « MISSION 06 » : la pastille ne dit que le numéro, le texte complet est dans la fenêtre.
export const missionName=label=>String(label||'').split(' · ')[0].replace(/^CHAPITRE\b/,'MISSION');
// Règle des niveaux (docs/REGLE_NIVEAUX.md) : le HUD de combat est complet partout, un niveau ne peut pas le retirer selon la salle ou l'étape.
// Seule exception, une zone calme déclarée avec sa raison (`calme:'…'`) ; elle s'efface dès qu'un ennemi vivant a repéré le joueur.
export function combatOuvert(game,calme=''){
  if(!calme)return true;
  const p=game?.player;
  return !!game?.enemies?.some(e=>e.hp>0&&e.awareness&&e.awareness!=='patrol'&&Math.hypot(e.x-(p?.x||0),e.z-(p?.z||0))<45);
}


export function mountCombatHud({ characterId = 'ghju', parent = null, lobbyPage = false, aimView = null, onAction = null, onWeaponChange = null } = {}) {
  const doc=document;ensureStylesheet(doc);restoreHudContrast(doc);skinCombatControls(doc);installHudInputMode(doc);
  const root=doc.createElement('section');root.className='pw-hud';root.dataset.layout='immersion';root.setAttribute('aria-label','État de combat');
  root.innerHTML=`<div class="pw-hud-blood" aria-hidden="true"></div><button type="button" class="pw-hud-mission pw-glass" aria-expanded="false" aria-label="Afficher l’objectif">${hudIcon('objective')}<span></span></button>
    <section class="pw-hud-guide pw-glass" hidden aria-label="Guidage de mission"><div class="pw-guide-heading"><small></small><span class="pw-guide-route"><i aria-hidden="true">↑</i><b></b></span></div><p class="pw-guide-title"></p><p class="pw-guide-instruction"></p><progress max="1" hidden aria-label="Avancement de la manœuvre"></progress></section><section class="pw-hud-objective pw-glass" hidden aria-label="Objectif actuel"><small></small><p></p></section>
    <div class="pw-hud-vitals pw-glass pw-vitals-disc" role="status" aria-label="Santé et bouclier"><span class="pw-hud-tag" hidden></span><button type="button" class="pw-hud-suit pw-glass" hidden aria-label="Voir la tenue"></button><span class="pw-hud-note"></span></div>
    <div class="pw-hud-arms pw-glass pw-ammo-disc"><button type="button" class="pw-hud-reload" data-hud-action="reload" aria-label="Recharger l’arme"></button></div>
    <button type="button" class="pw-hud-companion pw-glass" aria-label="Équipement GAB-1" aria-expanded="false" aria-controls="pw-tactical-gear"><canvas width="128" height="128" aria-hidden="true"></canvas><span class="pw-hud-companion-name" hidden aria-hidden="true">SAC</span><span class="pw-hud-companion-chevron">›</span></button>
    <section class="pw-hud-gear pw-glass" id="pw-tactical-gear" role="dialog" aria-label="Équipement tactique" hidden><header><strong>ARMES</strong><button type="button" class="pw-hud-gear-close" aria-label="Fermer l'équipement">×</button></header><p class="pw-hud-gear-np" role="status">NP cumulés <b>0</b></p><div class="pw-hud-gear-pane" data-gear-pane="armes"><div class="pw-hud-weapon-list" role="group" aria-label="Armes disponibles"></div></div></section>
    <div class="pw-hud-hit" aria-hidden="true"><i></i></div>
    <div class="pw-hud-touch"><button type="button" class="pw-hud-more" aria-label="Actions secondaires" aria-expanded="false">${hudIcon('more')}</button><div class="pw-hud-palette pw-glass" hidden role="group" aria-label="Actions secondaires"><button type="button" data-armor="charge" aria-label="Lancer une charge à impulsion">${hudIcon('charge')}<span>Charge <b class="pw-hud-charges">2</b></span></button><button type="button" data-hud-action="sprint" aria-pressed="false">${hudIcon('sprint')}<span>Course</span></button></div></div>
    <button type="button" class="pw-hud-crouch-direct pw-glass" data-hud-action="crouch" aria-label="S’accroupir ou se relever" aria-pressed="false" hidden>${hudIcon('crouch')}</button>
    <button type="button" class="pw-hud-context pw-glass" data-hud-action="interact" hidden>${hudIcon('interact')}<span></span><kbd>F</kbd></button>`;
  (parent||doc.body).append(root);const targetIdentity=aimView?mountPinkWarsIdentification(doc,root):null;const enemyAlerts=mountEnemyAlerts(root);doc.body.classList.add('pw-unified-hud','pw-immersion-hud');if(lobbyPage)doc.body.classList.add('pw-hud-lobby-page');
  const $=s=>root.querySelector(s),vitals=$('.pw-hud-vitals'),arms=$('.pw-hud-arms'),palette=$('.pw-hud-palette'),more=$('.pw-hud-more'),mission=$('.pw-hud-mission'),objective=$('.pw-hud-objective'),context=$('.pw-hud-context');
  const vitalsDisc=mountCombatVitals(vitals),reloadButton=$('.pw-hud-reload'),ammoDisc=mountAmmoDisc(reloadButton);
  const guide=$('.pw-hud-guide');let guideSignature='';
  // Point voulu atteint : flèche verte et une vibration (téléphone Android ou manette ; Safari sur iPhone n'en permet pas).
  let arrived=false;
  function arrive(metres){
    const now=arrived?metres<=5:metres<=3;if(now===arrived)return;arrived=now;guide.classList.toggle('pw-arrived',now);
    if(!now)return;
    try{globalThis.navigator?.vibrate?.(140);}catch{}
    try{for(const pad of globalThis.navigator?.getGamepads?.()??[])if(pad?.connected){buzz(pad,[.7,180]);break;}}catch{}
  }
  // The guide is only a small arrow and a distance. The wording of the objective stays in the aria-label.
  function setGuidance(info){
    const shown=!!info&&!!info.route;root.classList.toggle('pw-guided',!!info);guide.hidden=!shown;if(!shown)return;
    info={...info,bearing:Math.round((info.bearing||0)/2)*2};
    const signature=JSON.stringify([info.route,info.bearing,info.title]);if(signature===guideSignature)return;guideSignature=signature;
    const distance=/(\d+\s*m)\s*$/.exec(info.route);
    guide.querySelector('.pw-guide-route b').textContent=distance?distance[1].replace(/\s+/,' '):'';
    const arrow=guide.querySelector('.pw-guide-route i');arrow.hidden=false;arrow.style.transform='rotate('+(info.bearing||0)+'deg)';
    if(distance)arrive(parseInt(distance[1],10));
    guide.setAttribute('aria-label','Objectif : '+(info.title||info.label||'')+(distance?' · '+distance[1]:'')+' · flèche à '+Math.round(info.bearing||0)+' degrés');
  }
  const nodes={tag:$('.pw-hud-tag'),vitalNote:$('.pw-hud-vitals .pw-hud-note'),charges:$('.pw-hud-charges')};
  const hitRing=$('.pw-hud-hit'),chargeButton=$('[data-armor=charge]'),crouchButton=$('[data-hud-action=crouch]'),sprintButton=$('[data-hud-action=sprint]');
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
  touchActionLayer.append(grenadeButton,chargeButton,eclipseButton);
  // A direct child is not affected by the visibility of the touch/skills palettes.
  // Some hybrid iPhones/tablets report a fine primary pointer after connecting an accessory.
  const touchDevices=doc.defaultView.matchMedia?.('(any-pointer: coarse)');
  const refreshTouchCrouch=()=>{crouchButton.hidden=!(touchDevices?.matches||(doc.defaultView.navigator?.maxTouchPoints||0)>0);};
  const noticeTouch=e=>{if(e.pointerType==='touch')crouchButton.hidden=false;};
  refreshTouchCrouch();touchDevices?.addEventListener?.('change',refreshTouchCrouch);
  doc.addEventListener('pointerdown',noticeTouch,true);
  const touchSkills=mountTouchSkills(doc,root,{grenade:grenadeButton,charge:chargeButton,eclipse:{icon:weaponGlyph(ECLIPSE_SLOT),equip:equipEclipse}});
  sprintButton.remove();more.hidden=true;palette.hidden=true;
  const gear=$('.pw-hud-gear'),portrait=$('.pw-hud-companion'),gearNp=$('.pw-hud-gear-np b');
  // Carrousel d'armes (glisser haut / bas, molette, flèches, manette) : il remplace la liste de boutons du menu du compagnon.
  const carousel=createWeaponCarousel(doc,{
    onSelect:index=>{const game=currentGame;if(!game||game.state!=='playing')return;if(index!==game.weaponIndex&&game.selectWeapon(index))onWeaponChange?.(index,game);refreshEquipment();},
    onConfirm:()=>setGearOpen(false)});
  $('.pw-hud-weapon-list').replaceWith(carousel.el);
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
  function equipmentState(){return combatEquipmentState(currentGame,root.dataset.hero);}
  function setGearOpen(value){
    gearOpen=!!value&&!root.hidden&&active;
    if(gearOpen){setOpen(false);touchSkills.setOpen(false);}
    gear.hidden=!gearOpen;portrait.setAttribute('aria-expanded',String(gearOpen));root.classList.toggle('pw-gear-open',gearOpen);
    if(gearOpen){objective.hidden=true;mission.setAttribute('aria-expanded','false');doc.exitPointerLock?.();gearSignature='';refreshEquipment();carousel.setVisible(true);carousel.focus();}
    else{carousel.setVisible(false);refreshEquipment();if(!root.hidden&&doc.activeElement?.closest?.('.pw-hud-gear'))portrait.focus({preventScroll:true});}
  }
  function chooseWeapon(index){
    const game=currentGame;if(!game||game.state!=='playing')return false;
    if(index===game.weaponIndex){setGearOpen(false);return true;}
    if(!game.selectWeapon(index))return false;
    onWeaponChange?.(index,game);setGearOpen(false);refreshEquipment();return true;
  }
  let companionAvailable=true;
  const suitButton=$('.pw-hud-suit');
  let suitSignature='',suitNow=null,actionCombat=true;
  // Le sous-menu du compagnon ne montre que les armes et les NP : la tenue n'y a plus de page.
  function paintSuit(s){
    const signature=JSON.stringify([s.level,s.name]);
    if(signature===suitSignature)return;
    suitSignature=signature;suitButton.hidden=true;
    suitButton.title=s.name;
  }

  const canLaunch=()=>{
    const g=currentGame;if(!actionCombat||g?.state!=='playing')return false;
    const time=Number(g.time)||0;
    if(g.weapon?.id==='groza40')return g.isWeaponAvailable?.(g.weaponIndex)!==false&&time>=(Number(g.grenade40ReadyAt)||0);
    return (Number(g.charges)||0)>0&&time>=(Number(g.chargeReadyAt)||0);
  };
  function refreshEquipment(){
    if(!gearOpen)return;
    const s=equipmentState(),nano=currentGame?.nano?nanoSnapshot(currentGame):null;
    const np=nano?String(nano.balance):'—';
    const signature=JSON.stringify([s.hero,s.weaponIndex,s.weapons.map(w=>[w.index,w.ammo,w.capacity]),np]);
    if(signature===gearSignature)return;gearSignature=signature;
    gearNp.textContent=np;
    carousel.setWeapons(s.weapons,s.weaponIndex);
  }
  portrait.addEventListener('pointerdown',e=>e.stopPropagation());
  portrait.onclick=e=>{e.preventDefault();e.stopPropagation();setGearOpen(!gearOpen);};
  // Manette : △ ouvre et prévisualise l’arme suivante ; △ maintenu défile ; ○ confirme ; R1 ferme sans changer.
  setWeaponMenuRoute(edges=>{
    if(disposed||!active||root.hidden)return false;
    if(gearOpen)return carousel.pad(edges);
    if(!edges.has('next'))return false;
    if(currentGame?.state!=='playing'||journal.open||doc.querySelector('dialog[open]')||equipmentState().weapons.length<2)return false;
    setGearOpen(true);carousel.pad(edges);return true;
  });
  gear.addEventListener('pointerdown',e=>e.stopPropagation());
  $('.pw-hud-gear-close').onclick=()=>setGearOpen(false);
  let open=false,sprinting=false,disposed=false,active=true,objectiveKey='',contextLabel='';
  const last=new Map();
  const text=(k,v)=>{if(last.get(k)!==v){last.set(k,v);nodes[k].textContent=v;}};
  const prop=(element,k,v)=>{if(element.style.getPropertyValue(k)!==v)element.style.setProperty(k,v);};
  const flag=(element,name,on)=>{if(element.classList.contains(name)!==on)element.classList.toggle(name,on);};
  function setOpen(value){open=!!value&&!root.hidden&&active;palette.hidden=!open;more.setAttribute('aria-expanded',String(open));root.classList.toggle('pw-actions-open',open);if(open){objective.hidden=true;mission.setAttribute('aria-expanded','false');}}
  const journal=attachControllerJournal(root,()=>({active:active&&!root.hidden&&!gearOpen&&currentGame?.state==='playing'&&!doc.querySelector('dialog[open]'),combat:actionCombat,game:currentGame,equipment:equipmentState(),objective:[objective.querySelector('small').textContent,objective.querySelector('p').textContent]}),kind=>command(kind));
  // Voile rouge : absent au-dessus de 70 % de santé, de plus en plus fort en dessous. Il doit rester presque gratuit sur
  // téléphone : une petite image étirée, aucune animation permanente, une écriture par palier de 5 % et un éclair au plus
  // toutes les 0,7 s (des dégâts continus en relançaient un à chaque image).
  const blood=root.querySelector('.pw-hud-blood');let bloodHp=100,bloodLevel=0,bloodFlashAt=-1e4,bloodFlash=null;
  function paintBlood(hp){
    if(hp===bloodHp)return;
    const level=hp>=70?0:Math.min(19,Math.ceil((70-hp)/70*20))/20;
    if(level!==bloodLevel){bloodLevel=level;blood.style.opacity=String(level);blood.style.display=level?'block':'none';}
    if(level&&hp<bloodHp-.5){
      const now=performance.now();
      if(now-bloodFlashAt>700){bloodFlashAt=now;bloodFlash?.cancel();bloodFlash=blood.animate?.([{opacity:Math.min(1,level+.4)},{opacity:level}],{duration:320,easing:'ease-out'});}
    }
    bloodHp=hp;
  }
  function reset(){targetIdentity?.clear();journal.close();touchSkills.setOpen(false);setGearOpen(false);setOpen(false);objective.hidden=true;mission.setAttribute('aria-expanded','false');if(sprinting){sprinting=false;onAction?.('sprint',false);}sprintButton.setAttribute('aria-pressed','false');root.classList.remove('pw-sprinting');}
  function command(kind){if(!active||root.hidden||disposed)return;setOpen(false);if(kind==='sprint'){sprinting=!sprinting;sprintButton.setAttribute('aria-pressed',String(sprinting));root.classList.toggle('pw-sprinting',sprinting);onAction?.(kind,sprinting);}else if(kind==='grenade'){if(canLaunch())onAction?.('charge');}else if(kind==='charge')chargeAction();else onAction?.(kind);}
  // Bouton « Charge » (poing) : combo de corps à corps. Un coup par appui — crosse, poing, pied, puis encore crosse, poing, pied : six coups au plus.
  // Un appui pendant un coup est gardé et part dès que le bras est libre (armor-combat.js) ; rien ne s'enchaîne sans appuyer. Les coups partent aussi
  // sans ennemi à portée : l'ordre passe alors par le niveau (`game.melee`, même combo), qui garde ses propres règles. Il ne lance JAMAIS de grenade.
  function chargeAction(){
    const g=currentGame;if(!g||!actionCombat||g.state!=='playing'||g.weapon?.melee||doc.querySelector('dialog[open]'))return;
    if(g.meleeCombo&&g.meleeInContact?.()){g.meleeCombo();return;}
    onAction?.('melee');
  }
  // Native click provides one command per tap and keyboard/screen-reader activation.
  // Held fire/aim keep their original captured pointer handlers in each engine.
  for(const button of root.querySelectorAll('[data-armor],[data-hud-action]')){
    // Crouch (and so the slide) acts on the press itself: with a thumb already on the joystick, iOS does not reliably deliver
    // the click of a second finger, so the button looked dead exactly when running. The click that may follow is ignored.
    const pressNow=button.dataset.hudAction==='crouch';
    // Le compteur de balles recharge : lui aussi agit dès l'appui, joystick tenu.
    const immediate=button===grenadeButton||button===chargeButton||button===reloadButton;let pressedAt=-1e4;
    button.addEventListener('pointerdown',e=>{e.stopPropagation();if(pressNow){if(button.disabled||e.button>0)return;pressedAt=performance.now();e.preventDefault();command('crouch');}else if(immediate&&e.pointerType==='touch'&&!button.disabled){pressedAt=performance.now();e.preventDefault();command(button.dataset.armor||button.dataset.hudAction);}});
    button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(immediate&&e.detail!==0&&performance.now()-pressedAt<700)return;if(pressNow&&(e.detail!==0||e.pointerType)&&performance.now()-pressedAt<700)return;command(button.dataset.armor||button.dataset.hudAction);if(e.detail>0)button.blur();});
  }
  root.addEventListener('keydown',e=>{if(['Space','Enter'].includes(e.code))e.stopPropagation();});
  more.onclick=e=>{e.stopPropagation();setOpen(!open);};
  mission.onclick=e=>{e.stopPropagation();setOpen(false);objective.hidden=!objective.hidden;mission.setAttribute('aria-expanded',String(!objective.hidden));};
  const outside=e=>{if(root.contains(e.target))return;const wasOpen=open||gearOpen;setGearOpen(false);setOpen(false);if(wasOpen&&e.target.tagName==='CANVAS'){e.preventDefault();e.stopImmediatePropagation();}};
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
        const label=hero==='lylu'?'CAR-14':'GAB-1';portrait.setAttribute('aria-label',companionAvailable?'Ouvrir les armes et grenades de '+label:'Ouvrir l’équipement');gearSignature='';}
    },
    setCompanionAvailable(available){
      available=!!available;if(available===companionAvailable)return;
      companionAvailable=available;gearSignature='';
      const canvas=portrait.querySelector('canvas'),pack=$('.pw-hud-companion-name');
      canvas.hidden=!available;
      pack.hidden=available;
      portrait.setAttribute('aria-label',available?'Ouvrir les armes et grenades de '+(portraitHero==='lylu'?'CAR-14':'GAB-1'):'Ouvrir l’équipement');
      portrait.dataset.companionAbsent=String(!available);
      refreshEquipment();
    },
    // Flèche et point de guidage seuls, quand l'objectif affiché ne change pas.
    setGuide(guidance){publishGuide(guidance);setGuidance(guidance?{label:objective.querySelector('small').textContent,instruction:'',...guidance}:null);},
    setObjective({label='',detail='',guided=false,guidance=null}={}){publishGuide(guided?guidance:null);setGuidance(guided?{label,title:detail,instruction:'',...guidance}:null);const signature=label+'|'+detail;mission.hidden=!label;if(!label)objective.hidden=true;if(signature===objectiveKey)return;objectiveKey=signature;mission.querySelector('span').textContent=missionName(label);objective.querySelector('small').textContent=label;objective.querySelector('p').textContent=detail;mission.setAttribute('aria-label',missionName(label)+' : afficher ou masquer l’objectif');},
    setContext(label){label=label||'';if(contextLabel===label)return;contextLabel=label;context.hidden=!label;context.querySelector('span').textContent=label;context.setAttribute('aria-label',label||'Interagir');},
    update(game,{capabilities={},calme='',journalPosition=null}={}){
      const combatActions=combatOuvert(game,calme);
      actionCombat=combatActions;currentGame=game;journal.update(game,journalPosition);
      eclipseButton.hidden=typeof game?.selectWeapon!=='function'||game?.canEquipWeapon?.(ECLIPSE_SLOT)!==true;
      eclipseButton.disabled=!active||game?.state!=='playing';
      writeAttr(eclipseButton,'aria-pressed',String(game?.weaponIndex===ECLIPSE_SLOT));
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

      dockEngineFire();const s=combatHudState(game);paintBlood(s.hp);active=game.state!=='paused'&&game.state!=='lost'&&game.state!=='won'&&s.hp>0;if(!active)reset();
      if(targetIdentity){if(active&&combatActions&&!api.isOpen)targetIdentity.update(game,aimView(),portraitHero,companionAvailable);else targetIdentity.clear();}
      vitalsDisc.update(s);
      flag(vitals,'critical',s.critical);flag(vitals,'regenerating',s.regenerating);
      const broken=s.shieldCapacity>0&&s.shield<=0;
      flag(vitals,'shield-broken',broken);flag(vitals,'shield-charging',s.shieldCharging);
      text('vitalNote',s.critical?'CRITIQUE':broken?'BOUCLIER ROMPU':'');text('charges',String(s.charges));
      const ready=!s.launcher40||s.launcherRemaining===0,can=canLaunch();
      touchSkills.update(active&&combatActions,{eclipseAvailable:!eclipseButton.hidden,eclipseEquipped:game.weaponIndex===ECLIPSE_SLOT});chargeButton.hidden=!active||!combatActions;grenadeButton.hidden=!combatActions;
      chargeButton.disabled=!active||!!game.weapon?.melee;writeAttr(chargeButton,'aria-label','Charge : combo de corps à corps, un coup par appui — crosse, poing, pied, six coups au plus');
      grenadeButton.disabled=!active||!can;
      writeText(grenadeButton.querySelector('.pw-hud-grenade-count'),s.launcher40?(ready?'40':String(s.launcherRemaining)):String(s.charges));
      writeAttr(grenadeButton,'aria-label',s.launcher40?'Lance-grenades 40 mm · '+(ready?'PRÊT':'Recharge dans '+s.launcherRemaining+' secondes'):'Lancer une grenade à impulsion · '+s.charges+' disponibles');
      writeAttr(crouchButton,'aria-pressed',String(!!game.player?.crouched));
      const arc=s.hit?(s.hit.angle*180/Math.PI).toFixed(0)+'|'+s.hit.strength.toFixed(2):'';
      enemyAlerts.update(game,active&&combatActions);
      if(last.get('arc')!==arc){last.set('arc',arc);hitRing.style.opacity=s.hit?s.hit.strength.toFixed(2):'0';if(s.hit)hitRing.style.setProperty('--angle',(s.hit.angle*180/Math.PI).toFixed(1)+'deg');}
      const meleeLabel=s.melee?(game.hasEclipseCore?.()===false?(game.eclipseDrop?'Lame au sol':game.bullets?.some(b=>b.phaseKnife)?'Lame en vol':'Lame à recréer'):'Lame prête'):'';
      ammoDisc.update(s,{meleeLabel,modeLabel:s.mode.label});
      if(arms.dataset.weaponMode!==s.mode.kind)arms.dataset.weaponMode=s.mode.kind;
      flag(arms,'reloading',s.reloading);flag(arms,'empty',s.empty);flag(arms,'low',!s.melee&&!s.reloading&&s.capacity>0&&s.ammo>0&&s.ammo<=s.capacity*.25);
      flag(arms,'blade-away',s.melee&&meleeLabel!=='Lame prête');
      if(reloadButton.disabled!==(s.melee||s.reloading))reloadButton.disabled=s.melee||s.reloading;
      refreshEquipment();
      return s;
    },
    setVisible(visible){if(!visible)reset();root.hidden=!visible;},
    dispose(){if(disposed)return;reset();setWeaponMenuRoute(null);carousel.dispose();helmet?.dispose();targetIdentity?.dispose();disposed=true;clearPresses();doc.removeEventListener('pointerdown',pressStart,true);doc.removeEventListener('pointerdown',noticeTouch,true);touchDevices?.removeEventListener?.('change',refreshTouchCrouch);for(const event of ['pointerup','pointercancel','lostpointercapture'])doc.removeEventListener(event,pressEnd,true);doc.defaultView.removeEventListener('blur',clearPresses);doc.removeEventListener('visibilitychange',clearPresses);doc.removeEventListener('pointerdown',outside,true);doc.removeEventListener('keydown',key,true);doc.removeEventListener('pw-hud-overlay',blur);doc.defaultView.removeEventListener('blur',blur);doc.removeEventListener('visibilitychange',visibility);if(engineFire&&engineFireHome?.isConnected){engineFire.classList.remove('pw-hud-engine-fire');engineFireHome.insertBefore(engineFire,engineFireNext?.parentNode===engineFireHome?engineFireNext:null);}doc.removeEventListener('pw-open-nanoforge',openNano);nanoPanel.dispose();touchSkills.dispose();journal.dispose();root.remove();if(activeCombatHud===api)activeCombatHud=null;doc.body.classList.remove('pw-unified-hud','pw-immersion-hud','pw-hud-lobby-page');}
  };api.setCharacter(characterId);activeCombatHud=api;
  // Casque vu de l'intérieur : la page donne sa vue (`view`) et sa caméra par `aimView`.
  const helmet=aimView?mountHudHelmet({root,hero:characterId,getGame:()=>currentGame,getView:aimView,getHit:()=>hitBearing(currentGame),overlayOpen:()=>gearOpen||journal.open}):null;
  api.helmet=helmet?.visor||null;return api;
}
