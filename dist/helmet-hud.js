// Le casque dans les niveaux, l'arène et le stand : même visière et même bouton que dans la planque, branchés une seule fois sur le HUD commun.
// La visière suit la vue FPS ; le bouton n'existe que dans les moments calmes (aucun ennemi qui menace, aucun coup récent).
import {createHelmetVisor,createHelmetSounds} from './helmet-visor.js?v=casque-4';
import {helmetRemoved} from './helmet-state.js';
export const CALM=Object.freeze({hit:6,near:14,threat:45,settle:2.5});
const alive=e=>e&&!e.arrivalPending&&!(Number(e.hp)<=0)&&e.state!=='dead';
// Lecture pure de l'état du jeu : aucun effet sur les ennemis ni sur les règles.
export function calmMoment(game){
  const p=game?.player;if(!p||game.state!=='playing'||!(p.hp>0))return false;
  if(game.mode==='training')return true;// stand de tir : rien ne menace le joueur
  if(game.lastHit&&game.time-game.lastHit.time<CALM.hit)return false;
  if(Number(game.toSpawn)>0)return false;
  for(const e of [...(game.enemies||[]),...(game.turrets||[])]){
    if(!alive(e))continue;
    const d=Math.hypot(e.x-p.x,e.z-p.z);
    if(d<CALM.near||d<CALM.threat&&e.awareness!=='patrol')return false;
  }
  return true;
}
// Cap et assiette de la caméra, lus dans sa matrice : le module ne dépend d'aucun moteur 3D.
export function cameraHeading(camera){
  const m=camera?.matrixWorld?.elements;if(!m)return null;
  return {yaw:Math.atan2(m[8],m[10]),pitch:Math.asin(Math.min(1,Math.max(-1,-m[9]/(Math.hypot(m[8],m[9],m[10])||1))))};
}
let sharedAudio=null;
const soundOn=()=>{try{return JSON.parse(localStorage.getItem('rosee-settings')||'{}').sound!==false;}catch{return true;}};
function helmetAudio({create=false}={}){
  if(!soundOn())return null;
  const boot=globalThis.__PINKWAR_BOOT_AUDIO;if(boot&&boot.state!=='closed')return boot;
  if(!sharedAudio&&create){const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(C)try{sharedAudio=new C();}catch{}}
  return sharedAudio;
}
export function mountHudHelmet({root,hero='ghju',getGame,getView,getHit=()=>null,overlayOpen=()=>false}={}){
  // NOX-1 est un robot : il n'a pas de casque à mettre.
  if(hero!=='ghju'&&hero!=='lylu')return null;
  const doc=root.ownerDocument,win=doc.defaultView,sounds=createHelmetSounds({context:helmetAudio}),visor=createHelmetVisor({doc,hero,sounds});
  root.querySelector('.pw-hud-vitals')?.setAttribute('data-pw-visor-hud','');
  root.querySelector('.pw-hud-guide')?.setAttribute('data-pw-visor-hud','');
  // Le premier appui est un geste de l'utilisateur : c'est le seul moment où iOS laisse démarrer le son.
  const wake=()=>{const ctx=helmetAudio({create:true});void ctx?.resume?.()?.catch?.(()=>{});void sounds.preload();};
  visor.button.addEventListener('pointerdown',wake,{capture:true});
  const key=e=>{
    if(e.code!=='KeyN'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName||''))return;
    if(visor.available){wake();visor.toggle();}
  };
  doc.addEventListener('keydown',key);
  // Le premier geste dans la page autorise le son du casque, sans attendre un appui sur le bouton.
  const first=()=>{doc.removeEventListener('pointerdown',first,true);doc.removeEventListener('keydown',first,true);wake();};
  doc.addEventListener('pointerdown',first,true);doc.addEventListener('keydown',first,true);
  let frame=0,last=0,calm=0,scan=0,quiet=false,covered=false,entered=false,disposed=false;
  // Le panneau radio peut descendre jusqu'à la place du bouton (téléphone en paysage) : le bouton attend qu'il se ferme.
  const spot={};
  function buttonCovered(){
    if(!visor.button.hidden)Object.assign(spot,visor.button.getBoundingClientRect().toJSON());
    if(!spot.width)return false;
    return [...doc.querySelectorAll('.pw-comms-entry')].some(e=>{const r=e.getBoundingClientRect();return r.width&&r.left<spot.right&&r.right>spot.left&&r.top<spot.bottom&&r.bottom>spot.top;});
  }
  function tick(now){
    if(disposed)return;frame=win.requestAnimationFrame(tick);
    const real=Math.min(1,Math.max(0,(now-last)/1000)),dt=Math.min(.05,real);last=now;
    const game=getGame(),v=getView?.()||null,view=v?.view;
    // Le bouton sert aussi en 3P : le personnage y apparaît tête nue. La visière, elle, n'existe qu'en FPS.
    const present=!!game&&!root.hidden&&game.player?.hp>0&&(view==='fps'||view==='third'),inside=present&&view==='fps';
    visor.setLevel(game?.suitStats?.level||1);
    // Début de niveau en vue FPS : le personnage enfile son casque.
    visor.setShown(inside,{animate:inside&&!entered});entered||=inside;
    scan-=real;if(scan<=0){scan=.2;quiet=present&&calmMoment(game);covered=quiet&&buttonCovered();}
    // Il faut quelques secondes de calme pour que le bouton apparaisse ; il disparaît dès qu'une menace revient.
    calm=quiet?calm+real:0;
    // Air irrespirable (`game.helmetRequired`) et tête nue : le bouton reste là, même sous le feu.
    const must=present&&!!game.helmetRequired&&helmetRemoved();
    visor.setAvailable(present&&(must||calm>=CALM.settle&&!covered)&&(v.live??v.active)!==false&&!overlayOpen()&&!doc.querySelector('dialog[open]'));
    const v3=game?.playerVelocity,speed=Math.hypot(v3?.x||0,v3?.z||0);
    visor.exert(real,{running:speed>5,hurt:game?.player?.hp<30,quiet:!present||game.state!=='playing'||v.live===false||doc.hidden||!!doc.querySelector('dialog[open]')});
    if(!inside)return;
    const h=cameraHeading(v.camera);if(h)visor.update(dt,h.yaw,h.pitch);
    visor.impact(getHit());
  }
  frame=win.requestAnimationFrame(tick);
  return {visor,dispose(){if(disposed)return;disposed=true;win.cancelAnimationFrame(frame);doc.removeEventListener('keydown',key);doc.removeEventListener('pointerdown',first,true);doc.removeEventListener('keydown',first,true);visor.dispose();}};
}
