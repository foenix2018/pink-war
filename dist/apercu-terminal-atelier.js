import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {createTerminalView} from './workshop-terminal-view.js';
import {createWorkshopTerminal} from './workshop-terminal-ui.js';
import {createTerminalProfile,simulateMission,terminalItems} from './workshop-terminal-catalog.js';

// Aperçu AVANT intégration du terminal de maintenance de l’atelier (planque). Page autonome, non reliée au jeu :
// l’état (réserve, usure, crans) est propre à l’aperçu et reste dans ce navigateur.
const params=new URLSearchParams(location.search),hero=params.get('hero')==='ghju'?'ghju':'lylu';
const STORE='pink-wars-terminal-apercu-v1-'+hero;
const $=id=>document.getElementById(id);

function readProfile(){
 try{const saved=JSON.parse(localStorage.getItem(STORE)||'null');if(saved?.parts)return{...createTerminalProfile({hero}),...saved,log:[]};}catch{}
 return createTerminalProfile({hero,suitStage:Number(params.get('tenue'))||6});
}
let profile=readProfile();
const save=()=>{try{localStorage.setItem(STORE,JSON.stringify({balance:profile.balance,suitStage:profile.suitStage,parts:profile.parts}));}catch{}};

// ── Sons : courts bips d’écran, créés au premier geste seulement. ────────────────────────────────────────────────────
let audio=null;
function sound(kind){
 // Aucun son avant le premier geste (règle des navigateurs) : la séquence de démarrage reste muette.
 if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return;
 try{
  audio||=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();
  const t=audio.currentTime,notes={tick:[[1800,.012,.025]],select:[[1180,.028,.05]],tab:[[880,.03,.05],[1320,.03,.05,.035]],confirm:[[990,.05,.06],[1480,.07,.06,.06]],error:[[190,.16,.07],[150,.14,.06,.09]]}[kind]||[];
  for(const [f,d,v,delay=0] of notes){const o=audio.createOscillator(),g=audio.createGain();o.type=kind==='error'?'sawtooth':'square';o.frequency.value=f;
   g.gain.setValueAtTime(0,t+delay);g.gain.linearRampToValueAtTime(v*.5,t+delay+.004);g.gain.exponentialRampToValueAtTime(.0001,t+delay+d);
   o.connect(g).connect(audio.destination);o.start(t+delay);o.stop(t+delay+d+.02);}
 }catch{}
}

// ── Modèles du jeu ───────────────────────────────────────────────────────────────────────────────────────────────────
async function loadWeapons(scene){
 const [{buildGun,WEAPON_FRAME},{createCharacterKit},{createSurfaceDetails}]=await Promise.all([import('./weapons.js'),import('./soldier.js'),import('./surfaces.js')]);
 const surfaces=createSurfaceDetails(),kit=createCharacterKit(new T.Texture(),surfaces);
 const mats=Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(k=>[k,new T.MeshStandardMaterial({color:0x6c8299})]));
 const gun=buildGun({mats,gloves:kit.gloves,sleeve:false,makeFlash:p=>{const f=new T.Object3D();p.add(f);return f;}});
 scene.add(gun);
 const hands=()=>{for(const k of ['hand','support'])if(gun.userData[k])gun.userData[k].visible=false;};
 return{gun,frames:WEAPON_FRAME,setVariant(i){gun.userData.setVariant(i);hands();gun.updateMatrixWorld(true);}};
}

async function loadHero(scene){
 const [{installPinkWarsSoldier},{poseUnarmedForInspection},{createGlove},{attachArmModule}]=await Promise.all([
  import('./level2-player.js'),import('./hero-posing.js'),import('./hands.js'),import('./hero-arm-module.js')]);
 const r=await installPinkWarsSoldier(T,scene,hero),su=r.model.shadowUnit,model=r.model;model.root.visible=true;
 const gloves=[createGlove(r.kit.gloves,{mirror:true,sleeve:false,arm:false}),createGlove(r.kit.gloves,{sleeve:false,arm:false})];model.root.add(...gloves);
 model.setLevel(6);const arm=attachArmModule(model,hero==='lylu'?{id:'lylu',masculine:true}:{id:'ghju'});
 await Promise.all([su.gear.ready,su.suit.ready,su.outfits.ready,su.ultimate.ready,su.helmet.faceReady,arm.ready].map(p=>Promise.resolve(p).catch(()=>null)));su.helmet.settle?.();
 const bone=n=>model.actor.bone(n),at=n=>{const b=bone(n);return b?b.getWorldPosition(new T.Vector3()):null;};
 let stage=0;
 // Objet isolé (gant, module d’avant-bras, casque) : seuls ses maillages restent affichés, comme posé sur l’établi.
 let isolated=null;
 const restore=()=>{if(isolated){for(const [o,v] of isolated)o.visible=v;isolated=null;}};
 const isolate=focus=>{
  restore();
  const target={hands:gloves[1],leftArm:stage>=6?arm.root:null,head:bone('Head')}[focus];if(!target)return'all';
  const inside=o=>{for(let p=o;p;p=p.parent)if(p===target)return true;return false;};
  isolated=new Map();
  model.root.traverse(o=>{if(!o.isMesh)return;isolated.set(o,o.visible);o.visible=o.visible&&inside(o);});
  // Casques des tenues 1 à 3 : fondus dans le corps, rien à isoler sous la tête → vue rapprochée sur l’héroïne.
  const size=visibleBox().getSize(new T.Vector3());
  if(!(Math.max(size.x,size.y,size.z)>.12)){restore();return'all';}
  return focus;
 };
 // Boîte des seuls maillages visibles (les pièces masquées des autres tenues faussent le centre).
 const visibleBox=()=>{const b=new T.Box3(),tmp=new T.Box3();model.root.updateMatrixWorld(true);model.root.traverseVisible(o=>{if(!o.isMesh||!o.geometry)return;if(o.isSkinnedMesh){o.computeBoundingBox();tmp.copy(o.boundingBox);}else{if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();tmp.copy(o.geometry.boundingBox);}tmp.applyMatrix4(o.matrixWorld);b.union(tmp);});return b;};
 const axes=()=>{
  model.root.updateMatrixWorld(true);
  const l=at('LeftArm'),r=at('RightArm'),up=new T.Vector3(0,1,0),left=l.clone().sub(r).setY(0).normalize(),front=left.clone().cross(up).normalize();
  return{left,front,up};
 };
 return{
  id:hero,root:model.root,
  async setStage(next){
   restore();
   if(next===stage)return;stage=next;model.setLevel(next);arm.setVisible(next>=6);
   // Tenue 6 : le module d’avant-bras remplace le projecteur (tenue 2) et le lanceur (tenue 4).
   const fore=bone('LeftForeArm');if(fore)for(const g of fore.children)if(g.userData.outfitStage===2||g.userData.outfitStage===4)g.userData.outfitMax=next>=6?5:undefined;
   su.outfits.refreshUltimate?.();
   poseUnarmedForInspection(model,gloves);model.root.updateMatrixWorld(true);
  },
  isolate,
  // Cadrages : distance tirée du champ réel de la caméra (28°). Objet isolé : vue de 3/4 sur sa propre boîte.
  frame(focus,mode='all'){
   const {left,front}=axes(),yawOf=v=>Math.atan2(v.x,v.z),box=visibleBox(),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
   if(mode!=='all'){
    const side={hands:front.clone().multiplyScalar(.55).sub(left),leftArm:front.clone().multiplyScalar(.6).add(left),head:front.clone().addScaledVector(left,.55)}[focus];
    return{center,distance:Math.max(size.x,size.y,size.z)*2.75+.08,yaw:yawOf(side),pitch:focus==='head'?.12:.18,radius:0};
   }
   if(focus==='back'){const c=at('Spine1');return{center:c,distance:2.5,yaw:yawOf(front.clone().negate().addScaledVector(left,.55)),pitch:.12,radius:.62};}
   if(focus==='leftArm'){const c=at('LeftForeArm').lerp(at('LeftHand'),.4);return{center:c,distance:1.95,yaw:yawOf(front.clone().multiplyScalar(.55).add(left)),pitch:.2,radius:.42};}
   if(focus==='head'){const h=at('Head');return{center:h.add(new T.Vector3(0,.08,0)),distance:1.45,yaw:yawOf(front.clone().addScaledVector(left,.4)),pitch:.06,radius:.34};}
   return{center,distance:size.y*2.3,yaw:yawOf(front.clone().addScaledVector(left,.45)),pitch:.06,radius:0};
  },
  anchor(kind,focus){
   const {left,front,up}=axes(),p=(n,f=0,u=0,l=0)=>(at(n)||at('Spine1')).addScaledVector(front,f).addScaledVector(up,u).addScaledVector(left,l);
   const hand=at('LeftHand'),fore=at('LeftForeArm'),world=o=>o?.getWorldPosition?.(new T.Vector3());
   // Gants : repères sur la main droite (dos de la main vers l’extérieur = -left).
   const rh=at('RightHand'),dir=rh.clone().sub(at('RightForeArm')).normalize(),out=left.clone().negate();
   switch(kind){
    case'chest':return p('Spine2',.13,.02);
    case'shoulder':return p('LeftArm',0,.07,.02);
    case'back':return p('Spine1',-.15,.04);
    case'thigh':return at('LeftUpLeg').lerp(at('LeftLeg'),.45).addScaledVector(front,.08);
    case'foot':return p('LeftFoot',.08,-.03);
    case'helmetTop':return p('Head',.02,.19);
    case'visor':return p('Head',.12,.09);
    case'eyes':return p('Head',.11,.06,-.04);
    case'temple':return p('Head',.03,.1,.1);
    case'ear':return p('Head',-.01,.04,.1);
    case'mouth':return p('Head',.11,-.01);
    case'shield':return world(arm.shield?.center||arm.shield)||fore.clone().lerp(hand,.5).addScaledVector(front,.05);
    case'grapple':return world(arm.grapple?.muzzle)||fore.clone().lerp(hand,.7);
    case'cannon':return world(arm.cannon?.muzzle)||fore.clone().lerp(hand,.8);
    case'forearm':return fore.clone().lerp(hand,.35).addScaledVector(left,.04);
    case'palm':return rh.clone().addScaledVector(dir,.06).addScaledVector(out,-.02);
    case'knuckles':return rh.clone().addScaledVector(dir,.09).addScaledVector(out,.03);
    case'fingers':return rh.clone().addScaledVector(dir,.15).addScaledVector(front,.01);
    case'wrist':return rh.clone().addScaledVector(dir,-.02).addScaledVector(out,.035);
    case'tank':return p('Spine1',-.2,.02);
    case'nozzle':return p('Spine',-.18,-.12);
    case'fin':return p('Spine1',-.17,0,.13);
    case'backCore':return p('Spine2',-.17,.06);
   }
   return p('Spine1');
  }
 };
}

// ── Montage de la page ───────────────────────────────────────────────────────────────────────────────────────────────
const host=$('terminal');
const placeholder=document.createElement('canvas');
const terminal=createWorkshopTerminal({parent:host,profile,hero,sound,onChange:save,view:{
 // Le vrai rendu est créé dès que le canevas de la scène existe (il appartient à l’interface).
 show:item=>view.show(item),resize:(w,h)=>view.resize(w,h),render:dt=>view.render(dt),project:()=>view.project(),
 rotate:(x,y)=>view.rotate(x,y),zoom:k=>view.zoom(k),reset:()=>view.reset(),compact:on=>view.compact(on)
}});
const view=createTerminalView({T,WebGLRenderer,canvas:terminal.root.querySelector('.wt-stage canvas')||placeholder,loadWeapons,loadHero});

// Commandes propres à l’aperçu (hors du terminal) : mission simulée, remise à zéro, héroïne, tenue débloquée.
$('mission').onclick=()=>{const r=simulateMission(profile);save();terminal.log(r.message);sound('confirm');terminal.refresh();};
$('reset').onclick=()=>{try{localStorage.removeItem(STORE);}catch{}location.reload();};
$('hero').value=hero;$('hero').onchange=e=>{params.set('hero',e.target.value);location.search=params.toString();};
$('tenue').value=String(profile.suitStage);$('tenue').onchange=e=>{profile.suitStage=Number(e.target.value);save();terminal.refresh();terminal.select(terminal.state.family,terminal.state.item);};

terminal.start({family:params.get('famille')||'weapons',item:params.get('objet'),skipBoot:params.has('still')}).then(()=>{
 if(params.get('piece'))terminal.selectPart(params.get('piece'));
});
window.__PINK_TERMINAL=Object.freeze({terminal,view,profile:()=>profile,items:terminalItems,snapshot:()=>({...terminal.state,...view.snapshot()})});
