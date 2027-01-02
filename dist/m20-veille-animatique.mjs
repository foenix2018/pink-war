// PINK WARS — La Dernière Veille, version complète Gold Master V4.
export const VEILLE_CUTS={"decision":[{"image":"console","seconds":11,"speaker":"LYLU","text":"Les hôpitaux, l’eau, l’électricité… Je les ai isolés. Mais dès que j’arrête, ORDRE reprend la main.","anchor":"center"},{"image":"schema","seconds":11,"speaker":"LYLU","text":"Aucun de mes essais ne tient. Un canal vide ne peut pas maintenir la séparation. Il faut une conscience capable de répondre."},{"image":"cara-dialogue","seconds":11,"speaker":"CARA","text":"Deux consciences indépendantes, libres de choisir. Et nous sommes les seules capables de tenir PINK de l’intérieur."},{"image":"schema","seconds":10,"speaker":"LYLU","text":"Vous devrez vous répartir dans les processus d’ORDRE. Vos souvenirs aussi. Je ne sais pas ce qu’il restera."},{"image":"ghju-close","seconds":7,"speaker":"GABY","text":"On le sait. Il n’existe aucune sauvegarde qui puisse nous faire renaître."},{"image":"ghju-dialogue","seconds":7,"speaker":"GHJU","text":"Non. On vient à peine de vous retrouver."},{"image":"bracelet-actuel","seconds":7,"speaker":"GABY","text":"Tu ne m’as jamais vraiment perdue."},{"image":"cara-dialogue","seconds":7,"speaker":"LYLU","text":"Il y a forcément une autre solution."},{"image":"cara-close","seconds":8,"speaker":"CARA","text":"Tu me dis ça depuis sept ans. Pas cette fois."},{"image":"reunion","seconds":8,"speaker":"CARA","text":"Ce n’est pas à toi de choisir pour nous. On veut que vous puissiez vivre dans un monde libre."},{"image":"souvenir","seconds":5,"speaker":"GABY","text":"Ce ne sont que nos souvenirs. Pas des copies de nous."},{"image":"bracelet","seconds":9,"speaker":"GABY","text":"Je me souviens de maman. Elle disait qu’on devait toujours veiller les uns sur les autres."},{"image":"cara-close","seconds":9,"speaker":"CARA","text":"C’est juste que cette fois… c’est à nous de veiller sur vous."},{"image":"bracelet-actuel","seconds":6,"speaker":"","text":"Gaby fredonne les deux premières notes.","motif":[1,2]},{"image":"reunion","seconds":6,"speaker":"","text":"Cara donne la troisième. GHJU ne trouve pas la force de répondre.","motif":[1,2,3]},{"image":"paume","seconds":8,"speaker":"","text":"LYLU chante la quatrième.","motif":[1,2,3,4]}],"veille":[{"image":"paume","seconds":8,"speaker":"","text":""},{"image":"transfert","seconds":10,"speaker":"","text":""},{"image":"transfert","seconds":6,"speaker":"","text":"AUTORITÉ HUMAINE RESTAURÉE.","white":true},{"image":"absence","seconds":7,"speaker":"GHJU","text":"Gabrielle ?"},{"image":"absence","seconds":6,"speaker":"LYLU","text":"Carla ?"},{"image":"absence","seconds":5,"speaker":"","text":""}]};
const base = new URL('./assets/films/derniere-veille/', import.meta.url);
const reduceMotion=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
export function createVeillePlayer(root=document.body) {
 let current=null;
 function start(key,after){
  if(current || !Object.hasOwn(VEILLE_CUTS,key) || !root) return false;
  const shots=VEILLE_CUTS[key],duration=shots.reduce((n,s)=>n+s.seconds,0),before=document.activeElement;
  const dialog=document.createElement('dialog'),frame=document.createElement('div'),image=document.createElement('img'),caption=document.createElement('div'),speaker=document.createElement('div'),line=document.createElement('div'),motif=document.createElement('div'),bar=document.createElement('div'),progress=document.createElement('progress'),style=document.createElement('style');
  const label=key==='decision'?'La Salle de Veille · Le choix':'La Dernière Veille';
  dialog.className='pw-veille-film';dialog.setAttribute('aria-label',label);
  style.textContent=`
.pw-veille-film{position:fixed;inset:0;box-sizing:border-box;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#030305;color:#fff;overflow:hidden;z-index:2147483640;font-family:system-ui,-apple-system,sans-serif}
.pw-veille-film::backdrop{background:#030305}
.pw-veille-film .pwvf-frame{position:absolute;inset:0;overflow:hidden;display:flex;align-items:center;justify-content:center}
.pw-veille-film img{width:100%;height:100%;object-fit:contain;min-width:0;min-height:0;display:block;will-change:transform;pointer-events:none}
.pw-veille-film .pwvf-caption{position:absolute;left:0;right:0;bottom:0;min-height:105px;box-sizing:border-box;padding:8px max(26px,env(safe-area-inset-right)) max(17px,env(safe-area-inset-bottom)) max(26px,env(safe-area-inset-left));background:linear-gradient(transparent,#030305e8 28%,#030305 100%);color:#faf7fd;text-align:center;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:4px;}
.pw-veille-film .pwvf-speaker{font-size:clamp(11px,1.8vw,15px);letter-spacing:.14em;font-weight:700;color:#b9c9de}
.pw-veille-film .pwvf-line{font-size:clamp(16px,2.4vw,25px);line-height:1.28;max-width:840px;font-weight:530;white-space:normal;text-wrap:pretty}
.pw-veille-film .pwvf-bar{position:absolute;top:max(6px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right));display:flex;gap:7px;z-index:2}
.pw-veille-film button{min-height:44px;padding:4px 13px;border:1px solid #87909b80;background:#111720df;color:#eff4fa;border-radius:22px;font:600 14px system-ui;cursor:pointer}
.pw-veille-film progress{position:absolute;bottom:0;left:0;width:100%;height:3px;appearance:none;border:0;background:#10121c;accent-color:#e0aacb;opacity:.65}
.pw-veille-film .pwvf-motif{display:flex;gap:14px;align-items:center;justify-content:center;min-height:22px;font:12px system-ui;color:#98a5b1}
.pw-veille-film .pwvf-motif i{display:block;width:9px;height:9px;opacity:.2;border-radius:50%;background:#c9cbd7;}
.pw-veille-film .pwvf-motif i[data-on="true"]{opacity:1;box-shadow:0 0 12px currentColor;}
@media (orientation:portrait){.pw-veille-film .pwvf-frame{inset:max(54px,env(safe-area-inset-top)) 0 42%;align-items:flex-end}.pw-veille-film img{height:auto;max-height:100%}.pw-veille-film .pwvf-caption{bottom:0;height:42%;background:#030305;justify-content:flex-start;padding:24px max(23px,env(safe-area-inset-right)) max(38px,env(safe-area-inset-bottom)) max(23px,env(safe-area-inset-left));}.pw-veille-film .pwvf-line{font-size:22px;line-height:1.38}.pw-veille-film .pwvf-speaker{font-size:14px}}
@media (prefers-reduced-motion:reduce){.pw-veille-film img{will-change:auto;transform:none!important}}
`;
  frame.className='pwvf-frame';image.alt='';image.decoding='async';image.draggable=false;frame.append(image);caption.className='pwvf-caption';caption.setAttribute('aria-live','polite');speaker.className='pwvf-speaker';line.className='pwvf-line';motif.className='pwvf-motif';motif.hidden=true;caption.append(speaker,line,motif);
  for(let i=0;i<4;i++){const node=document.createElement('i');node.style.color=node.style.background=i<2?'#f692cf':i===2?'#6fd5ff':'#ddedff';motif.append(node);}
  const btn=t=>{const b=document.createElement('button');b.type='button';b.textContent=t;return b;};const pause=btn('Pause'),skip=btn('Passer');skip.setAttribute('aria-label','Passer la séquence');bar.className='pwvf-bar';bar.append(pause,skip);
  progress.max=duration;progress.value=0;progress.setAttribute('aria-label','Progression de la séquence');
  dialog.append(style,frame,caption,bar,progress);root.append(dialog);
  const scope=new AbortController(),on=(el,n,fn,opt={})=>el.addEventListener(n,fn,{...opt,signal:scope.signal});
  let finished=false,suspended=false,raf=0,t=0,last=0,i=-1,from=0,imgKey='',imageReady=false,loadedAt=0,previous={skip:true,pause:true};
  const done=()=>{
   if(finished)return;finished=true;scope.abort();cancelAnimationFrame(raf);current=null;
   image.removeAttribute('src');try{dialog.close();}catch{}dialog.remove();if(before?.isConnected)try{before.focus({preventScroll:true});}catch{}after?.();
  };
  current={done};const hold=()=>{suspended=true;pause.textContent='Reprendre';};const play=()=>{suspended=false;last=0;pause.textContent='Pause';};const toggle=()=>suspended?play():hold();
  const onReady=()=>{imageReady=true;last=0;};on(image,'load',onReady);on(image,'error',onReady);
  function show(next){
   i=next;const cut=shots[i];if(cut.image!==imgKey){imageReady=false;loadedAt=performance.now();imgKey=cut.image;image.src=new URL(imgKey+'.webp',base).href;if(image.complete)onReady();}
   speaker.textContent=cut.speaker;line.textContent=cut.text;
   motif.style.display=cut.motif?'flex':'none';motif.setAttribute('aria-label',cut.motif?cut.motif.length+' notes de La Veillée':'');
   Array.from(motif.children).forEach((e,j)=>e.dataset.on=String(!!cut.motif?.includes(j+1)));
   frame.style.background=cut.white?'#abb5bf':'#030305';
   // Préchauffage HTTP uniquement, aucun second décodeur image permanent.
   const nextCut=shots.slice(i+1).find(n=>n.image!==cut.image);
   if(nextCut)fetch(new URL(nextCut.image+'.webp',base),{cache:'force-cache',signal:scope.signal}).catch(()=>{});
  }
  show(0);
  const poll=ms=>{
   if(finished)return;if(document.hidden&&!suspended)hold();
   if(!imageReady&&ms-loadedAt>8000){imageReady=true;last=0;}
   if(last&&imageReady&&!suspended&&!document.hidden)t+=Math.min(.1,(ms-last)/1000);
   last=ms;if(t>=duration){done();return;}
   if(t-from>=shots[i].seconds){from+=shots[i].seconds;show(i+1);}
   const cut=shots[i],p=Math.max(0,Math.min(1,(t-from)/cut.seconds)),ease=p*p*(3-2*p),dir=i%2===0?1:-1;
   if(!reduceMotion()){const zoom=1.018+.046*(dir===1?ease:1-ease);image.style.transform=`scale(${zoom}) translate(${dir*(ease-.5)*.8}%,${(ease-.5)*.5}%)`;}
   image.style.opacity=cut.white?String(Math.min(1,Math.max(0,1-p*1.35))):'1';
   progress.value=t;
   let pad=null;try{pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected);}catch{}
   const edge={skip:!!pad?.buttons?.[3]?.pressed,pause:!!pad?.buttons?.[9]?.pressed};
   if(edge.skip&&!previous.skip){done();return;}if(edge.pause&&!previous.pause)toggle();previous=edge;
   raf=requestAnimationFrame(poll);
  };
  on(pause,'click',toggle);on(skip,'click',done);on(window,'pagehide',done);on(document,'visibilitychange',()=>{if(document.hidden)hold();});
  on(dialog,'cancel',e=>{e.preventDefault();toggle();});
  on(window,'keydown',e=>{if(!current||e.key==='Tab')return;if((e.key==='Enter'||e.key===' ')&&(document.activeElement===pause||document.activeElement===skip))return;
   e.stopImmediatePropagation();e.preventDefault();if(e.repeat)return;if(e.code==='Escape'||e.code==='Space')toggle();if(e.code==='KeyS')done();},{capture:true});
  try{dialog.showModal();}catch{dialog.setAttribute('open','');}pause.focus({preventScroll:true});raf=requestAnimationFrame(poll);return true;
 }
 return {get active(){return !!current;},start,close(){current?.done();}};
}
// Applied to the actual packed N20 campaign bundle, after its existing compatibility patches.
// Le boss reste exclusivement joué. L'écoute précède la décision : l'animatique ne peut pas autoriser le transfert.
export function patchVeilleEntry(files){
 const key='v32-campaign-entry.mjs';let s=files[key];
 function one(a,b){if(s.split(a).length!==2)throw Error('N20 — point d’intégration manquant ou ambigu: '+a.slice(0,55));s=s.replace(a,b);}
 one('function active(){return running&&!paused&&!loading&&!film&&!filmOpening;}',`const veilleCinema=globalThis.__PW_M20_VEILLE_PLAYER__;
function active(){return running&&!paused&&!loading&&!film&&!filmOpening&&!veilleCinema?.active;}
function enterVeilleFilm(key){
 if(!campaign||!veilleCinema||!active())return false;
 const clear=()=>{press=aim=useQueued=jumpQueued=reloadQueued=meleeQueued=chargeQueued=crouchQueued=sprintTouch=false;keys.clear();touch?.reset();releaseReset();};
 clear();suitLock.clear();if(document.pointerLockElement)document.exitPointerLock();
 return veilleCinema.start(key,()=>{clear();last=0;syncRelease();});
}`);
 one('requestAnimationFrame(loop);syncRelease();','requestAnimationFrame(loop);if(veilleCinema?.active){last=ms;return;}syncRelease();');
 one("function sayNative(id){if(!campaign||!story)return 0;const lines=story.linesFor(id);", "function sayNative(id){if(!campaign||!story)return 0;if(id==='truth'&&enterVeilleFilm('decision')){transcript=[];spokenLeft=0;comms?.clear?.();return 0;}const lines=story.linesFor(id);");
 one('if(useQueued||ctrl.interact)mission.interact();','if(useQueued||ctrl.interact){mission.interact();if(veilleCinema?.active)return;}');
 const a="mission.update(dt,{releaseHeld:!document.hidden&&(releasePointer!==null||keys.has('KeyF')||ctrl.interactHeld)});";
 one(a,`const absenceBefore=mission.companionAbsent;${a}
   if(campaign&&!valley?.active&&!absenceBefore&&mission.companionAbsent&&enterVeilleFilm('veille'))return;`);
 return {...files,[key]:s};
}
