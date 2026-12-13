import {heroDischargeTint,electricCss} from './electric-vfx-palette.js';
import {dockTouchSkill} from './combat-touch-skills.js';
import {DesktopGamepadInput} from './desktop-input.js';
import {ARC,arcBusy,arcCooldown} from './arc-logic.js';
// Bouton HUD du canon à énergie (tenue 6), sur le modèle du grappin (au-dessus de lui ; sur téléphone à l'horizontale, à sa
// gauche, la colonne de droite touchant le panneau de l'arme) : un appui = le bras gauche se tend, le fusil s'abaisse,
// la boule se charge 0,45 s puis part vers le réticule. Clavier Y, clic molette sur la scène, manette : croix directionnelle →.
export const ARC_ICON='<svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="9.5"/><path class="pw-arc-bolt" d="M15.6 5.8 9.8 15h4.6l-2 7.2 5.8-9.2h-4.6z"/><path d="M3 9.5l2.2 1.2M2.6 17.6l2.4-.6M25 9.5l-2.2 1.2M25.4 17.6l-2.4-.6"/></svg>';
export function createArcControl({getGame,canControl=()=>true}={}){
 if(typeof document==='undefined')return{sync(){},dispose(){}};
 if(!document.getElementById('pw-arc-style')){const style=document.createElement('style');style.id='pw-arc-style';style.textContent=`
 #pw-arc{position:fixed;z-index:24;right:var(--pw-right,max(16px,env(safe-area-inset-right)));bottom:calc(env(safe-area-inset-bottom) + 250px);box-sizing:border-box;display:grid;place-items:center;width:56px;height:56px;min-width:56px;min-height:56px;padding:9px;margin:0;border:1px solid var(--arc-accent,#ff80b2);border-radius:50%;color:#eff7ff;background:radial-gradient(circle at 50% 45%,color-mix(in srgb,var(--arc-accent,#ff80b2) 24%,transparent),transparent 62%),linear-gradient(145deg,#def0ff24,#20354a88),#102332e8;box-shadow:inset 0 1px #ffffff40,0 3px 16px #0006;pointer-events:auto;touch-action:manipulation;user-select:none;-webkit-user-select:none;overflow:visible}
 #pw-arc svg{width:30px;height:30px;fill:none;stroke:var(--arc-accent,#ff80b2);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
 #pw-arc .pw-arc-bolt{fill:var(--arc-accent,#ff80b2);fill-opacity:.85;stroke:#fff;stroke-width:.9}
 #pw-arc i{position:absolute;inset:-4px;border-radius:50%;background:conic-gradient(var(--arc-accent,#ff80b2) calc(var(--arc-ready,1)*360deg),#ffffff14 0);-webkit-mask:radial-gradient(circle,transparent 62%,#000 64%);mask:radial-gradient(circle,transparent 62%,#000 64%);pointer-events:none}
 #pw-arc span{position:absolute;top:-6px;right:-5px;min-width:25px;padding:4px;border-radius:10px;border:1px solid var(--arc-accent);background:#13283bf5;font:800 9px system-ui;pointer-events:none}
 #pw-arc kbd{position:absolute;left:-5px;bottom:-3px;padding:3px 5px;border:1px solid #ffffff55;border-radius:5px;background:#102332;font:700 9px system-ui;pointer-events:none}
 #pw-arc[data-state=charge]{background:#3a2a4a;box-shadow:0 0 24px var(--arc-accent),inset 0 0 14px var(--arc-accent)}#pw-arc[data-miss=true]{border-color:#ffa76d}#pw-arc:disabled{opacity:.55}#pw-arc:focus-visible{outline:2px solid white;outline-offset:5px}#pw-arc[hidden]{display:none!important}
 @media(pointer:coarse){#pw-arc{right:calc(var(--pw-right,max(16px,env(safe-area-inset-right))) + 80px);bottom:calc(var(--pw-stick-bottom,max(28px,env(safe-area-inset-bottom))) + 299px)}#pw-arc kbd{display:none}}
 @media(pointer:coarse) and (orientation:landscape) and (max-height:540px){#pw-arc{right:calc(var(--pw-right,max(16px,env(safe-area-inset-right))) + 124px);bottom:calc(var(--pw-stick-bottom,max(25px,env(safe-area-inset-bottom))) + 190px);width:48px;height:48px;min-width:48px;min-height:48px;padding:8px}#pw-arc svg{width:26px;height:26px}}
 body.xr-mode #pw-arc,body.in-xr #pw-arc,body.stereo-mode #pw-arc{display:none!important}`;document.head.append(style);}
 const button=document.createElement('button');button.id='pw-arc';button.type='button';button.hidden=true;button.innerHTML='<i aria-hidden="true"></i>'+ARC_ICON+'<span aria-hidden="true">ARC</span><kbd aria-hidden="true">Y</kbd>';document.body.append(button);
 const pads=new DesktopGamepadInput();let lastPad=null,down=false,frame=0,disposed=false,signature='';
 const active=()=>{const g=getGame?.(),hud=document.querySelector('.pw-hud');return !!(g?.arcEnabled&&g.state==='playing'&&g.player.hp>0&&canControl()&&!document.hidden&&(!document.hasFocus||document.hasFocus())&&!document.querySelector('dialog[open]')&&!hud?.hidden&&!hud?.classList.contains('pw-gear-open')&&!document.body.matches('.xr-mode,.in-xr'));};
 const fire=()=>{if(active())getGame().triggerArc();sync();};
 const key=e=>{if(e.code!=='KeyY'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)||e.target?.isContentEditable)return;if(active()){e.preventDefault();fire();}};
 const worldCanvas=e=>e.target?.tagName==='CANVAS'&&!e.target.closest('button,.pw-hud,.pw-companion,dialog,[role=dialog]');
 // Clic molette : le défilement automatique du navigateur est annulé sur la scène.
 const middleClick=e=>{if(e.pointerType!=='mouse'||e.button!==1||!worldCanvas(e)||!active())return;e.preventDefault();e.stopImmediatePropagation();fire();};
 const auxDefault=e=>{if(e.button===1&&worldCanvas(e)&&active())e.preventDefault();};
 button.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();e.stopPropagation();fire();button.blur();});button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(e.detail===0)fire();});
 window.addEventListener('keydown',key);document.addEventListener('pointerdown',middleClick,true);document.addEventListener('mousedown',auxDefault,true);document.addEventListener('auxclick',auxDefault,true);
 function sync(){
  const g=getGame?.(),hud=document.querySelector('.pw-hud');dockTouchSkill(hud,button,'arc');button.hidden=!active();if(!g||button.hidden)return;
  const busy=arcBusy(g.arc),charging=g.arc?.phase==='charge',cooldown=arcCooldown(g),miss=g.time-(g.arc?.errorAt??-100)<1;
  const state=charging?'charge':busy?'recover':cooldown>0?'cooldown':'ready',ready=cooldown>0?1-cooldown/ARC.cooldown:1,badge=charging?'⚡':cooldown>0?cooldown.toFixed(1)+' s':'ARC';
  const key=[state,badge,miss,g.characterId,Math.round(ready*40)].join('|');if(key===signature)return;signature=key;
  button.dataset.state=state;button.dataset.miss=String(miss);button.disabled=state!=='ready';button.style.setProperty('--arc-accent',electricCss(heroDischargeTint(g.characterId)));button.style.setProperty('--arc-ready',ready.toFixed(3));
  const label=charging?'Canon à énergie : charge':busy?'Canon à énergie : tir':cooldown>0?'Canon à énergie en réarmement':miss?g.arc.lastError:'Tirer une boule d’énergie électrique du bras gauche';
  button.setAttribute('aria-label',label);button.title=label+' · Y / clic molette · Manette : croix directionnelle →';button.querySelector('span').textContent=badge;
 }
 function poll(){if(disposed)return;const pad=pads.select(navigator.getGamepads?.()||[],{focused:active()});if(pads.activeKey!==lastPad){lastPad=pads.activeKey;down=false;}const next=!!pad?.buttons[15]?.pressed;if(next&&!down&&active())fire();down=next;sync();frame=requestAnimationFrame(poll);}frame=requestAnimationFrame(poll);
 return{button,sync,dispose(){disposed=true;cancelAnimationFrame(frame);window.removeEventListener('keydown',key);document.removeEventListener('pointerdown',middleClick,true);document.removeEventListener('mousedown',auxDefault,true);document.removeEventListener('auxclick',auxDefault,true);button.remove();pads.reset();}};
}
