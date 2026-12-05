import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {createTerminalView} from './workshop-terminal-view.js';
import {createWorkshopTerminal,playTerminalBeep} from './workshop-terminal-ui.js';
import {createTerminalProfile,simulateMission,terminalItems} from './workshop-terminal-catalog.js';
import {loadTerminalWeapons} from './workshop-terminal-models.js';
import {loadTerminalHero} from './workshop-terminal-hero-live.js';
import {createBakedHero} from './workshop-terminal-baked.js';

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
 try{audio||=new (window.AudioContext||window.webkitAudioContext)();}catch{return;}
 playTerminalBeep(audio,kind);
}

// ── Modèles du jeu : rig vivant, réservé à cette page autonome (la planque lit les silhouettes capturées). ──────────
const loadWeapons=scene=>loadTerminalWeapons(T,scene);
// `?capture` : silhouettes capturées hors ligne, comme dans la planque (comparaison avec le rig vivant).
const loadHero=scene=>params.has('capture')?Promise.resolve(createBakedHero(T,{hero,scene})):loadTerminalHero(T,scene,hero);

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
