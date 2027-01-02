// PINK WARS — La Signature, montage Gold Master V4. Only two images decoded at a time.
// The movie owns no campaign state: opening requires the player's interrogation, returning to caller preserves every choice.
const title='La Signature · Le témoignage de Mara';
const shots=[{"name":"mara","start":0,"duration":10,"z1":1.025,"z2":1.075,"cx":0.4,"cy":0.42,"fx":0.095,"fy":0.34},{"name":"registre","start":10,"duration":9,"z1":1.05,"z2":1.13,"cx":0.56,"cy":0.52,"fx":0.57,"fy":0.03},{"name":"appel","start":19,"duration":13,"z1":1.01,"z2":1.09,"cx":0.42,"cy":0.38,"fx":0.07,"fy":0.29},{"name":"transfert","start":32,"duration":13,"z1":1.015,"z2":1.08,"cx":0.54,"cy":0.42,"fx":0.75,"fy":0.3},{"name":"registre","start":45,"duration":10,"z1":1.18,"z2":1.27,"cx":0.68,"cy":0.53,"fx":0.57,"fy":0.03},{"name":"ceinture","start":55,"duration":14,"z1":1.01,"z2":1.07,"cx":0.62,"cy":0.4,"fx":0.385,"fy":0.134},{"name":"ceinture","start":69,"duration":7,"z1":1.19,"z2":1.26,"cx":0.6,"cy":0.51,"fx":0.385,"fy":0.134},{"name":"depart","start":76,"duration":10,"z1":1.04,"z2":1.01,"cx":0.7,"cy":0.54,"fx":0.74,"fy":0.45},{"name":"surveillance","start":86,"duration":13,"z1":1.01,"z2":1.08,"cx":0.72,"cy":0.48,"fx":0.71,"fy":0.4},{"name":"mara","start":99,"duration":10,"z1":1.2,"z2":1.31,"cx":0.34,"cy":0.31,"fx":0.095,"fy":0.34},{"name":"hopital","start":109,"duration":14,"z1":1.02,"z2":1.085,"cx":0.64,"cy":0.5,"fx":0.84,"fy":0.16},{"name":"hopital","start":123,"duration":11,"z1":1.14,"z2":1.23,"cx":0.49,"cy":0.59,"fx":0.84,"fy":0.16},{"name":"registre","start":134,"duration":12,"z1":1.02,"z2":1.07,"cx":0.6,"cy":0.48,"fx":0.57,"fy":0.03},{"name":"mara","start":146,"duration":13,"z1":1.05,"z2":1.12,"cx":0.39,"cy":0.45,"fx":0.095,"fy":0.34},{"name":"mara","start":159,"duration":14,"z1":1.2,"z2":1.27,"cx":0.35,"cy":0.32,"fx":0.095,"fy":0.34}];
const cues=[[1,5.5,"MARA — Oui. C’est ma signature."],[6,9.5,"Mais ce jour-là, je ne travaillais pas pour ORDRE."],[10.4,18.2,"MARA — Je connaissais votre père. Il avait confiance en moi. Mais je n’avais pas le droit de déplacer des patients sans trace."],[20,25,"MARA — Votre père m’a appelée la veille. Il ne voulait aucune trace sur le réseau."],[26,31.4,"LE PÈRE — C’est moi. J’ai un service à te demander. Cette nuit."],[32.7,38.6,"MARA — Il voulait conduire les petites du pavillon des enfants à son laboratoire, isolé du réseau."],[39.2,44.5,"MARA — Il disait que là-bas, ORDRE ne pourrait pas les suivre. Je lui ai fait confiance."],[45.6,49.4,"17 NOVEMBRE 2089 — Les Tilleuls."],[49.9,54.7,"MARA — J’ai signé pour Gabrielle et Carla, sur papier, hors du registre général."],[55.8,60.4,"MARA — Vos parents montaient avec elles. Je leur ai attaché leur ceinture."],[60.9,64.7,"CARLA — Ils vont être fâchés, GHJU et LYLU ?"],[65.3,68.2,"MARA — Restez ensemble, les filles."],[77,84.9,"MARA — Elles sont parties toutes les deux avec vos parents. Je pensais les avoir soustraites à la surveillance."],[86.8,92.7,"MARA — ORDRE avait découvert le transfert. Puis le véhicule a cessé de répondre."],[93.2,98.4,"MARA — Je n’ai jamais su ce qui leur était arrivé à l’entrée du laboratoire."],[100,105.8,"MARA — Vous croyez que je les ai livrées. Pendant sept ans, je me suis demandé la même chose."],[106.2,108.3,"— Alors pourquoi être restée ?"],[109.9,115.6,"MARA — Après la Chute, les hôpitaux n’avaient plus de courant. Mon fils était malade."],[116.1,122.3,"MARA — ORDRE a repris le contrôle des soins. Pour qu’il continue à être traité, j’ai dû accepter ses ordres."],[123.7,128.6,"MARA — Chaque matin, je me disais que je le faisais pour le garder en vie."],[129.1,133.5,"MARA — Mais c’étaient bien mes signatures. Pas celles d’une machine."],[134.8,140,"MARA — J’ai gardé mes décisions sur papier. ORDRE peut effacer ses archives, pas celles-ci."],[140.6,145.3,"MARA — AEGIS peut maintenant prévenir les familles. Je dois vous aider."],[146.8,152.3,"MARA — En partant, je risque les soins de mon fils. Je sais ce que ça nous coûte."],[152.9,158.4,"MARA — Prenez le registre. J’irai témoigner. Je ne vous demande pas de me pardonner."],[160,165.5,"MARA — Je croyais qu’il les mettait à l’abri."],[167,170.9,"MARA — Je n’en suis plus sûre."]];
const total=shots.at(-1).start+shots.at(-1).duration;
const file=(name)=>new URL('./media/story/i2/'+name+'.webp',import.meta.url).href;
let current=null;
export const isSignatureFilmOpen=()=>current!==null;
export function playSignatureFilm({done=()=>{},src}={}){
 if(current)return false;
 const film=document.createElement('dialog'),button=(label)=>Object.assign(document.createElement('button'),{type:'button',textContent:label});film.className='pw-signature-memory';film.setAttribute('aria-label',title);
 const style=document.createElement('style');style.textContent=`
 .pw-signature-memory[open]{box-sizing:border-box;position:fixed;inset:0;margin:0;border:0;padding:0;width:100vw;max-width:none;height:100dvh;max-height:none;overflow:hidden;background:#05090b;color:#f4f0e9;display:grid;place-items:center;isolation:isolate;font-family:system-ui,-apple-system,sans-serif}
 .pw-signature-memory::backdrop{background:#05090b}
 .pw-signature-memory .sig-stage{position:absolute;inset:auto;width:min(100vw,177.778dvh);height:min(56.25vw,100dvh);overflow:hidden;background:#05090b;isolation:isolate}
 .pw-signature-memory .sig-still{display:block;width:100%;height:100%;object-fit:contain;will-change:transform;position:absolute;inset:0}
 .pw-signature-memory .sig-flare{position:absolute;pointer-events:none;width:38%;height:4%;transform:translate(-50%,-50%);background:radial-gradient(ellipse at center,rgba(255,209,155,.5),rgba(214,157,116,.06) 26%,transparent 73%);mix-blend-mode:screen;opacity:.5}
 .pw-signature-memory .sig-caption{pointer-events:none;position:absolute;inset:auto max(6%,env(safe-area-inset-right)) max(8%,env(safe-area-inset-bottom)) max(6%,env(safe-area-inset-left));text-align:center;line-height:1.35;font-size:clamp(16px,2.1vw,30px);color:#fffcf6;letter-spacing:0;font-weight:550;text-shadow:0 2px 6px #000}.sig-caption span:not(:empty){box-decoration-break:clone;-webkit-box-decoration-break:clone;background:#081015e8;border-radius:.2em;padding:.1em .45em}
 .pw-signature-memory .sig-tools{position:absolute;display:flex;gap:.45rem;right:max(12px,env(safe-area-inset-right));top:max(9px,env(safe-area-inset-top))}
 .pw-signature-memory button{font:550 14px system-ui;min-height:44px;min-width:44px;color:#fff4e8;border:1px solid #aeb8bf6b;border-radius:22px;background:#081119df;padding:.4rem .8rem;cursor:pointer}.pw-signature-memory button:focus-visible{outline:2px solid #ecd49a;outline-offset:2px}.pw-signature-memory .sig-hint{position:absolute;top:17%;margin:0;color:#d9dedb;text-align:center;max-width:85%;font-size:14px}
 .pw-signature-memory .sig-progress{position:absolute;bottom:max(4px,env(safe-area-inset-bottom));left:15%;width:70%;height:2px;border-radius:3px;background:#e6d5bd30}.sig-progress>i{background:#e5cc98;display:block;width:0;height:100%;border-radius:3px}
 @media(orientation:portrait){.pw-signature-memory .sig-caption{bottom:auto;top:calc(50% + 28.125vw + 1.15rem);font-size:clamp(16px,4.7vw,23px);inset-inline:6%}}
 `;
 const stage=document.createElement('div');stage.className='sig-stage';
 const cap=document.createElement('div'),line=document.createElement('span');cap.className='sig-caption';cap.append(line);
 const controls=document.createElement('div');controls.className='sig-tools';const toggle=button('Pause'),skip=button('Passer');skip.setAttribute('aria-label','Passer la séquence');controls.append(toggle,skip);
 const hint=document.createElement('p');hint.className='sig-hint';hint.setAttribute('role','status');
 const progress=document.createElement('div'),fill=document.createElement('i');progress.className='sig-progress';progress.append(fill);
 film.append(style,stage,cap,controls,hint,progress);
 const flare=document.createElement('div');flare.className='sig-flare';stage.append(flare);
 document.body.append(film);current=film;
 let closed=false,raf=0,elapsed=0,last=null,lastPad=null,state='playing',idx=-1,ready=false,still=null,next=null,serial=0;
 const clean=new AbortController(),on=(el,event,handler,opts={})=>el.addEventListener(event,handler,{...opts,signal:clean.signal});
 const finish=(reason)=>{if(closed)return;closed=true;cancelAnimationFrame(raf);clean.abort();current=null;serial++;if(film.open)film.close();film.remove();still?.remove();still=null;next=null;done(reason)};
 const pause=()=>{state='paused';last=null;toggle.textContent='Reprendre'};
 const resume=()=>{state='playing';last=null;toggle.textContent='Pause'};
 const toggleVideo=()=>{state==='paused'?resume():pause()};
 const loadImage=(name,url)=>{const image=new Image();image.decoding='async';image.className='sig-still';image.alt='';const promise=new Promise(resolve=>{image.onload=()=>resolve(true);image.onerror=()=>resolve(false)});image.src=url||file(name);return {name,image,promise}};
 const switchShot=(i)=>{
   idx=i;ready=false;last=null;const shot=shots[i],token=++serial;
   hint.textContent='Chargement du souvenir…';
   const candidate=(next?.name===shot.name?next:loadImage(shot.name,i===0?src:undefined));next=null;
   // Images are loaded before advancing story time. In case of an asset error, subtitles still carry the whole testimony.
   const timeout=new Promise(r=>setTimeout(()=>r(false),8000));
   Promise.race([candidate.promise,timeout]).then(ok=>{
    if(closed||token!==serial)return;if(still){still.remove();still=null}
    if(ok){still=candidate.image;stage.insertBefore(still,flare);still.style.transformOrigin=`${shot.cx*100}% ${shot.cy*100}%`;}
    flare.style.left=`${shot.fx*100}%`;flare.style.top=`${shot.fy*100}%`;flare.style.display=ok?'block':'none';
    ready=true;last=null;hint.textContent=ok?'':'Image momentanément indisponible. Le témoignage continue.';
    if(shots[i+1])next=loadImage(shots[i+1].name);
   });
 };
 function watch(now){
   if(closed)return;
   if(!document.hidden){let p;try{p=[...(navigator.getGamepads?.()||[])].find(Boolean)}catch{}if(p){const a=[0,1,3,9].map(n=>!!p.buttons[n]?.pressed);if(lastPad){if(a[1]&&!lastPad[1])return finish('skip');if(a[3]&&!lastPad[3]||a[2]&&!lastPad[2])toggleVideo();if(a[0]&&!lastPad[0]){document.activeElement===skip?finish('skip'):toggleVideo();if(closed)return}}lastPad=a}else lastPad=null}
   if(last!==null&&state==='playing'&&ready&&!document.hidden)elapsed+=Math.min(.1,Math.max(0,(now-last)/1000));
   last=now;
   if(elapsed>=total)return finish('ended');
   const i=Math.max(0,shots.findIndex(s=>elapsed>=s.start&&elapsed<s.start+s.duration));
   if(i!==idx){switchShot(i)}
   if(ready&&still){const s=shots[idx],b=Math.min(1,Math.max(0,(elapsed-s.start)/s.duration)),e=b*b*(3-2*b);still.style.transform=`scale(${s.z1+(s.z2-s.z1)*e})`;flare.style.opacity=String(.40+.09*Math.sin(b*Math.PI));}
   // Caption starts only when its shot is ready. Holding a missing image does not consume any reading time.
   line.textContent=ready?(cues.find(c=>elapsed>=c[0]&&elapsed<c[1])||[])[2]||'':'';
   fill.style.width=`${100*elapsed/total}%`;
   raf=requestAnimationFrame(watch);
 }
 on(toggle,'click',toggleVideo);on(skip,'click',()=>finish('skip'));
 on(film,'cancel',e=>{e.preventDefault();toggleVideo()});on(window,'keydown',e=>{if(!['Space','Escape','KeyF','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))return;e.stopImmediatePropagation();e.preventDefault();if(e.repeat)return;if(['Escape','Space'].includes(e.code))toggleVideo();else if(e.code.startsWith('Arrow'))(document.activeElement===skip?toggle:skip).focus();},{capture:true});
 on(document,'visibilitychange',()=>{if(document.hidden)pause()});on(window,'pagehide',pause);on(window,'blur',pause);
 try{film.showModal()}catch{film.remove();current=null;clean.abort();done('unavailable');return false}
 toggle.focus({preventScroll:true});raf=requestAnimationFrame(watch);return true;
}
