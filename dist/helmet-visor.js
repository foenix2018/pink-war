import {setHelmetRemoved} from './helmet-state.js';
import {sonPartage} from './nature-audio.js';
// Casque vu de l'intérieur (vue à la première personne) : mettre, porter, retirer.
// Uniquement visuel et sonore : aucune règle de jeu ici, ni points de vie, ni bouclier, ni information cachée au joueur.
// La surcouche ne contient que des dégradés déplacés par `transform` / `opacity` : ni flou d'arrière-plan plein écran, ni passe de rendu 3D.
// Elle se place SOUS le HUD et ne reçoit jamais le toucher.
export const HELMET_KEY='pink-wars-helmet-v1-';
export const HELMET_TIMING=Object.freeze({lower:680,lights:420,boot:620,unlock:180,raise:560});
const heroOf=id=>id==='lylu'?'lylu':'ghju';
const storageOrNull=()=>{try{return globalThis.localStorage??null;}catch{return null;}};
// Casque porté par défaut : c'est ainsi que les six tenues sont montrées depuis toujours.
export function helmetWorn(hero,storage=storageOrNull()){try{return storage?.getItem(HELMET_KEY+heroOf(hero))!=='0';}catch{return true;}}
export function saveHelmetWorn(hero,worn,storage=storageOrNull()){try{storage?.setItem(HELMET_KEY+heroOf(hero),worn?'1':'0');return !!storage;}catch{return false;}}
// Tenues 1 à 3 : casque Shadow fermé, rebords mats plus présents. Tenues 4 à 6 : verre plus fin à liseré coloré.
export const visorStyle=level=>Number(level)>=4?'glass':'shadow';

// Ouverture de la visière dans un repère 100 × 100 étiré à l'écran en paysage (en portrait : même forme, côtés coupés) : arcade en haut, joues dans les angles du bas, mentonnière au centre.
const OPENING=Object.freeze({
  land:'M2.6 42C2.6 17 8 5.4 27 3.6C38 2.6 44 5.6 50 5.6C56 5.6 62 2.6 73 3.6C92 5.4 97.4 17 97.4 42C97.4 60 96 69 91.5 80C88 89 80 95.4 67 96.8C59 97.6 55 94.6 50 94.6C45 94.6 41 97.6 33 96.8C20 95.4 12 89 8.5 80C4 69 2.6 60 2.6 42Z',
});
const SEAMS=Object.freeze({
  land:'M0 0L10 13M100 0L90 13M0 63L4 61M100 63L96 61M14 100L16.5 91M86 100L83.5 91M39 0L41 4.4M61 0L59 4.4',
});
const shellArt=k=>'<svg class="pw-visor-art '+k+'" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs>'+
  '<linearGradient id="pw-visor-fill-'+k+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34373d"/><stop offset=".08" stop-color="#1d1f23"/><stop offset=".55" stop-color="#17181c"/><stop offset=".9" stop-color="#24262b"/><stop offset="1" stop-color="#0f1013"/></linearGradient></defs>'+
  '<path fill="url(#pw-visor-fill-'+k+')" fill-rule="evenodd" d="M-5-5H105V105H-5Z'+OPENING[k]+'"/>'+
  '<path class="seam dark" d="'+SEAMS[k]+'"/><path class="seam light" d="'+SEAMS[k]+'"/>'+
  '<path class="lip" d="'+OPENING[k]+'"/><path class="foam" d="'+OPENING[k]+'"/><path class="led" d="'+OPENING[k]+'"/></svg>';

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Inertie de la tête, calcul pur : le HUD et le reflet traînent de quelques pixels dans les virages, puis se recentrent.
export const DRIFT_PX=7;
export function stepVisorDrift(state,dt,yaw,pitch){
  if(!(dt>0))return state;
  const dy=state.yaw==null?0:wrapAngle(yaw-state.yaw),dp=state.pitch==null?0:pitch-state.pitch;
  // Un saut de caméra (changement de vue, téléportation) n'est pas un mouvement de tête.
  const jump=Math.abs(dy)>.6||Math.abs(dp)>.6,rate=jump?0:dy/dt,tilt=jump?0:dp/dt,k=1-Math.exp(-dt*9);
  state.yaw=yaw;state.pitch=pitch;
  state.x+=(clamp(rate*2.6,-DRIFT_PX,DRIFT_PX)-state.x)*k;
  state.y+=(clamp(tilt*2.2,-DRIFT_PX*.6,DRIFT_PX*.6)-state.y)*k;
  state.glow+=(clamp((Math.abs(rate)-.35)/2.2,0,1)-state.glow)*(1-Math.exp(-dt*6));
  if(Math.abs(state.x)<.02)state.x=0;if(Math.abs(state.y)<.02)state.y=0;if(state.glow<.004)state.glow=0;
  return state;
}

function stylesheet(doc){
  if(doc.querySelector('link[data-pw-visor]'))return;
  const link=doc.createElement('link');link.rel='stylesheet';link.href=new URL('./helmet-visor.css?v=casque-dock-5',import.meta.url).href;link.dataset.pwVisor='';doc.head.append(link);
}

// Sons : enregistrements CC0 (audio/cc0-helmet, cc0-mechanical, cc0-machinery : voir leurs manifestes). Silencieux si le son est coupé.
const MECH='./audio/cc0-mechanical/',HELMET='./audio/cc0-helmet/';
const FILES=Object.freeze({
  servo:MECH+'servo-coupure.wav',latchA:MECH+'contact-ferme-a.wav',latchB:MECH+'contact-ferme-b.wav',click:MECH+'contact-fin.wav',
  seal:HELMET+'joint-air.mp3',open:HELMET+'ouverture-air.mp3',breath:HELMET+'respiration.mp3',vent:'./audio/cc0-machinery/air-vent.mp3',
});
// Mettre : la coque glisse, deux verrous claquent grave, le joint se met en pression, l'afficheur s'allume, puis on s'entend respirer.
const SOUNDS=Object.freeze({
  glide:[{file:'servo',gain:.3,rate:.82,at:0},{file:'latchB',gain:.22,rate:.5,at:.04}],
  lock:[{file:'latchA',gain:.85,rate:.5,at:0,low:1500},{file:'latchB',gain:.7,rate:.62,at:.11,low:1900},{file:'seal',gain:.75,rate:.88,at:.15}],
  boot:[{file:'click',gain:.2,rate:1.35,at:.05},{file:'click',gain:.16,rate:1.6,at:.2}],
  unlock:[{file:'latchB',gain:.7,rate:.66,at:0,low:2200},{file:'open',gain:.6,rate:1,at:.05}],
  lift:[{file:'servo',gain:.24,rate:.95,at:0}],
});
// Respiration tant que le casque est porté : basse au repos, un peu plus présente et rapide après une course ou grièvement blessé.
export const BREATH=Object.freeze({calm:.05,first:.08,effort:.085,hurt:.1,outside:.5});
export function createHelmetSounds({context=()=>null,destination=()=>null,fetchFile=globalThis.fetch}={}){
  const buffers=new Map();let loading=null,bed=null,breath=null;
  function preload(){
    const ctx=context();if(!ctx||!fetchFile)return null;
    return loading??=Promise.allSettled(Object.entries(FILES).map(async([name,url])=>{
      const commun=sonPartage(ctx,url,fetchFile);if(commun){const b=await commun;if(b)buffers.set(name,b);return;}
      const r=await fetchFile(new URL(url,import.meta.url));
      if(r.ok)buffers.set(name,await ctx.decodeAudioData(await r.arrayBuffer()));
    }));
  }
  function voice(file,{gain=1,rate=1,at=0,low=0,loop=null}={}){
    const ctx=context(),buffer=buffers.get(file);if(!ctx||!buffer)return null;
    const src=ctx.createBufferSource(),g=ctx.createGain(),chain=[src];src.buffer=buffer;src.playbackRate.value=rate;g.gain.value=gain;
    if(low){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=low;chain.push(f);}
    chain.push(g);chain.forEach((n,i)=>n.connect(chain[i+1]||destination()||ctx.destination));
    if(loop){src.loop=true;src.loopStart=loop[0];src.loopEnd=loop[1];}
    src.onended=()=>chain.forEach(n=>n.disconnect());src.start(ctx.currentTime+at,loop?loop[0]:0);
    return {src,g,ctx};
  }
  const fade=(v,to,s)=>{if(!v)return;const t=v.ctx.currentTime;v.g.gain.cancelScheduledValues(t);v.g.gain.setValueAtTime(v.g.gain.value,t);v.g.gain.linearRampToValueAtTime(to,t+s);};
  const ready=()=>{const ctx=context();if(!ctx||ctx.state!=='running')return false;if(!buffers.size){void preload();return false;}return true;};
  return {
    preload,
    play(kind){if(!ready())return false;for(const s of SOUNDS[kind]||[])voice(s.file,s);return true;},
    // Deux respirations entendues de l'intérieur, jamais deux enregistrements à la fois : rappelée sans cesse, elle ne s'arrête plus.
    breathe(gain=BREATH.calm,rate=1){
      if(breath||!ready())return false;const v=voice('breath',{gain:.0001,rate});if(!v)return false;
      fade(v,gain,.3);
      breath=v;const end=v.src.onended;v.src.onended=()=>{end();if(breath===v)breath=null;};return true;
    },
    // Ventilation du casque, très basse : c'est son absence qu'on remarque en le retirant.
    air(on){
      if(on&&!bed&&ready()){bed=voice('vent',{gain:.0001,rate:.8,low:620,loop:[.25,9.25]});fade(bed,.05,.8);}
      else if(!on){for(const v of [bed,breath])if(v){fade(v,0,.18);v.src.stop(v.ctx.currentTime+.2);}bed=breath=null;}
    }
  };
}

const ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13.5C4 8 7.4 4 12 4s8 4 8 9.5V17l-3.2 3H7.2L4 17z"/><path class="pw-helmet-glass" d="M6.4 11.2h11.2l-.7 4.1-2.6 1.5H9.7l-2.6-1.5z"/></svg>';

// The HUD reads the real pause and health rectangles instead of assuming
// a screen size. Reflow only on appearance/resizes, not in the render loop.
export function helmetButtonPlacement(vitals,ammo,pause){
 if(!vitals?.width||!vitals.height||!pause?.width||!pause.height)return null;
 const width=pause.width,height=pause.height;
 const gap=ammo?.height?Math.max(8,pause.top-ammo.bottom):11;
 return {left:vitals.left+(vitals.width-width)/2,top:vitals.bottom+gap,width,height};
}
export function attachHelmetButtonLayout(doc,root,button){
 if(!root)return {refresh(){},dispose(){}};
 const win=doc.defaultView;
 button.dataset.pwHelmetDock='';
 let frame=0,dead=false,last='',observed=new Set();
 const observer=typeof win.ResizeObserver==='function'?new win.ResizeObserver(()=>refresh()):null;
 const health=()=>root.querySelector('.pw-hud-vitals,#vitals');
 const ammo=()=>root.querySelector('.pw-hud-arms');
 const pauses=()=>[...doc.querySelectorAll('.fracture-session-actions [data-session="pause"],#refuge-pause-slot button,#pause-button,#hud-pause-button,#pause')];
 const pause=()=>pauses().find(e=>{
  const r=e.getBoundingClientRect();return e.isConnected&&r.width>0&&r.height>0&&r.top>=0&&r.top<win.innerHeight*.55&&!e.closest('[hidden],dialog');
 });
 function observe(el){if(el&&!observed.has(el)){observed.add(el);observer?.observe(el);}}
 function paint(){
  frame=0;if(dead||button.hidden)return;
  const h=health(),a=ammo(),q=pause();[root,h,a,...pauses()].forEach(observe);
  const pos=helmetButtonPlacement(h?.getBoundingClientRect(),a?.getBoundingClientRect(),q?.getBoundingClientRect());
  if(!pos)return;
  const values=Object.fromEntries(Object.entries(pos).map(([k,v])=>[k,(Math.round(v*100)/100)+'px']));
  const key=JSON.stringify(values);
  if(last!==key){last=key;for(const [k,v] of Object.entries(values))button.style.setProperty('--pw-helmet-'+k,v);}
  // Very short landscape screens: reserve the stack so the companion
  // portrait remains separately tappable. Desktop's side-by-side HUD is untouched.
  const companion=root.querySelector('.pw-hud-companion');
  if(companion){const r=companion.getBoundingClientRect(),bottom=pos.top+pos.height+8;
   if(win.innerHeight<=550&&win.innerWidth>win.innerHeight&&r.width&&r.left<pos.left+pos.width&&r.right>pos.left&&r.top<bottom+1){
    const val=Math.round(bottom)+'px';if(root.style.getPropertyValue('--pw-helmet-stack-bottom')!==val)root.style.setProperty('--pw-helmet-stack-bottom',val);root.dataset.pwHelmetStack='';
   }else if(!root.hasAttribute('data-pw-helmet-stack')||win.innerHeight>550||win.innerWidth<=win.innerHeight){root.style.removeProperty('--pw-helmet-stack-bottom');delete root.dataset.pwHelmetStack;}
  }
 }
 function refresh(){if(!dead&&!frame)frame=win.requestAnimationFrame(paint);}
 win.addEventListener('resize',refresh);win.visualViewport?.addEventListener('resize',refresh);
 observe(root);observe(health());observe(ammo());pauses().forEach(observe);refresh();
 return {refresh,dispose(){dead=true;win.cancelAnimationFrame(frame);observer?.disconnect();win.removeEventListener('resize',refresh);win.visualViewport?.removeEventListener('resize',refresh);root.style.removeProperty('--pw-helmet-stack-bottom');delete root.dataset.pwHelmetStack;}};
}
export function createHelmetVisor({doc=document,hero='ghju',sounds=null,onChange=null,storage=storageOrNull(),dockRoot=null}={}){
  stylesheet(doc);const win=doc.defaultView;
  const root=doc.createElement('div');root.className='pw-visor';root.dataset.hero=heroOf(hero);root.dataset.state='off';root.dataset.style='shadow';root.hidden=true;root.setAttribute('aria-hidden','true');
  // De la vitre vers les yeux : la visière qui descend, la ligne d'allumage et les reflets passent DERRIÈRE le bord du casque.
  root.innerHTML='<div class="pw-visor-lid"><i class="pw-visor-pane"></i></div><i class="pw-visor-sweep"></i><i class="pw-visor-concave"></i><i class="pw-visor-fog"></i><div class="pw-visor-sheen"><i class="l"></i><i class="r"></i></div>'+
    '<div class="pw-visor-shell"><i class="pw-visor-depth"></i>'+shellArt('land')+'</div><div class="pw-visor-impact"><i class="l"></i><i class="r"></i><i class="t"></i><i class="b"></i></div>';
  const button=doc.createElement('button');button.type='button';button.id='pw-helmet-toggle';button.className='pw-helmet-toggle';button.dataset.hero=heroOf(hero);button.hidden=true;button.innerHTML=ICON+'<kbd aria-hidden="true">N</kbd>';
  doc.body.append(root,button);const layout=attachHelmetButtonLayout(doc,dockRoot,button);
  const sheen=root.querySelector('.pw-visor-sheen'),shell=root.querySelector('.pw-visor-shell'),edges=[...root.querySelectorAll('.pw-visor-impact i')];
  let worn=helmetWorn(hero,storage),shown=false,busy=false,run=0,disposed=false;const timers=new Set(),drift={x:0,y:0,glow:0,yaw:null,pitch:null},last={};
  const still=()=>!!win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const wait=ms=>new Promise(done=>{const t=win.setTimeout(()=>{timers.delete(t);done();},ms);timers.add(t);});
  const hud=name=>{for(const c of ['off','boot'])doc.body.classList.toggle('pw-visor-hud-'+c,c===name);};
  function label(){
    const text=worn?'Retirer le casque':'Mettre le casque';
    button.setAttribute('aria-label',text);button.title=text+' (N)';button.setAttribute('aria-pressed',String(worn));
  }
  function settle(){hud(null);root.dataset.state=worn?'on':'off';root.hidden=!shown||!worn;busy=false;button.disabled=false;if(root.hidden){recentre();root.classList.remove('pw-visor-breath');}ambience();}
  function recentre(){Object.assign(drift,{x:0,y:0,glow:0,yaw:null,pitch:null});paint();}
  // Buée au bas de la vitre, au rythme des premières respirations.
  let strain=0,silent=false;
  function fog(){sounds?.breathe?.(BREATH.first);if(still())return;root.classList.remove('pw-visor-breath');void root.offsetWidth;root.classList.add('pw-visor-breath');}
  function ambience(){sounds?.air?.(shown&&worn&&!busy&&!silent);}
  function cancel(){run++;for(const t of timers)win.clearTimeout(t);timers.clear();}
  async function lower(){
    const id=++run,T=HELMET_TIMING;busy=true;button.disabled=true;root.hidden=false;
    if(still()){root.dataset.state='on';sounds?.play('lock');await wait(160);if(id===run)settle();return;}
    root.dataset.state='lowering';hud('off');sounds?.play('glide');
    await wait(T.lower);if(id!==run)return;
    root.dataset.state='locked';sounds?.play('lock');
    await wait(T.lights);if(id!==run)return;
    root.dataset.state='boot';hud('boot');sounds?.play('boot');fog();
    await wait(T.boot);if(id===run)settle();
  }
  async function raise(){
    const id=++run,T=HELMET_TIMING;busy=true;button.disabled=true;root.hidden=false;
    if(still()){sounds?.play('unlock');await wait(160);if(id===run)settle();return;}
    root.dataset.state='unlocked';hud('off');sounds?.air?.(false);sounds?.play('unlock');
    await wait(T.unlock);if(id!==run)return;
    root.dataset.state='raising';sounds?.play('lift');
    await wait(T.raise);if(id===run)settle();
  }
  function setWorn(value){
    value=!!value;if(disposed||busy||value===worn)return false;
    worn=value;setHelmetRemoved(!worn);saveHelmetWorn(hero,worn,storage);label();onChange?.(worn);warm();
    if(shown)void(worn?lower():raise());
    // Vue extérieure : pas de visière à l'écran, seulement le bruit du verrou ou de la décompression.
    else{sounds?.play(worn?'lock':'unlock');settle();}
    return true;
  }
  // `shown` : une tenue est portée et la vue est à la première personne. `animate` rejoue l'enfilage (tenue prise ou rendue).
  function setShown(value,{animate=false}={}){
    value=!!value;if(disposed||value===shown)return;
    shown=value;cancel();
    if(animate&&worn){void(shown?lower():raise());return;}
    settle();
  }
  function paint(){
    const x=drift.x.toFixed(1),y=drift.y.toFixed(1),g=drift.glow.toFixed(2);
    if(last.x!==x||last.y!==y){
      last.x=x;last.y=y;const zero=!drift.x&&!drift.y;
      for(const el of doc.querySelectorAll('[data-pw-visor-hud]'))el.style.translate=zero?'':x+'px '+y+'px';
      shell.style.transform=zero?'':'translate3d('+(-drift.x*.4).toFixed(1)+'px,'+(-drift.y*.4).toFixed(1)+'px,0)';
      sheen.style.transform=zero?'':'translate3d('+(drift.x*7).toFixed(1)+'px,'+(drift.y*3).toFixed(1)+'px,0)';
    }
    if(last.g!==g){last.g=g;sheen.style.opacity=(.16+.84*drift.glow).toFixed(2);}
  }
  function update(dt,yaw,pitch){if(root.hidden||disposed)return;stepVisorDrift(drift,dt,yaw,pitch);if(still())drift.x=drift.y=0;paint();}
  // Coup reçu : une lueur sur le bord de la visière, du côté d'où il vient. 0 = devant (haut de l'écran), PI/2 = droite.
  function impact(hit){
    const s=!root.hidden&&hit?clamp(Number(hit.strength)||0,0,1):0,a=s?hit.angle:0;
    const key=s?a.toFixed(1)+s.toFixed(1):'';if(last.hit===key)return;last.hit=key;
    const sides=[-Math.sin(a),Math.sin(a),Math.cos(a),-Math.cos(a)];
    edges.forEach((el,i)=>{el.style.opacity=(s*clamp(sides[i],0,1)).toFixed(2);});
  }
  // Respiration continue, rappelée à chaque image ; en vue extérieure elle est deux fois plus basse et sans ventilation.
  // `quiet` coupe tout (pause, menu, page cachée).
  function exert(dt,{running=false,hurt=false,quiet=false}={}){
    if(quiet!==silent){silent=quiet;ambience();}
    if(disposed||silent||!worn||busy)return;
    if(shown)sounds?.air?.(true);
    strain=clamp(strain+dt*(running?1:-.5),0,6);const effort=strain>3;
    const started=sounds?.breathe?.((hurt?BREATH.hurt:effort?BREATH.effort:BREATH.calm)*(shown?1:BREATH.outside),hurt?1.12:effort?1.25:1);
    // La buée ne revient qu'à l'effort : au repos la vitre reste claire.
    if(started&&shown&&(hurt||effort)&&!still()){root.classList.remove('pw-visor-breath');void root.offsetWidth;root.classList.add('pw-visor-breath');}
  }
  let available=false,availabilityReason='';
  button.addEventListener('pointerdown',e=>e.stopPropagation());
  button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(available)setWorn(!worn);if(e.detail)button.blur();});
  const warm=()=>{if(!worn&&typeof window!=='undefined')void import('./hero-bare-head.js').then(m=>m.warmBareHead(heroOf(hero))).catch(()=>{});};
  label();setHelmetRemoved(!worn);warm();
  return {
    root,button,setShown,setWorn,update,impact,exert,toggle:()=>available&&setWorn(!worn),
    // Distinguish the persistent icon from whether its action is allowed.
    // The existing one-argument planque API continues to work.
    setAvailable(value,{visible=value,reason=''}={}){
      const next=!!value,show=!!visible,changed=button.hidden===show;
      available=next;if(changed){button.hidden=!show;if(show)layout.refresh();}
      const disabled=String(!available);if(button.getAttribute('aria-disabled')!==disabled)button.setAttribute('aria-disabled',disabled);
      if(availabilityReason!==reason||changed){availabilityReason=reason;
       const text=worn?'Retirer le casque':'Mettre le casque';
       button.title=available?text+' (N)':reason||text;
      }
    },
    setLevel(level){const s=visorStyle(level);if(root.dataset.style!==s)root.dataset.style=s;},
    get worn(){return worn;},get busy(){return busy;},get shown(){return shown;},get available(){return available;},
    dispose(){if(disposed)return;disposed=true;layout.dispose();cancel();setHelmetRemoved(false);sounds?.air?.(false);hud(null);recentre();root.remove();button.remove();}
  };
}
