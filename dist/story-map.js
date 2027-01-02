// Menu Histoire : carte aérienne tactique. Balayage gauche/droite = chapitre, haut/bas = zone.
// Le plan de chaque chapitre est dessiné en SVG depuis les données de niveau (story-map-data.js).
import {CONTRE_ATTAQUE_KEY} from './i3-recit.js';
import {lireI3} from './i3-save.js';
import {STORY_ACTS} from './story-map-data.js';
import {creatorEnabled} from './creator-mode.js';
import {buildCards,cardIndexForAct,cardIndexForMode,clamp,dotState,chapterStateOf,projector,cameraFor,swipeIntent,wheelIntent,keyIntent,step,defaultZone,isStartable,pad2,summary,readStoryMode,writeStoryMode,normalizeStoryMode,nextStoryChapter,storyStatus,replayStatus,storyCardIndex,storyResume,actOf} from './story-map-model.js?v=interludes-123-1-prequel-jouable-prison-cote-3';

const NS='http://www.w3.org/2000/svg';
const STATE_LABEL={completed:'Terminé',checkpoint:'Checkpoint sauvegardé',unplayed:'Non parcouru'};
const el=(tag,attrs={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(k==='class')n.className=v;else if(k==='text')n.textContent=v;else n.setAttribute(k,v);}for(const c of kids)if(c)n.append(c);return n;};
const sv=(tag,attrs={})=>{const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n;};
const reduced=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches;}catch{return false;}};
const MEMORY='pink-wars-story-map-v1';
const storage=()=>{try{return globalThis.localStorage;}catch{return null;}};
const PLAY_LOCK={done:'CHAPITRE TERMINÉ · À REJOUER VIA « REJOUER UN NIVEAU »'};

/**
 * @param {HTMLElement} root section #story-map
 * @param {{progress:()=>object,save:(level:number)=>object|null,onPlay:(choice)=>void,onPrequel:()=>void,onEpilogue:()=>void,onBack:()=>void,startMode:()=>string,onMode?:(mode:'story'|'replay')=>void,storage?:Storage}} api
 * Deux modes : « Histoire » (la suite logique du scénario est imposée : un seul chapitre jouable, repris à son point de contrôle)
 * et « Rejouer un niveau » (tous les chapitres et toutes les zones au choix).
 */
export function createStoryMap(root,api){
 const cards=buildCards(api.maps,{interlude:typeof api.onInterlude==='function',signature:typeof api.onSignature==='function',counterattack:typeof api.onCounterattack==='function',prison:typeof api.onPrison==='function'});
 const interludes=cards.map((card,idx)=>({card,idx})).filter(({card})=>card.kind==='interlude');
 const store=()=>api.storage||storage(),maps=()=>api.maps;
 let storyMode=readStoryMode(store());
 const creator=()=>creatorEnabled(store()),replayLocked=c=>replayStatus(c,progressNow(),{creator:creator()})==='unplayed';
 let pos={card:0,zone:0},cam={s:1,tx:0,ty:0},anim=0,overview=false,project=null,dotNodes=[],worldNode=null,routeNode=null,ghost=null,rectNodes=[];
 const memory=()=>{try{return JSON.parse(localStorage.getItem(MEMORY)||'{}');}catch{return {};}};
 const remember=()=>{try{localStorage.setItem(MEMORY,JSON.stringify({key:cards[pos.card].key}));}catch{}};

 // ───────── Structure
 const modes=el('div',{class:'sm-modes',role:'group','aria-label':'Mode de jeu'}),modeNote=el('p',{class:'sm-mode-note'});
 const modeButtons=Object.fromEntries([['story','HISTOIRE'],['replay','REJOUER UN NIVEAU']].map(([k,t])=>{const b=el('button',{class:'sm-mode',type:'button','data-mode-id':k,text:t});b.addEventListener('click',()=>setMode(k));modes.append(b);return [k,b];}));
 const crumbs=el('nav',{class:'sm-crumbs','aria-label':'Actes de l’histoire'});
 const ticks=el('div',{class:'sm-ticks',role:'presentation'});
 const head=el('header',{class:'sm-head'});
 const kicker=el('span',{class:'sm-kicker'}),title=el('h2',{class:'sm-title'}),sub=el('p',{class:'sm-sub'}),badge=el('span',{class:'sm-badge'});
 head.append(el('div',{class:'sm-head-text'},kicker,title,sub),badge);
 const stage=el('div',{class:'sm-stage',tabindex:'0',role:'application','aria-roledescription':'carte tactique','aria-label':'Carte de l’histoire. Flèches gauche et droite : chapitre. Flèches haut et bas : zone. Entrée : jouer.'});
 const view=el('div',{class:'sm-view'});stage.append(view);
 const nav=(cls,label,intent,glyph)=>{const b=el('button',{class:'sm-nav '+cls,type:'button','aria-label':label,text:glyph});b.addEventListener('click',()=>go(intent));return b;};
 stage.append(nav('sm-left','Chapitre précédent','chapter-prev','‹'),nav('sm-right','Chapitre suivant','chapter-next','›'),nav('sm-up','Zone suivante','zone-next','▴'),nav('sm-down','Zone précédente','zone-prev','▾'));
 const hud=el('div',{class:'sm-hud','aria-hidden':'true'});stage.append(hud);
 const overBtn=el('button',{class:'sm-overview',type:'button','aria-pressed':'false',text:'ENSEMBLE'});stage.append(overBtn);
 const card=el('div',{class:'sm-zone',role:'group','aria-label':'Zone choisie'});
 const zIndex=el('span',{class:'sm-zone-index'}),zName=el('strong',{class:'sm-zone-name'}),zGoal=el('p',{class:'sm-zone-goal'}),zHint=el('p',{class:'sm-zone-hint'}),zNote=el('p',{class:'sm-zone-note'});
 const play=el('button',{class:'sm-play',type:'button'});
 const variant=el('button',{class:'sm-play sm-play-variant',type:'button',text:api.variantLabel||'JOUER LE 3 BIS'});variant.hidden=true;
 variant.addEventListener('click',()=>api.onVariant?.(3));
 card.append(el('div',{class:'sm-zone-row'},zIndex,zName),zGoal,zHint,zNote,play,variant);
 const legend=el('ul',{class:'pw-chapter-legend sm-legend','aria-label':'États des zones'});
 for(const [k,t] of Object.entries(STATE_LABEL))legend.append(el('li',{'data-chapter-state':k,text:t}));
 const tip=el('p',{class:'sm-tip',text:'Glisser ← → : chapitre · ↑ ↓ : zone · toucher le point : choisir'});
 const back=el('button',{id:'story-back',class:'sm-back',type:'button',text:'← RETOUR ACCUEIL'});
 const live=el('p',{class:'sm-live',role:'status','aria-live':'polite'});
 root.replaceChildren(modes,modeNote,crumbs,ticks,head,stage,card,legend,tip,back,live);
 back.addEventListener('click',()=>api.onBack());

 // ───────── Fil d'Ariane : préquel · actes I–V · Épilogue, et une graduation de 20 chapitres
 const crumbButtons=[];
 const crumb=(label,aria,idx,cls='')=>{const b=el('button',{class:'sm-crumb '+cls,type:'button','aria-label':aria,text:label});b.addEventListener('click',()=>jump(idx,0));crumbs.append(b);crumbButtons.push({b,idx});return b;};
 crumb('PRÉQUEL','Préquel — le jour de la chute',0,'sm-crumb-side');
 for(const act of STORY_ACTS)crumb(['I','II','III','IV','V'][act.n-1],act.title,cardIndexForAct(cards,act.n));
 crumb('ÉPILOGUE','Épilogue — Le Premier Matin',cards.length-1,'sm-crumb-side');
 const tickNodes=new Map();
 const specialTicks=new Map();
 for(const act of STORY_ACTS){
  const g=el('div',{class:'sm-tick-group'});
  for(const n of act.chapters){const t=el('button',{class:'sm-tick',type:'button','aria-label':'Chapitre '+pad2(n),'data-n':String(n)});t.addEventListener('click',()=>jump(cards.findIndex(c=>c.kind==='map'&&c.map.n===n),null));g.append(t);tickNodes.set(n,t);
   for(const {card:c,idx} of interludes.filter(({card})=>card.after===n)){
    const label=(c.key==='prix-du-choix'?'Interlude':'Interlude '+c.number)+' · '+c.title;
    const t=el('button',{class:'sm-tick sm-tick-interlude',type:'button','data-n':c.number===1?'interlude':'i'+c.number,'aria-label':label,title:label});
    t.addEventListener('click',()=>jump(idx,0));g.append(t);specialTicks.set(c.key,t);
   }
  }
  ticks.append(g);
 }

 // ───────── Lecture de l'état
 const hero=()=>api.hero?.()||'ghju';
 function stateInfo(c){
  if(c.kind!=='map')return {chapterState:'unplayed',save:null};
  const progress=api.progress?.()||{},chapterState=chapterStateOf(progress,c.map.n);
  return {chapterState,save:api.save?.(c.map.n)||null};
 }

 const progressNow=()=>api.progress?.()||{};
 const inStory=()=>storyMode==='story';
 const pendingBeat=()=>inStory()?api.pendingBeat?.():null;
 const pendingInterlude=()=>{const b=pendingBeat();return b&&b.key!=='creuset'&&cards.some(c=>c.key===b.key)?b:null;};
 const storyIndex=()=>{const b=pendingInterlude();return b?cardIndexForMode(cards,b.key):storyCardIndex(cards,progressNow(),maps());};
 const statusOf=c=>{if(!inStory())return 'free';const b=pendingInterlude();
  if(c.kind==='map'&&c.map.n===b?.before)return 'locked';
  return storyStatus(c,progressNow(),maps());};
 const interludeLocked=c=>inStory()&&c.kind==='interlude'&&!!api.pendingBeat&&pendingInterlude()?.key!==c.key;
 const nextChapter=()=>nextStoryChapter(progressNow(),maps());

 // ───────── Dessin d'un plan
 function drawMap(c,info){
  const map=c.map,P=project=projector(map);
  const svg=sv('svg',{class:'sm-svg',viewBox:`0 0 ${P.W} ${P.H}`,preserveAspectRatio:'xMidYMid meet',role:'img','aria-label':`Plan du chapitre ${pad2(map.n)} — ${map.t}`});
  const defs=sv('defs');
  const grad=sv('linearGradient',{id:'sm-route',x1:'0',y1:'1',x2:'0',y2:'0'});
  grad.append(sv('stop',{offset:'0','stop-color':'var(--sm-a)'}),sv('stop',{offset:'1','stop-color':'var(--sm-b)'}));
  defs.append(grad);svg.append(defs);
  const world=worldNode=sv('g',{class:'sm-world'});
  // Image aérienne du niveau (tools/build-story-map-images.mjs) : même emprise que le plan, points posés dessus.
  if(map.photo!==false){
  const photo=sv('image',{href:`art/story-map/chapter-${pad2(map.n)}.webp?v=photo-20261206`,x:0,y:0,width:P.W,height:P.H,preserveAspectRatio:'none',class:'sm-photo'});
  svg.classList.add('has-photo');
  photo.addEventListener('error',()=>{svg.classList.remove('has-photo');photo.remove();});
  world.append(photo);
  }
  rectNodes=[];
  // Quadrillage tous les 20 m (repère du terrain).
  const grid=sv('g',{class:'sm-grid'});
  const gx0=Math.floor(map.b[0]/20)*20,gz0=Math.floor(map.b[1]/20)*20;
  for(let x=gx0;x<=map.b[2]+20;x+=20)grid.append(sv('line',{x1:P.X(x),y1:0,x2:P.X(x),y2:P.H,class:x%100===0?'major':''}));
  for(let z=gz0;z<=map.b[3]+20;z+=20)grid.append(sv('line',{x1:0,y1:P.Y(z),x2:P.W,y2:P.Y(z),class:z%100===0?'major':''}));
  world.append(grid);
  const order={b:0,a:1,r:2,f:3,l:4};
  for(const r of [...map.r].sort((a,b)=>order[a[4]]-order[b[4]])){
   const x=P.X(r[0]),y=P.Y(r[3]),w=P.X(r[2])-x,h=P.Y(r[1])-y;
   const node=sv('rect',{x,y,width:w,height:h,rx:r[4]==='l'?2:6,class:'sm-rect sm-'+r[4]});node.__r=r;rectNodes.push(node);world.append(node);
  }
  for(const p of map.p){const pts=[];for(let i=0;i<p.length;i+=2)pts.push(`${P.X(p[i]).toFixed(1)},${P.Y(p[i+1]).toFixed(1)}`);world.append(sv('polyline',{points:pts.join(' '),class:'sm-trail'}));}
  // Itinéraire du chapitre : de zone en zone, du bas (départ) vers le haut.
  const pts=map.d.map(d=>`${P.X(d.x).toFixed(1)},${P.Y(d.z).toFixed(1)}`).join(' ');
  routeNode=sv('polyline',{points:pts,class:'sm-route'});world.append(routeNode);
  svg.append(world);
  ghost=sv('g',{class:'sm-dots'});dotNodes=[];
  map.d.forEach((d,i)=>{
   const g=sv('g',{class:'sm-dot',tabindex:'-1',role:'button','aria-label':`Zone ${i+1} : ${d.n}`});
   g.append(sv('circle',{r:30,class:'sm-dot-halo'}),sv('circle',{r:15,class:'sm-dot-core'}),sv('text',{class:'sm-dot-num','text-anchor':'middle',y:5}));
   g.lastChild.textContent=String(i+1);
   const label=sv('text',{class:'sm-dot-label',y:-26,'text-anchor':'middle'});label.textContent=d.n;g.append(label);
   g.addEventListener('click',e=>{e.stopPropagation();if(pos.zone===i)confirm();else select(i);});
   ghost.append(g);dotNodes.push(g);
  });
  svg.append(ghost);
  // Rose des vents et échelle.
  const compass=sv('g',{class:'sm-compass',transform:`translate(${P.W-58} 62)`});
  compass.append(sv('circle',{r:22,class:'sm-compass-ring'}),sv('path',{d:'M0 -17 L6 4 L0 0 L-6 4 Z',class:'sm-compass-needle'}));
  const n=sv('text',{y:-27,'text-anchor':'middle',class:'sm-compass-n'});n.textContent='N';compass.append(n);svg.append(compass);
  const bar=sv('g',{class:'sm-scale',transform:`translate(${P.pad} ${P.H-30})`});
  bar.append(sv('line',{x1:0,y1:0,x2:P.k*50,y2:0}),sv('line',{x1:0,y1:-6,x2:0,y2:6}),sv('line',{x1:P.k*50,y1:-6,x2:P.k*50,y2:6}));
  const st=sv('text',{x:P.k*50+10,y:5});st.textContent='50 m';bar.append(st);svg.append(bar);
  return svg;
 }
 function drawSpecial(c){
  project=null;dotNodes=[];worldNode=null;ghost=null;
  const svg=sv('svg',{class:'sm-svg sm-special',viewBox:'0 0 600 400',preserveAspectRatio:'xMidYMid meet',role:'img','aria-label':c.title});
  const g=sv('g',{class:'sm-grid'});for(let i=0;i<=600;i+=30)g.append(sv('line',{x1:i,y1:0,x2:i,y2:400}));for(let j=0;j<=400;j+=30)g.append(sv('line',{x1:0,y1:j,x2:600,y2:j}));svg.append(g);
  if(c.key===CONTRE_ATTAQUE_KEY)return el('div',{class:'sm-interlude-scene sm-contre-attaque'},el('img',{src:'./assets/vallee/contre-attaque.webp',alt:'',loading:'lazy',decoding:'async'}),el('span',{class:'sm-interlude-place',text:'REFUGE AEGIS · SOMMET'}));
  if(c.key==='prix-du-choix')return el('div',{class:'sm-interlude-scene'},el('img',{src:'./assets/prison-b/carte.webp',alt:'La prison de la frontière de Vesper, de nuit',loading:'lazy',decoding:'async'}),el('span',{class:'sm-interlude-place',text:'VESPER · PRISON DE LA FRONTIÈRE'}));
  if(c.key==='signature')return el('div',{class:'sm-interlude-scene sm-signature'},el('span',{class:'sm-interlude-place',text:'VESPER · TRI POSTAL'}));
  if(c.kind==='interlude'){
   return el('div',{class:'sm-interlude-scene'},el('img',{src:'./art/story-map/interlude-sables.webp',alt:'Le désert des Sables muets, aperçu du jeu'}),el('span',{class:'sm-interlude-place',text:'DÉSERT · SECTEUR ZÉRO'}));
  }
  if(c.kind==='prequel'){
   svg.append(sv('rect',{x:112,y:68,width:376,height:226,rx:14,class:'sm-rect sm-a'}),sv('path',{d:'M274 124 L364 181 L274 238 Z',fill:'currentColor'}));
   const stamp=sv('text',{x:300,y:350,'text-anchor':'middle',class:'sm-special-title'});stamp.textContent='LE JOUR DE LA CHUTE';svg.append(stamp);
  }else if(c.kind==='epilogue'){
   const photo=sv('image',{href:'./assets/cc0-m20-env/vesper-aurore.webp',x:70,y:54,width:460,height:258,preserveAspectRatio:'xMidYMid slice'});
   svg.append(sv('rect',{x:69,y:53,width:462,height:260,rx:14,class:'sm-rect sm-a'}),photo,sv('circle',{cx:300,cy:183,r:43,fill:'#101322','fill-opacity':'.82'}),sv('path',{d:'M289 159 L327 183 L289 207 Z',fill:'currentColor'}));
   const stamp=sv('text',{x:300,y:354,'text-anchor':'middle',class:'sm-special-title'});stamp.textContent='LE PREMIER MATIN';svg.append(stamp);
  }
  return svg;
 }

 // ───────── Caméra
 function applyCamera(){
  if(!project||!worldNode)return;
  worldNode.setAttribute('transform',`translate(${cam.tx.toFixed(2)} ${cam.ty.toFixed(2)}) scale(${cam.s.toFixed(4)})`);
  const c=cards[pos.card];
  c.map.d.forEach((d,i)=>{const x=project.X(d.x)*cam.s+cam.tx,y=project.Y(d.z)*cam.s+cam.ty;dotNodes[i]?.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(project.W/900).toFixed(3)})`);});
  hud.dataset.zoom=cam.s.toFixed(2);
 }
 function targetCamera(){
  const c=cards[pos.card];if(c.kind!=='map')return {s:1,tx:0,ty:0};
  return cameraFor(c.map,project,c.map.d[pos.zone],{zoom:!overview});
 }
 function flyTo(target,instant){
  cancelAnimationFrame(anim);
  if(instant||reduced()||!project){cam=target;applyCamera();return;}
  const from={...cam},t0=performance.now(),dur=520,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const tick=now=>{const p=clamp((now-t0)/dur,0,1),e=ease(p);cam={s:from.s+(target.s-from.s)*e,tx:from.tx+(target.tx-from.tx)*e,ty:from.ty+(target.ty-from.ty)*e};applyCamera();if(p<1)anim=requestAnimationFrame(tick);};
  anim=requestAnimationFrame(tick);
 }

 // ───────── Rendu
 function renderCard(direction=0){
  const c=cards[pos.card],info=stateInfo(c);
  root.dataset.card=c.key;root.dataset.kind=c.kind;
  if(card.previousElementSibling!==stage)stage.after(card);
  const act=actOf(c);
  crumbButtons.forEach(({b,idx})=>{const cur=act?actOf(cards[idx])?.n===act.n:idx===pos.card;b.classList.toggle('on',cur);b.toggleAttribute('aria-current',cur);});
  for(const [key,t] of specialTicks){const selected=c.key===key;t.classList.toggle('on',selected);if(selected)t.setAttribute('aria-current','step');else t.removeAttribute('aria-current');}
  const progress=api.progress?.()||{};
  for(const [n,t] of tickNodes){t.dataset.chapterState=chapterStateOf(progress,n);t.classList.toggle('on',c.kind==='map'&&c.map.n===n);}
  syncTicks();syncModes();
  if(c.kind==='map'){
   kicker.textContent=`${act.title.split(' — ')[0]} · CHAPITRE ${pad2(c.map.n)}`;title.textContent=`${pad2(c.map.n)} — ${c.map.t}`;sub.textContent=c.map.u;
   badge.textContent=STATE_LABEL[info.chapterState==='checkpoint'?'checkpoint':info.chapterState];badge.dataset.chapterState=info.chapterState;
   const lock=statusOf(c);
   if(lock==='story')badge.textContent=info.chapterState==='checkpoint'?'SUITE DE L’HISTOIRE · EN COURS':'SUITE DE L’HISTOIRE';
   else if(lock==='locked')badge.textContent='VERROUILLÉ';
   if(!inStory()&&replayLocked(c))badge.textContent='PAS ENCORE JOUÉ';
   badge.dataset.story=inStory()?lock:(replayLocked(c)?'locked':'');
  }else{
   kicker.textContent=c.key==='prix-du-choix'?'INTERLUDE · ACTE IV':c.kind==='interlude'?'INTERLUDE '+['I','II','III'][c.number-1]+' · FIN '+act.title.split(' — ')[0]:c.kind==='prequel'?'AVANT LA CAMPAGNE':'APRÈS LA CAMPAGNE';title.textContent=c.title;sub.textContent=c.sub;badge.textContent=c.kind==='epilogue'?'CINÉMATIQUE':'';delete badge.dataset.chapterState;badge.dataset.story='';
  }
  const svg=c.kind==='map'?drawMap(c,info):drawSpecial(c);
  view.replaceChildren(svg);
  view.classList.remove('sm-in-next','sm-in-prev');void view.offsetWidth;
  if(direction&&!reduced())view.classList.add(direction>0?'sm-in-next':'sm-in-prev');
  decorate();
  if(c.kind!=='map'){cam={s:1,tx:0,ty:0};return;}
  const target=targetCamera();
  if(direction===0){flyTo(target,true);return;}
  cam={s:1,tx:0,ty:0};applyCamera();flyTo(target);
 }
 function decorate(){
  const c=cards[pos.card],info=stateInfo(c);
  if(c.kind==='map'){
   const map=c.map,d=map.d[pos.zone];
   // Zone en surbrillance : la plus petite salle ou aire qui contient le point choisi.
   let hot=null;for(const n of rectNodes){const r=n.__r;n.classList.remove('hot');if(d&&r[4]!=='l'&&r[4]!=='b'&&d.x>=r[0]&&d.x<=r[2]&&d.z>=r[1]&&d.z<=r[3]&&(!hot||(r[2]-r[0])*(r[3]-r[1])<(hot.__r[2]-hot.__r[0])*(hot.__r[3]-hot.__r[1])))hot=n;}hot?.classList.add('hot');
   map.d.forEach((dot,i)=>{const st=dotState(map,dot,info);const n=dotNodes[i];if(!n)return;n.dataset.state=st;n.classList.toggle('on',i===pos.zone);});
   if(d){
    const st=dotState(map,d,info),startable=isStartable(map);
    zIndex.textContent=`ZONE ${pos.zone+1}/${map.d.length}`;zName.textContent=d.n;
    zGoal.textContent=d.g?'Objectif : '+d.g.toLowerCase().replace(/^./,m=>m.toUpperCase()):'';zHint.textContent=d.h||'';
    card.dataset.state=st;
    const objectives=d.c>1?`${d.c} objectifs dans cette zone`:'1 objectif';
    zNote.textContent=`${STATE_LABEL[st]} · ${objectives}`;
    if(startable){
     play.textContent=pos.zone===0?'JOUER LE CHAPITRE · DÉPART : '+d.n.toUpperCase():'DÉPART À CETTE ZONE · '+d.n.toUpperCase();
     const saved=info.save&&Number.isInteger(info.save.stage)?info.save.stage:-1;
     if(saved>=0&&saved!==d.s)zNote.textContent+=` · remplace le checkpoint actuel (zone ${(map.d.findIndex(x=>x.s<=saved&&saved<=x.e)+1)||'?'})`;
    }else{
     play.textContent='JOUER LE CHAPITRE '+pad2(map.n);
     zNote.textContent+=' · ce chapitre démarre à son début (pas de reprise par zone)';
     if(creator()&&!inStory()&&info.save)zNote.textContent+=' · mode Créateur : le point de contrôle actuel est remplacé';
    }
   }
  }else if(c.key===CONTRE_ATTAQUE_KEY){
   const save=lireI3(hero()==='lylu'?'lylu':'ghju',store());
   zIndex.textContent='INTERLUDE III';zName.textContent='Poste de défense';
   zGoal.textContent='Tiens la vallée depuis la tourelle ADMT, au sommet du refuge.';
   zHint.textContent='Niveaux 16 → 17 · Quatre vagues';
   zNote.textContent=save.fini?'Interlude terminé':save.vague?'Vague '+(save.vague+1)+' sur 4 · sauvegarde disponible':'Alerte rouge dans le refuge';
   card.dataset.state=save.fini?'completed':save.vague?'checkpoint':'unplayed';
   play.textContent=(save.fini?'REJOUER':save.vague?'REPRENDRE':'JOUER')+' LA CONTRE-ATTAQUE';
  }else if(c.key==='prix-du-choix'){
   let save;try{const records=['ghju','lylu'].map(h=>JSON.parse(store()?.getItem('pink-wars-prix-du-choix-'+h)||'null'));save=records.find(r=>r?.completed)||records.find(r=>r?.started);}catch{}
   zIndex.textContent='INTERLUDE · BIO-LAB';zName.textContent='Côte de Vesper · Prison';
   zGoal.textContent='Incarne LYLU. Remonte la falaise maritime (escalade, jetpack, grappin), infiltre la prison par le toit, retrouve GHJU et évacue les détenus accessibles.';
   zHint.textContent='Côte, falaise, toiture, gaine, égouts, hall · Avant le niveau 14';
   zNote.textContent=save?.completed?'Interlude terminé':save?.started?'Sauvetage en cours · checkpoint disponible':'Infiltration de nuit · Extraction sous pression';
   card.dataset.state=save?.completed?'completed':save?.started?'checkpoint':'unplayed';
   play.textContent=(save?.completed?'REJOUER':save?.started?'REPRENDRE':'JOUER')+' LE PRIX DU CHOIX';
  }else if(c.key==='signature'){
   let save;
   try{save=JSON.parse(store()?.getItem('pw-signature-1-'+(hero()==='lylu'?'lylu':'ghju')));}catch{}
   zIndex.textContent='INTERLUDE II';zName.textContent='Centre de tri';
   zGoal.textContent='Infiltre le centre et interroge la signataire des transferts.';
   zHint.textContent='Niveaux 12 → 13 · Environ 20 min';
   zNote.textContent=save?.done?'Interlude terminé':save?'Sauvegarde disponible':'Alerte sonore et visuelle · Sans tir';
   card.dataset.state=save?.done?'completed':save?'checkpoint':'unplayed';
   play.textContent=(save?.done?'REJOUER':save?'REPRENDRE':'JOUER')+' LA SIGNATURE';
  }else if(c.kind==='interlude'){
   const saved=interludeSaved();
   zIndex.textContent='INTERLUDE';zName.textContent='Secteur Zéro';
   zGoal.textContent='Suis la balise de '+(hero()==='lylu'?'Carla':'Gaby')+' et intercepte les ordres du Directoire.';
   zHint.textContent='Après Les Ordres de JANUS, avant Les Jardins suspendus.';
   zNote.textContent=saved?.completed?'Déjà terminé · tu peux retourner dans la galerie':saved?.phase==='gallery'?'Point de contrôle disponible':'Départ en surface';
   card.dataset.state=saved?.completed?'completed':saved?.phase==='gallery'?'checkpoint':'unplayed';
   play.textContent=saved?.phase==='gallery'?'REPRENDRE LES SABLES MUETS':'JOUER LES SABLES MUETS';
  }else if(c.kind==='epilogue'){
   zIndex.textContent='CINÉMATIQUE';zName.textContent='Le Premier Matin';zGoal.textContent='GHJU et LYLU, après la dernière veille.';zHint.textContent='';zNote.textContent='Lecture seule · aucune partie lancée';card.dataset.state='unplayed';play.textContent='VOIR L’ÉPILOGUE';
  }else{
   zIndex.textContent='PRÉQUEL JOUABLE';zName.textContent='Le jour de la Chute';zGoal.textContent='Vesper, 2089. Le dernier message d’ORDRE.';zHint.textContent='';zNote.textContent='Incarne GHJU ou LYLU · indépendant de la sauvegarde de campagne';card.dataset.state='unplayed';play.textContent='JOUER LE PRÉQUEL';
  }
  variant.hidden=c.kind!=='map'||c.map.n!==3||!api.onVariant||inStory()||replayLocked(c);
  applyStoryGate(c,info);
  hud.textContent=c.kind==='map'?`${c.map.d.length} zones`:'';
  overBtn.hidden=c.kind!=='map';
  nav_state();
  live.textContent=summary(c,pos.zone);
 }
 // Mode Histoire : un seul chapitre est jouable (la suite logique), repris à son point de contrôle ; les autres se consultent seulement.
 function interludeSaved(){
  try{return JSON.parse(store()?.getItem('pink-war-sables-radio-'+(hero()==='lylu'?'lylu':'ghju'))||'null');}
  catch{return null;}
 }
 function applyStoryGate(c,info){
  play.disabled=false;delete play.dataset.locked;card.dataset.story='';
  if(!inStory()){
   if(replayLocked(c)){play.disabled=true;play.dataset.locked='unplayed';card.dataset.story='unplayed';play.textContent='PAS ENCORE JOUÉ · COMMENCE-LE EN MODE « HISTOIRE »';zNote.textContent='Un chapitre se rejoue une fois commencé';}
   return;
  }
  if(interludeLocked(c)){play.disabled=true;play.dataset.locked='story';card.dataset.story='locked';play.textContent='INTERLUDE HORS DE LA SUITE ACTUELLE';zNote.textContent='Disponible à son étape de l’histoire ou via « Rejouer un niveau »';return;}
  if(c.kind==='prequel'||c.kind==='interlude'||c.kind==='epilogue')return;
  const lock=statusOf(c);card.dataset.story=lock;
  if(lock==='story'){
   const beat=pendingBeat();if(beat?.key==='prix-du-choix'&&c.map.n===beat.before){play.textContent='CONTINUER · LE PRIX DU CHOIX';zNote.textContent='Libérer GHJU avant le chapitre 14';return;}
   if(beat?.key==='creuset'&&c.map.n===beat.before){play.textContent='CONTINUER · LE CREUSET DES CENDRES';zNote.textContent='Termine le Creuset avant le chapitre 02';return;}
   const r=storyResume(c.map,info),d=c.map.d[r.zone];
   const saved=info.chapterState==='checkpoint'||info.save;
   play.textContent=saved?`CONTINUER L’HISTOIRE · REPRISE : ${String(d.n).toUpperCase()}`:`COMMENCER LE CHAPITRE ${pad2(c.map.n)} · ${String(c.map.d[0].n).toUpperCase()}`;
   zNote.textContent=(saved?'Reprise au point de contrôle de ce chapitre':'Prochain chapitre de l’histoire')+' · pour choisir une autre zone : « Rejouer un niveau »';
   return;
  }
  play.disabled=true;play.dataset.locked=lock;
  const next=nextChapter();
  if(pendingInterlude()?.before===c.map.n){play.textContent='CONTINUEZ D’ABORD L’INTERLUDE';zNote.textContent=pendingInterlude().title;return;}
  play.textContent=lock==='locked'?`VERROUILLÉ · TERMINEZ D’ABORD LE CHAPITRE ${pad2(next??c.map.n)}`:PLAY_LOCK[lock];
  zNote.textContent=lock==='locked'?'Ce chapitre se débloque quand les précédents sont terminés':lock==='done'?'Chapitre déjà terminé':'Hors de la campagne';
 }
 function syncTicks(){
  const progress=progressNow(),next=nextChapter();
  for(const [n,t] of tickNodes){t.dataset.story=inStory()?(n===next&&!pendingInterlude()?'story':chapterStateOf(progress,n)==='completed'?'done':'locked'):'';}
 }
 function syncModes(){
  for(const [k,b] of Object.entries(modeButtons)){b.setAttribute('aria-pressed',String(k===storyMode));b.classList.toggle('on',k===storyMode);}
  root.dataset.storyMode=storyMode;
  const next=nextChapter(),map=next==null?null:cards.find(c=>c.kind==='map'&&c.map.n===next)?.map;
  modeNote.textContent=storyMode==='story'
   ?(pendingBeat()?'Suite de l’histoire : '+pendingBeat().title+'.':next==null?'Histoire terminée : tous les chapitres sont accomplis. Rejoue-les depuis « Rejouer un niveau ».':`Le scénario se joue dans l’ordre. Prochain chapitre : ${pad2(next)}${map?' — '+map.t:''}.`)
   :creator()?'Mode Créateur : tous les chapitres sont ouverts. Choisis celui à tester, et sa zone de départ à partir du chapitre 9.'
   :'Rejouer un niveau : choisis un chapitre déjà joué (terminé ou en cours) et sa zone de départ.';
 }
 function setMode(next){
  next=normalizeStoryMode(next);if(next===storyMode)return;
  storyMode=next;writeStoryMode(store(),storyMode);
  if(storyMode==='story'){const i=storyIndex();pos={card:i,zone:zoneOf(i)};renderCard(0);}
  else{decorate();syncTicks();syncModes();}
  api.onMode?.(storyMode);
 }
 function nav_state(){
  const c=cards[pos.card],n=c.kind==='map'?c.map.d.length:0;
  stage.querySelector('.sm-left').disabled=pos.card===0;stage.querySelector('.sm-right').disabled=pos.card===cards.length-1;
  stage.querySelector('.sm-up').disabled=!n||pos.zone>=n-1;stage.querySelector('.sm-down').disabled=!n||pos.zone<=0;
 }

 // ───────── Navigation
 const zoneOf=idx=>{const c=cards[idx];return c.kind==='map'&&!(creator()&&!inStory())?defaultZone(c.map,stateInfo(c)):0;};
 function go(intent){
  const prev=pos.card,next=step(cards,pos,intent,zoneOf);
  if(!next.moved){bump(intent);return false;}
  pos={card:next.card,zone:next.zone};
  if(next.card!==prev){renderCard(next.card>prev?1:-1);remember();}
  else{decorate();flyTo(targetCamera());}
  return true;
 }
 function select(i){pos.zone=i;decorate();flyTo(targetCamera());}
 function jump(idx,zone){if(idx<0)return;const dir=idx>pos.card?1:idx<pos.card?-1:0;pos={card:idx,zone:zone??zoneOf(idx)};renderCard(dir);remember();}
 function bump(intent){stage.dataset.bump=intent;setTimeout(()=>{if(stage.dataset.bump===intent)delete stage.dataset.bump;},260);}
 overBtn.addEventListener('click',()=>{overview=!overview;overBtn.setAttribute('aria-pressed',String(overview));flyTo(targetCamera());});

 function confirm(){
  const c=cards[pos.card];
  if(interludeLocked(c)){bump('locked');return;}
  if(c.kind==='prequel'){api.onPrequel();return;}
  if(c.key==='signature'){api.onSignature();return;}
  if(c.key==='prix-du-choix'){api.onPrison?.({histoire:inStory()});return;}
  if(c.key===CONTRE_ATTAQUE_KEY){api.onCounterattack({histoire:inStory(),reprise:lireI3(hero()==='lylu'?'lylu':'ghju',store()).vague>0});return;}
  if(c.kind==='interlude'){api.onInterlude?.();return;}
  if(c.kind==='epilogue'){api.onEpilogue?.();return;}
  const map=c.map;
  if(!inStory()&&replayLocked(c)){bump('locked');return;}
  if(inStory()){
   if(statusOf(c)!=='story'){bump('locked');return;}
   const r=storyResume(map,stateInfo(c)),d=map.d[r.zone];
   api.onPlay({mode:map.mode,level:map.n,stage:r.stage,zone:d.n,zoneIndex:r.zone,ids:map.ids||null,startable:isStartable(map),story:true});return;
  }
  const d=map.d[pos.zone];
  api.onPlay({mode:map.mode,level:map.n,stage:isStartable(map)?d.s:0,zone:d.n,zoneIndex:pos.zone,ids:map.ids||null,startable:isStartable(map),fresh:map.n===8||creator()&&!isStartable(map),creator:creator()});
 }
 play.addEventListener('click',confirm);

 // ───────── Gestes : l'axe dominant décide ; un balayage ne déclenche pas de clic sur un point.
 let drag=null;
 stage.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),done:false};});
 stage.addEventListener('pointerleave',e=>{if(drag&&drag.id===e.pointerId&&e.pointerType==='mouse')drag=null;});
 stage.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId||drag.done)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y,intent=swipeIntent(dx,dy,{threshold:Math.min(46,stage.clientWidth*.12)});
  if(intent){drag.done=true;drag.moved=true;go(intent);}
 });
 const endDrag=e=>{if(drag&&drag.id===e.pointerId){const moved=drag.moved;drag=null;if(moved){stage.dataset.swiped='1';setTimeout(()=>delete stage.dataset.swiped,60);}}};
 stage.addEventListener('pointerup',endDrag);stage.addEventListener('pointercancel',endDrag);
 stage.addEventListener('click',e=>{if(stage.dataset.swiped)e.stopImmediatePropagation();},true);
 let wheelLock=0;
 stage.addEventListener('wheel',e=>{
  const intent=wheelIntent(e.deltaX,e.deltaY,{shift:e.shiftKey});if(!intent)return;
  e.preventDefault();const now=performance.now();if(now<wheelLock)return;wheelLock=now+320;go(intent);
 },{passive:false});
 stage.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();confirm();return;}
  const intent=keyIntent(e.key);if(intent){e.preventDefault();go(intent);}
 });

 // ───────── API publique
 function open(){
  // Ouverture : chapitre du mode choisi dans le lobby, sinon dernier chapitre vu, sinon premier non terminé.
  storyMode=readStoryMode(store());
  let idx=inStory()?storyIndex():cardIndexForMode(cards,api.startMode?.());
  const deepLink=interludes.find(({card})=>String(card.number)===new URLSearchParams(location.search).get('interlude'));
  if(deepLink&&!interludeLocked(deepLink.card))idx=deepLink.idx;
  if(new URLSearchParams(location.search).get('epilogue')==='return')idx=cardIndexForMode(cards,'epilogue');
  if(idx<0){const last=memory().key;idx=cardIndexForMode(cards,last);}
  if(idx<0||!['map','interlude','epilogue'].includes(cards[idx].kind)){const progress=api.progress?.()||{};const first=cards.findIndex(c=>c.kind==='map'&&chapterStateOf(progress,c.map.n)!=='completed');idx=first<0?1:first;}
  pos={card:idx,zone:zoneOf(idx)};overview=false;overBtn.setAttribute('aria-pressed','false');
  renderCard(0);
 }
 function refresh(){decorate();for(const [n,t] of tickNodes)t.dataset.chapterState=chapterStateOf(api.progress?.()||{},n);syncTicks();syncModes();}
 return {open,refresh,go,select,jump,confirm,setMode,get mode(){return storyMode;},get position(){return {...pos};},get cards(){return cards;},get camera(){return {...cam};},stage,root};
}

