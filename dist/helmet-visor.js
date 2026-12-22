// Casque vu de l'intérieur (vue à la première personne) : mettre, porter, retirer.
// Uniquement visuel et sonore : aucune règle de jeu ici, ni points de vie, ni bouclier, ni information cachée au joueur.
// La surcouche ne contient que des dégradés déplacés par `transform` / `opacity` : ni flou d'arrière-plan plein écran, ni passe de rendu 3D.
// Elle se place SOUS le HUD et ne reçoit jamais le toucher.
export const HELMET_KEY='pink-wars-helmet-v1-';
export const HELMET_TIMING=Object.freeze({lower:620,lights:140,boot:560,unlock:130,raise:520});
const heroOf=id=>id==='lylu'?'lylu':'ghju';
const storageOrNull=()=>{try{return globalThis.localStorage??null;}catch{return null;}};
// Casque porté par défaut : c'est ainsi que les six tenues sont montrées depuis toujours.
export function helmetWorn(hero,storage=storageOrNull()){try{return storage?.getItem(HELMET_KEY+heroOf(hero))!=='0';}catch{return true;}}
export function saveHelmetWorn(hero,worn,storage=storageOrNull()){try{storage?.setItem(HELMET_KEY+heroOf(hero),worn?'1':'0');return !!storage;}catch{return false;}}
// Tenues 1 à 3 : casque Shadow fermé, rebords mats plus présents. Tenues 4 à 6 : verre plus fin à liseré coloré.
export const visorStyle=level=>Number(level)>=4?'glass':'shadow';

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
  const link=doc.createElement('link');link.rel='stylesheet';link.href=new URL('./helmet-visor.css?v=casque-1',import.meta.url).href;link.dataset.pwVisor='';doc.head.append(link);
}

// Sons : enregistrements CC0 déjà livrés avec le jeu (audio/cc0-mechanical/manifest.json). Silencieux si le son est coupé.
const SOUNDS=Object.freeze({
  glide:[{file:'servo-coupure',gain:.075,rate:1.25,at:0}],
  lock:[{file:'contact-ferme-a',gain:.3,rate:.92,at:0},{file:'contact-fin',gain:.2,rate:1.1,at:.075}],
  unlock:[{file:'contact-ferme-b',gain:.26,rate:1.08,at:0}],
});
export function createHelmetSounds({context=()=>null,destination=()=>null,fetchFile=globalThis.fetch}={}){
  const buffers=new Map();let loading=null;
  function preload(){
    const ctx=context();if(!ctx||!fetchFile)return null;
    return loading??=Promise.allSettled(['servo-coupure','contact-ferme-a','contact-ferme-b','contact-fin'].map(async name=>{
      const r=await fetchFile(new URL('./audio/cc0-mechanical/'+name+'.wav',import.meta.url));
      if(r.ok)buffers.set(name,await ctx.decodeAudioData(await r.arrayBuffer()));
    }));
  }
  function play(kind){
    const ctx=context();if(!ctx||ctx.state!=='running')return false;
    if(!buffers.size){void preload();return false;}
    for(const s of SOUNDS[kind]||[]){
      const buffer=buffers.get(s.file);if(!buffer)continue;
      const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=buffer;src.playbackRate.value=s.rate;g.gain.value=s.gain;
      src.connect(g);g.connect(destination()||ctx.destination);src.onended=()=>{src.disconnect();g.disconnect();};src.start(ctx.currentTime+s.at);
    }
    return true;
  }
  return {preload,play};
}

const ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13.5C4 8 7.4 4 12 4s8 4 8 9.5V17l-3.2 3H7.2L4 17z"/><path class="pw-helmet-glass" d="M6.4 11.2h11.2l-.7 4.1-2.6 1.5H9.7l-2.6-1.5z"/></svg>';

export function createHelmetVisor({doc=document,hero='ghju',sounds=null,onChange=null,storage=storageOrNull()}={}){
  stylesheet(doc);const win=doc.defaultView;
  const root=doc.createElement('div');root.className='pw-visor';root.dataset.hero=heroOf(hero);root.dataset.state='off';root.dataset.style='shadow';root.hidden=true;root.setAttribute('aria-hidden','true');
  root.innerHTML='<div class="pw-visor-shell"><i class="pw-visor-corner l"></i><i class="pw-visor-corner r"></i></div><div class="pw-visor-sheen"><i class="l"></i><i class="r"></i></div><div class="pw-visor-lid"><i class="pw-visor-pane"></i><i class="pw-visor-chin"></i></div><i class="pw-visor-sweep"></i>';
  const button=doc.createElement('button');button.type='button';button.id='pw-helmet-toggle';button.className='pw-helmet-toggle';button.dataset.hero=heroOf(hero);button.hidden=true;button.innerHTML=ICON+'<kbd aria-hidden="true">H</kbd>';
  doc.body.append(root,button);
  const sheen=root.querySelector('.pw-visor-sheen'),shell=root.querySelector('.pw-visor-shell');
  let worn=helmetWorn(hero,storage),shown=false,busy=false,run=0,disposed=false;const timers=new Set(),drift={x:0,y:0,glow:0,yaw:null,pitch:null},last={};
  const still=()=>!!win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const wait=ms=>new Promise(done=>{const t=win.setTimeout(()=>{timers.delete(t);done();},ms);timers.add(t);});
  const hud=name=>{for(const c of ['off','boot'])doc.body.classList.toggle('pw-visor-hud-'+c,c===name);};
  function label(){
    const text=worn?'Retirer le casque':'Mettre le casque';
    button.setAttribute('aria-label',text);button.title=text+' (H)';button.setAttribute('aria-pressed',String(worn));
  }
  function settle(){hud(null);root.dataset.state=worn?'on':'off';root.hidden=!shown||!worn;busy=false;button.disabled=false;if(root.hidden)recentre();}
  function recentre(){Object.assign(drift,{x:0,y:0,glow:0,yaw:null,pitch:null});paint();}
  function cancel(){run++;for(const t of timers)win.clearTimeout(t);timers.clear();}
  async function lower(){
    const id=++run,T=HELMET_TIMING;busy=true;button.disabled=true;root.hidden=false;
    if(still()){root.dataset.state='on';sounds?.play('lock');await wait(160);if(id===run)settle();return;}
    root.dataset.state='lowering';hud('off');sounds?.play('glide');
    await wait(T.lower);if(id!==run)return;
    root.dataset.state='locked';sounds?.play('lock');
    await wait(T.lights);if(id!==run)return;
    root.dataset.state='boot';hud('boot');
    await wait(T.boot);if(id===run)settle();
  }
  async function raise(){
    const id=++run,T=HELMET_TIMING;busy=true;button.disabled=true;root.hidden=false;
    if(still()){sounds?.play('unlock');await wait(160);if(id===run)settle();return;}
    root.dataset.state='unlocked';hud('off');sounds?.play('unlock');
    await wait(T.unlock);if(id!==run)return;
    root.dataset.state='raising';sounds?.play('glide');
    await wait(T.raise);if(id===run)settle();
  }
  function setWorn(value){
    value=!!value;if(disposed||busy||value===worn)return false;
    worn=value;saveHelmetWorn(hero,worn,storage);label();onChange?.(worn);
    if(shown)void(worn?lower():raise());else settle();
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
    if(last.g!==g){last.g=g;sheen.style.opacity=g;}
  }
  function update(dt,yaw,pitch){if(root.hidden||disposed)return;stepVisorDrift(drift,dt,yaw,pitch);if(still())drift.x=drift.y=0;paint();}
  let available=false;
  button.addEventListener('pointerdown',e=>e.stopPropagation());
  button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(available)setWorn(!worn);if(e.detail)button.blur();});
  label();
  return {
    root,button,setShown,setWorn,update,toggle:()=>available&&setWorn(!worn),
    // Le bouton n'apparaît que dans les moments prévus par la page (planque, passages calmes) ; la touche H suit la même règle.
    setAvailable(value){available=!!value;if(button.hidden===available)button.hidden=!available;},
    setLevel(level){const s=visorStyle(level);if(root.dataset.style!==s)root.dataset.style=s;},
    get worn(){return worn;},get busy(){return busy;},get shown(){return shown;},get available(){return available;},
    dispose(){if(disposed)return;disposed=true;cancel();hud(null);recentre();root.remove();button.remove();}
  };
}
