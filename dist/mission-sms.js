// Conversation de fin de mission façon messagerie : le commandement d'AEGIS à gauche (Tony jusqu'au chapitre 15,
// Mara Voss ensuite, voir story-contacts.js), le joueur à droite.
// Se monte dans le même conteneur que le compte rendu écrit (hideout-links.js) et réutilise ses boutons.
import {smsThread,smsClock,smsDelay} from './mission-sms-script.js';
import {contactForLevel} from './story-contacts.js';

const STYLE_ID='pink-wars-mission-sms-style';
const AVATARS={mara:'./art/sms/mara.webp',antony:'./art/sms/antony.webp',ghju:'./art/sms/ghju.webp',lylu:'./art/sms/lylu.webp'};
const NAMES={mara:'Mara Voss',antony:'Tony',ghju:'GHJU',lylu:'LYLU'};

function styles(doc){
 if(doc.getElementById(STYLE_ID))return;
 const style=doc.createElement('style');style.id=STYLE_ID;
 style.textContent=`
.pw-debrief-host:has(.pw-sms){width:min(30rem,100%)!important;max-width:min(30rem,100%)!important;overflow:hidden!important}
.pw-debrief-sheet.pw-sms{--sms-me:#4a2540;--sms-me-edge:#ff9ad0;--sms-bg:#0b141a;--sms-bar:#1f2c34;--sms-in:#202c33;--sms-text:#e9edef;--sms-dim:#8696a0;
 display:flex;flex-direction:column;height:min(42rem,calc(100dvh - 26px));padding:0;background:var(--sms-bg);color:var(--sms-text);border-radius:10px;overflow:hidden;font:400 .95rem/1.35 system-ui,sans-serif}
.pw-sms[data-hero="lylu"]{--sms-me:#173d5c;--sms-me-edge:#6cc8ff}
.pw-sms-head{display:flex;align-items:center;gap:11px;padding:9px 12px;background:var(--sms-bar);border-bottom:1px solid #0d1a21;flex:0 0 auto}
.pw-sms-head img{width:42px;height:42px;border-radius:50%;object-fit:cover;border:2px solid #ffd36b}
.pw-sms[data-contact="antony"] .pw-sms-head img{border-color:#6fd0c8}
.pw-sms-who{flex:1;min-width:0}
.pw-sms-who b{display:block;font:700 1rem/1.2 system-ui,sans-serif;color:var(--sms-text)}
.pw-sms-who span{display:block;font:400 .78rem/1.2 system-ui,sans-serif;color:var(--sms-dim)}
.pw-sms-head button{background:none;border:1px solid #324652;color:#9ec1d4;border-radius:14px;font:600 .74rem system-ui,sans-serif;padding:.32rem .7rem;min-height:32px;cursor:pointer}
.pw-sms-head button[hidden]{display:none}
.pw-sms-body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:12px 10px 8px;display:flex;flex-direction:column;gap:7px;background:radial-gradient(120% 70% at 50% 0,#12212a 0,var(--sms-bg) 70%);scroll-behavior:smooth}
.pw-sms-stamp{align-self:center;background:#182229;color:var(--sms-dim);border-radius:8px;padding:.22rem .7rem;font:600 .72rem system-ui,sans-serif;text-transform:uppercase;letter-spacing:.05em;margin-bottom:2px}
.pw-sms-row{display:flex;align-items:flex-end;gap:7px;max-width:100%;animation:pw-sms-in .22s ease-out both}
.pw-sms-row.npc{justify-content:flex-start}.pw-sms-row.player{justify-content:flex-end}
.pw-sms-row img{width:32px;height:32px;border-radius:50%;object-fit:cover;flex:0 0 auto;border:1.5px solid #3a4b55}
.pw-sms-row.player img{border-color:var(--sms-me-edge)}
.pw-sms-bubble{position:relative;max-width:min(76%,22rem);padding:.45rem .65rem .28rem;border-radius:12px;box-shadow:0 1px .5px rgba(0,0,0,.35);word-break:break-word}
.pw-sms-row.npc .pw-sms-bubble{background:var(--sms-in);border-bottom-left-radius:3px}
.pw-sms-row.player .pw-sms-bubble{background:var(--sms-me);border-bottom-right-radius:3px;border:1px solid color-mix(in srgb,var(--sms-me-edge) 38%,transparent)}
.pw-sms-bubble p{margin:0;color:var(--sms-text);font:400 .95rem/1.35 system-ui,sans-serif;max-width:none;letter-spacing:normal;text-align:left}
.pw-sms-time{display:block;text-align:right;margin-top:.12rem;color:var(--sms-dim);font:400 .66rem/1.2 system-ui,sans-serif}
.pw-sms-row.player .pw-sms-time::after{content:" ✓✓";color:var(--sms-me-edge)}
.pw-sms-typing .pw-sms-bubble{padding:.62rem .8rem;display:flex;gap:4px;align-items:center}
.pw-sms-typing i{width:6px;height:6px;border-radius:50%;background:var(--sms-dim);animation:pw-sms-dot 1s infinite ease-in-out}
.pw-sms-typing i:nth-child(2){animation-delay:.16s}.pw-sms-typing i:nth-child(3){animation-delay:.32s}
.pw-sms-foot{flex:0 0 auto;background:var(--sms-bar);border-top:1px solid #0d1a21;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px))}
.pw-sms-hint{margin:0;text-align:center;color:var(--sms-dim);font:400 .76rem/1.3 system-ui,sans-serif}
.pw-sms .pw-sms-foot nav.pw-sms-actions{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
.pw-sms .pw-sms-foot nav[hidden],.pw-sms-hint[hidden]{display:none}
.pw-sms .pw-sms-foot nav.pw-sms-actions a{box-sizing:border-box;display:flex;align-items:center;justify-content:center;min-height:46px;padding:.3rem .4rem;border-radius:9px;border:1px solid #3a5a70;background:#13222b;color:#cfe3f0;text-decoration:none;text-align:center;font:700 .84rem/1.15 system-ui,sans-serif}
.pw-sms .pw-sms-foot nav.pw-sms-actions a[data-pw-sms-next]{background:var(--sms-me);border-color:var(--sms-me-edge);color:#fff}
.pw-sms .pw-sms-foot nav.pw-sms-actions a:focus-visible{outline:2px solid var(--sms-me-edge);outline-offset:2px}
.pw-sms .pw-sms-foot nav.pw-sms-actions a[data-debrief-home]{order:1}.pw-sms .pw-sms-foot nav.pw-sms-actions a[data-pw-sms-next]{order:2}.pw-sms .pw-sms-foot nav.pw-sms-actions a[data-hideout-return]{order:3}
.pw-sms .pw-sms-foot nav.pw-sms-actions a:not([data-debrief-home],[data-pw-sms-next],[data-hideout-return]){order:4;grid-column:1/-1}
.pw-sms-foot nav.pw-sms-actions-in{animation:pw-sms-in .3s ease-out both}
@media (max-width:330px){.pw-sms .pw-sms-foot nav.pw-sms-actions a{font-size:.76rem;padding:.25rem .25rem}}
@media (max-height:450px){.pw-sms-head{padding:6px 10px}.pw-sms-head img{width:34px;height:34px}.pw-sms-foot{padding:6px 10px calc(6px + env(safe-area-inset-bottom,0px))}.pw-sms .pw-sms-foot nav.pw-sms-actions a{min-height:40px}}
@keyframes pw-sms-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes pw-sms-dot{0%,60%,100%{opacity:.35;transform:none}30%{opacity:1;transform:translateY(-3px)}}
@media (prefers-reduced-motion:reduce){.pw-sms-row,.pw-sms-foot nav.pw-sms-actions-in{animation:none}.pw-sms-typing i{animation:none}.pw-sms-body{scroll-behavior:auto}}
`;
 doc.head.appendChild(style);
}
const el=(doc,tag,cls,txt)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;};
const img=(doc,who)=>{const i=doc.createElement('img');i.src=AVATARS[who];i.alt='';i.decoding='async';i.width=i.height=64;return i;};

/** Les liens proposés par les niveaux eux-mêmes (suite de la campagne) remplacent la « Mission suivante » par défaut. */
const OWN_NEXT='a[data-debrief-next],a[data-m04-next],a.bis-next';

/**
 * Monte la conversation dans `parent`. `links` = {home,next|null,hideout} (éléments <a> déjà configurés).
 * Retourne {article,finished} : `finished` se résout quand tout est affiché et que les boutons sont visibles.
 */
export function mountMissionSms(doc,parent,{level,characterId='ghju',choice=null,noxFound=false,links,instant=false,thread:fil=null,stamp=null}){
 const thread=fil||smsThread(level,{characterId,choice,noxFound});
 if(!thread)return null;
 styles(doc);
 const hero=characterId==='lylu'?'lylu':'ghju',contact=contactForLevel(level);
 const article=el(doc,'article','pw-debrief-sheet pw-sms');article.dataset.level=String(level);article.dataset.hero=hero;article.dataset.contact=contact.id;article.dataset.sms='';
 const head=el(doc,'div','pw-sms-head'),who=el(doc,'div','pw-sms-who'),status=el(doc,'span',null,'en ligne');
 const title=el(doc,'b',null,contact.signature);title.id='pw-debrief-title';who.append(title,status);
 const skip=el(doc,'button',null,'Passer ›');skip.type='button';skip.setAttribute('aria-label','Afficher toute la conversation');
 head.append(img(doc,contact.id),who,skip);
 const body=el(doc,'div','pw-sms-body');body.setAttribute('role','log');body.setAttribute('aria-live','polite');body.setAttribute('aria-label','Conversation avec '+contact.name);
 body.append(el(doc,'div','pw-sms-stamp',stamp||'Mission '+String(level).padStart(2,'0')+' · compte rendu'));
 const foot=el(doc,'footer','pw-sms-foot'),hint=el(doc,'p','pw-sms-hint','Touche l’écran pour accélérer'),nav=el(doc,'nav','pw-debrief-actions pw-sms-actions');
 nav.setAttribute('aria-label','Quitter le compte rendu');nav.hidden=true;
 const {home,next,hideout}=links;
 home.dataset.pwSms='';hideout.dataset.pwSms='';
 home.textContent='Accueil';hideout.textContent='Retour planque';
 if(next){next.dataset.pwSmsNext='';next.dataset.pwSms='';if(!next.textContent)next.textContent='Mission suivante';}
 nav.append(...[home,next,hideout].filter(Boolean));
 foot.append(hint,nav);
 article.append(head,body,foot);
 article.setAttribute('aria-labelledby',title.id);
 // Un niveau peut ajouter sa propre suite de campagne : elle prend la place du bouton par défaut, sans doublon.
 const watch=new MutationObserver(list=>{
  for(const record of list)for(const node of record.addedNodes){
   if(node.nodeType!==1||node.dataset?.pwSms!==undefined||!node.matches?.(OWN_NEXT))continue;
   node.dataset.pwSmsNext='';node.dataset.pwSms='';node.textContent='Mission suivante';
   if(next&&next.isConnected)next.remove();
  }
 });
 watch.observe(nav,{childList:true});

 const state={all:instant,wake:null,done:false};
 const wait=ms=>state.all||!article.isConnected?Promise.resolve():new Promise(resolve=>{
  const t=setTimeout(done,ms);function done(){clearTimeout(t);state.wake=null;resolve();}state.wake=done;
 });
 const toBottom=()=>{body.scrollTop=body.scrollHeight;};
 const row=(side,node)=>{const npc=side!=='player',r=el(doc,'div','pw-sms-row '+(npc?'npc ':'')+side);const who=npc?contact.id:hero;const a=img(doc,who);a.alt=NAMES[who];
  if(npc)r.append(a,node);else r.append(node,a);return r;};
 const bubble=(text,time)=>{const b=el(doc,'div','pw-sms-bubble');b.append(el(doc,'p',null,text),el(doc,'span','pw-sms-time',time));return b;};
 const typing=side=>{const t=el(doc,'div','pw-sms-bubble');t.append(el(doc,'i'),el(doc,'i'),el(doc,'i'));const r=row(side,t);r.classList.add('pw-sms-typing');return r;};

 function finish(){
  if(state.done)return;state.done=true;
  status.textContent='en ligne';skip.hidden=true;hint.hidden=true;nav.hidden=false;nav.classList.add('pw-sms-actions-in');
  toBottom();
  doc.dispatchEvent(new Event('pink-wars-mission-sms-done'));
  requestAnimationFrame(()=>{const first=nav.querySelector('[data-pw-sms-next]')||nav.querySelector('[data-hideout-return]');
   if(first&&first.isConnected&&first.getClientRects().length)first.focus({preventScroll:true});});
 }
 async function play(){
  for(let i=0;i<thread.length&&article.isConnected;i++){
   const m=thread[i],side=m.from;
   let t=null;
   if(!state.all){
    if(side!=='player')status.textContent='écrit…';
    t=typing(side);body.append(t);toBottom();
    await wait(smsDelay(m,i));
    t.remove();status.textContent='en ligne';
   }
   body.append(row(side,bubble(m.text,smsClock(i,level))));toBottom();
   if(!state.all&&i<thread.length-1)await wait(320);
  }
  if(article.isConnected)finish();
 }
 skip.addEventListener('click',()=>{state.all=true;state.wake?.();});
 body.addEventListener('pointerdown',()=>{state.wake?.();});
 parent.append(article);
 const finished=play();
 return {article,finished,showAll:()=>{state.all=true;state.wake?.();}};
}
