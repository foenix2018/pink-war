import {briefingFor,chapterCover,chapterPortraitCover} from './mission-briefing.js?v=20261226-cinema-hd-2';
import {menuPadRegister} from './menu-pad-navigation.js';
import './desktop-input.js';

const beats=Object.freeze({
 creuset:{title:'Le Creuset des Cendres',chapter:1,stamp:'Mission 01 · Le Creuset'},
 sables:{title:'Les Sables muets',chapter:8,stamp:'Interlude I',image:'interlude-sables-l.webp',portrait:'interlude-sables-portrait.webp'},
 signature:{title:'La Signature',chapter:12,stamp:'Interlude II',image:'interlude-signature.webp',portrait:'interlude-signature-portrait.webp'},
 prison:{title:'Le Prix du choix',chapter:13,stamp:'Interlude · Le Prix du choix',image:'interlude-prix-du-choix.webp',portrait:'interlude-prix-du-choix-portrait.webp'},
 counterattack:{title:'ORDRE contre-attaque',chapter:16,stamp:'Interlude III',image:'interlude-ordre-contre-attaque.webp',portrait:'interlude-ordre-contre-attaque-portrait.webp'}
});
// The non-campaign surfaces have their own identity and never claim a mission
// completion or a lost chapter. Reuse their authentic art where available.
const modes=Object.freeze({
 refuge:{title:'Refuge AEGIS',stamp:'REFUGE · AEGIS',image:'art/planque.webp',portrait:'art/planque-portrait.webp'},
 arena:{title:'Arène',stamp:'ARÈNE · PARTIE',image:'art/loading/arene-hq.avif',portrait:'art/loading/arene-portrait.webp'},
 range:{title:'Stand de tir',stamp:'ENTRAÎNEMENT · AEGIS',image:'art/loading/stand-de-tir-hq.avif',portrait:'art/loading/stand-de-tir-portrait.webp'},
 noxlab:{title:'Laboratoire NOX-1',stamp:'LABORATOIRE · NOX-1',image:'art/loading/nox-1-laboratoire.webp',portrait:'art/loading/nox-1-laboratoire-portrait.webp'},
 vallee:{title:'La vallée d’AEGIS',stamp:'VALLÉE · EXPLORATION',image:'assets/vallee/chargement.webp'},
 shaheen:{title:'Shaheen · Essai de vol',stamp:'SHAHEEN · ESSAI',image:'assets/vallee/chargement.webp'},
 'shaheen-c':{title:'Shaheen C · Entraînement',stamp:'SHAHEEN C · ESSAI',image:'art/loading/stand-de-tir-hq.avif',portrait:'art/loading/stand-de-tir-portrait.webp'},
 ile:{title:'L’île d’ORDRE',stamp:'ÎLE · EXPLORATION',image:'art/chapters/chapter-19.webp',portrait:'art/chapters/chapter-19-portrait.webp'},
 gallery:{title:'Galerie · Archives tactiques',stamp:'GALERIE · APERÇU 3D'},
 'at-home':{title:'Réalité augmentée · Chez moi',stamp:'RA · APERÇU'},
 home:{title:'Pink Wars · Accueil',stamp:'ACCUEIL'},
 t01:{title:'T-01 · Essai 4×4',stamp:'AEGIS · ESSAI 4×4',image:'assets/vallee/chargement.webp'},
 vehicle:{title:'Véhicule · Essai',stamp:'AEGIS · ESSAI',image:'assets/vallee/chargement.webp'},
 breach:{title:'Opération Brèche',stamp:'OPÉRATION BONUS · BRÈCHE'},
 'arcade':{title:'Fracture',stamp:'ARCADE · PARTIE'}
});
export function missionOutcomeInfo(mission,characterId,href=globalThis.location?.href??'https://pink-war.vercel.app/'){
 const url=new URL(href),q=url.searchParams;
 const hero=(characterId??q.get('character'))==='lylu'?'lylu':'ghju';
 const page=url.pathname.split('/').pop()||'';
 const fromMode={arene:'arena',arena:'arena',training:'range',stand:'range',noxlab:'noxlab',breach:'breach'}[q.get('mode')];
 const inferred=page==='planque.html'?'refuge':page==='galerie.html'||page==='rempart.html'?'gallery':page==='at-home.html'?'at-home':page==='vallee.html'?'vallee':page==='shaheen-essai.html'?'shaheen':page==='shaheen-c.html'?'shaheen-c':page==='t01-essai.html'?'t01':page==='ile.html'?'ile':/fracture-arcade/i.test(page)?'arcade':fromMode|| (page==='foret.html'?7:page==='ligne9.html'?5:page==='niveau21.html'?'sables':page==='interlude2.html'?'signature':page==='interlude3.html'?'counterattack':page==='interlude-prix-du-choix.html'?'prison':/creuset/i.test(page)?'creuset':/^niveau(\d+)/.test(page)?Number(page.match(/^niveau(\d+)/)[1]):1);
 const aliases={'sables-muets':'sables','prix-du-choix':'prison','ordre-contre-attaque':'counterattack',training:'range',stand:'range',arene:'arena',planque:'refuge',galerie:'gallery',21:'sables'};
 const requested=aliases[mission]??mission??inferred,beat=beats[requested],mode=modes[requested];
 if(mode){const asset=p=>p?new URL(p,import.meta.url).href:null;return{hero,chapter:null,beat:requested,title:mode.title,stamp:mode.stamp,image:asset(mode.image),portrait:asset(mode.portrait||mode.image),nonMission:true};}
 const chapter=beat?.chapter??(Number(requested)>=1&&Number(requested)<=20?Number(requested):1);
 const info=briefingFor(chapter,hero);
 const asset=file=>new URL(file,import.meta.url).href;
 return {hero,chapter,beat:beat?requested:'chapter',title:beat?.title??info.title,
  stamp:beat?.stamp??'Mission '+String(chapter).padStart(2,'0'),image:asset(beat?.image?'art/chapters/'+beat.image:chapterCover(chapter)),portrait:asset(beat?.portrait?'art/chapters/'+beat.portrait:chapterPortraitCover(chapter))};
}
export function outcomeReturnURL(href=globalThis.location.href,characterId){
 const from=new URL(href),p=from.searchParams,q=new URLSearchParams({character:characterId||p.get('character')||'ghju'});
 for(const key of ['quality','renderer'])if(p.has(key))q.set(key,p.get(key));
 if(p.get('source')==='replay')q.set('screen','chapters');
 return new URL('./index.html?'+q,from).href;
}
export function interruptionURL(href=globalThis.location.href,{checkpoint=true,safe=false}={}){
 const u=new URL(href);u.searchParams.delete('restart');u.searchParams.delete('pause-restart');
 if(checkpoint)u.searchParams.set('resume','1');else u.searchParams.delete('resume');
 if(!safe&&u.searchParams.get('renderer')!=='webgl')u.searchParams.set('renderer','webgl');
 if(safe){u.searchParams.set('renderer','webgl');u.searchParams.set('quality','low');u.searchParams.set('safe','1');}
 return u.href;
}
const css=`
/* A result is a separate surface from boot, pause, touch controls and the WebGL canvas. */
:root{--pw-outcome-accent:#ffa8cb}
body[data-pw-outcome] :is(#hud,#game-hud,#training-hud,#vehicle-hud,#refuge-hud,#combat-hud,#hud-bottom,#touchControls,#touchButtons,#m02-touch-controls,#pause-button,#game-tip,#pw-grapple,#pw-arc,#pw-projected-shield,#pw-mission-loading,#loading-screen,#pw-diag,.pw-hud,.game-hud,.fracture-session-actions,.pw-mobile-combat,.pw-mobile-charge,.pw-mobile-melee,.pw-mobile-skills-toggle,.pw-mobile-skills,.pw-hud-engine-fire,.pw-companion-hud,.pw-helmet-toggle,.pw-minimal-action,.pw-aim-reticle,.pw-hit-marker,.combat-hud,.pw-skill-menu,.pw-tactical-skills,.pw-hud-context){visibility:hidden!important;opacity:0!important;pointer-events:none!important}
#pw-outcome-cover{position:fixed;inset:0;z-index:2147483600;background:#0b0e16 var(--pw-outcome-image) center center/cover no-repeat;pointer-events:auto}
#pw-outcome-cover::after{content:'';position:absolute;inset:0;background:linear-gradient(125deg,#070b1680,#070b16e8 80%),linear-gradient(0deg,#070b16bd,transparent 58%)}
.pw-outcome-dialog[open]{margin:0!important;inset:0!important;position:fixed!important;z-index:2147483601!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;box-sizing:border-box!important;display:grid!important;place-items:center!important;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))!important;background:transparent!important;color:#f8f6fc!important;border:0!important;border-radius:0!important;box-shadow:none!important;overflow:auto!important;scrollbar-width:thin}
.pw-outcome-dialog::backdrop{background:transparent!important;backdrop-filter:none!important}
.pw-outcome-dialog[data-pw-cover]{background:linear-gradient(125deg,#070b1680,#070b16de 80%),var(--pw-outcome-image) center center/cover no-repeat!important}
.pw-outcome-card{position:relative;box-sizing:border-box;width:min(35rem,100%);min-width:0;max-height:100%;overflow:auto;overscroll-behavior:contain;color:#f8f5fb;text-align:left;background:linear-gradient(140deg,rgba(26,35,52,.95),rgba(8,12,23,.95));padding:clamp(20px,4vw,36px);border:1px solid color-mix(in srgb,var(--pw-outcome-accent) 48%,#77859c 30%);border-radius:29px;box-shadow:0 20px 70px #0009,inset 0 1px 0 #ffffff35;font:500 14px/1.48 system-ui,sans-serif}
.pw-outcome-header{display:flex;align-items:center;gap:12px;margin:0 0 11px;text-align:left}
.pw-outcome-symbol{display:grid;place-items:center;width:45px;height:45px;flex:0 0 45px;border:1px solid var(--pw-outcome-accent);background:color-mix(in srgb,var(--pw-outcome-accent) 13%,#0b1120);border-radius:50%;box-shadow:0 0 16px color-mix(in srgb,var(--pw-outcome-accent) 20%,transparent)}
.pw-outcome-symbol svg{width:24px;height:24px;stroke:var(--pw-outcome-accent);fill:none;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}
.pw-outcome-label{margin:0!important;font:750 11px/1.3 system-ui,sans-serif!important;letter-spacing:.13em!important;text-transform:uppercase!important;color:var(--pw-outcome-accent)!important}
.pw-outcome-stamp{margin:3px 0 0!important;font:600 10px/1.15 system-ui,sans-serif!important;letter-spacing:.09em!important;color:#bec4d0!important;text-transform:uppercase!important}
.pw-outcome-card h2{color:#fff!important;font:760 clamp(25px,6vw,36px)/1.07 system-ui,sans-serif!important;letter-spacing:-.04em!important;text-transform:none!important;margin:0 0 9px!important;mask-image:none!important;-webkit-mask-image:none!important}
.pw-outcome-chapter{color:#dde6f2!important;font:700 14px/1.25 system-ui,sans-serif!important;margin:0 0 13px!important}
.pw-outcome-detail{color:#d5dce7!important;margin:0 0 16px!important;max-width:none!important;white-space:pre-line;font:450 14px/1.5 system-ui,sans-serif!important}
.pw-outcome-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.pw-outcome-actions>:last-child:nth-child(2){grid-column:1/-1}
.pw-outcome-actions :is(a,button),.pw-outcome-card .pw-outcome-copy{position:relative;box-sizing:border-box;display:flex;min-height:44px;width:100%;justify-content:center;align-items:center;gap:7px;line-height:1.15;padding:11px 12px;border:1px solid #ffffff30;border-radius:15px;background:#d9eaff12;color:#f6f7fa;font:650 13px/1.25 system-ui,sans-serif;text-align:center;text-decoration:none;cursor:pointer;white-space:normal;touch-action:manipulation}
.pw-outcome-actions [data-primary]{grid-column:1/-1;background:linear-gradient(130deg,color-mix(in srgb,var(--pw-outcome-accent) 88%,#fff),var(--pw-outcome-accent));color:#151526;border-color:#fff8;box-shadow:inset 0 1px 0 #fff6}
.pw-outcome-actions :is(a,button):disabled{opacity:.55;cursor:default}
.pw-outcome-card :is(a,button,summary):focus-visible,[data-pw-result-host] :is(a,button):focus-visible{outline:2px solid var(--pw-outcome-accent);outline-offset:3px}
.pw-outcome-card details{margin-top:14px;border:1px solid #ffffff1f;border-radius:12px;background:#05091440;color:#b9c9de;padding:9px 10px}
.pw-outcome-card details summary{min-height:26px;cursor:pointer;font:650 12px/1.5 system-ui,sans-serif}
.pw-outcome-card details pre{margin:7px 0;max-height:22dvh;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;font:11px/1.45 ui-monospace,monospace;text-align:left}
.pw-outcome-card details .pw-outcome-copy{width:auto;min-height:40px;padding:8px 14px}
body[data-pw-outcome="success"] #shade:has([data-pw-result-host]),body[data-pw-outcome="success"] dialog:has([data-pw-result-host]){z-index:2147483601!important;background:transparent!important;background-image:none!important;display:grid!important;place-items:center!important}
body[data-pw-outcome="success"] #shade:has([data-pw-result-host])::before,body[data-pw-outcome="success"] #shade:has([data-pw-result-host])::after{display:none!important}
body[data-pw-outcome="success"] dialog[data-pw-result-surface]::backdrop{background:linear-gradient(125deg,#070b1680,#070b16dc),var(--pw-outcome-image) center center/cover no-repeat!important;backdrop-filter:none!important}
@media (orientation:portrait){body[data-pw-outcome="success"] dialog[data-pw-result-surface]::backdrop{background-image:linear-gradient(0deg,#070b167f,#070b16ca),var(--pw-outcome-portrait)!important}}
body[data-pw-outcome="success"] [data-pw-result-surface]{z-index:2147483601!important;background:transparent!important;background-image:none!important}
[data-pw-result-host]:not(dialog){position:relative!important;z-index:2147483601!important}
body[data-pw-outcome="success"] [data-pw-result-host]{box-sizing:border-box;width:min(35rem,calc(100% - 24px))!important;max-width:min(35rem,calc(100% - 24px))!important;max-height:calc(100dvh - 26px)!important;margin:0 auto!important;padding:0!important;overflow:auto!important;background:linear-gradient(145deg,#172231f7,#0b0f1bef)!important;border:1px solid color-mix(in srgb,var(--pw-outcome-accent) 48%,#77859c 30%)!important;border-radius:26px!important;box-shadow:0 20px 70px #0008,inset 0 1px 0 #ffffff29!important;color:#f8f6fc}
body[data-pw-outcome="success"] [data-pw-result-host] .pw-outcome-summary-head{display:block!important;padding:12px 17px;border-bottom:1px solid #ffffff24;background:linear-gradient(125deg,#ffffff0d,transparent)}
[data-pw-result-host] .pw-outcome-summary-head .pw-outcome-header{margin:0}
[data-pw-result-host]:not(:has(.pw-sms)) .pw-outcome-summary-title{display:none!important}
[data-pw-result-host] .pw-outcome-summary-title{margin:6px 0 0!important;color:#f6f7fa!important;font:700 14px/1.2 system-ui,sans-serif!important}
[data-pw-result-host] .pw-debrief-sheet:not(.pw-sms){background:transparent!important;color:#e3e9f4!important;padding:14px 19px!important;border-radius:0!important}
[data-pw-result-host] .pw-debrief-sheet h2{color:#f3f5fa!important}
[data-pw-result-host] .pw-debrief-sheet:not(.pw-sms) section{border-color:#a1aec632!important}
[data-pw-result-host] .pw-debrief-sheet:not(.pw-sms) section p,[data-pw-result-host] .pw-debrief-sheet:not(.pw-sms) .pw-debrief-signature{color:#dbe4f3!important}
[data-pw-result-host] .pw-debrief-stamp,[data-pw-result-host] .pw-debrief-sheet:not(.pw-sms) section h3{color:var(--pw-outcome-accent)!important}
[data-pw-result-host] .pw-debrief-actions a,[data-pw-result-host] .pw-sms-actions a{background:#d9eaff12!important;color:#f6f7fa!important;border:1px solid #ffffff30!important;border-radius:13px!important;min-height:44px}
[data-pw-result-host] .pw-debrief-actions a[data-hideout-return],[data-pw-result-host] .pw-sms-actions a[data-hideout-return]{background:var(--pw-outcome-accent)!important;color:#151526!important;border-color:transparent!important}
[data-pw-result-host] .pw-sms{height:min(40rem,calc(100dvh - 110px))!important;border-radius:0!important}
@media (orientation:portrait){#pw-outcome-cover{background-image:var(--pw-outcome-portrait)}.pw-outcome-dialog[data-pw-cover]{background-image:linear-gradient(0deg,#070b167f,#070b16ca),var(--pw-outcome-portrait)!important}}
@media(max-height:460px){.pw-outcome-card{padding:16px 21px;border-radius:21px}.pw-outcome-header{margin-bottom:7px}.pw-outcome-symbol{width:37px;height:37px;flex-basis:37px}.pw-outcome-card h2{font-size:27px!important;margin-bottom:5px!important}.pw-outcome-chapter{margin-bottom:7px!important}.pw-outcome-detail{font-size:13px!important;margin-bottom:9px!important}.pw-outcome-actions{gap:7px}.pw-outcome-card details{margin-top:7px}.pw-outcome-card details pre{max-height:80px}}
@media(max-height:460px){
 body[data-pw-outcome="success"] [data-pw-result-host] .pw-outcome-summary-head{padding:7px 14px}
 body[data-pw-outcome="success"] [data-pw-result-host] .pw-debrief-sheet:not(.pw-sms){padding:9px 15px!important}
 body[data-pw-outcome="success"] [data-pw-result-host] .pw-debrief-sheet:not(.pw-sms) .pw-debrief-stamp{display:none!important}
 body[data-pw-outcome="success"] [data-pw-result-host] .pw-debrief-sheet:not(.pw-sms) h2{font-size:21px!important;line-height:1.13!important;margin:0 0 7px!important}
 body[data-pw-outcome="success"] [data-pw-result-host] .pw-debrief-sheet:not(.pw-sms) section{padding:5px 0!important}
 body[data-pw-outcome="success"] [data-pw-result-host] .pw-debrief-sheet:not(.pw-sms) section p{font-size:12px!important;line-height:1.33!important}
 body[data-pw-outcome="success"] [data-pw-result-host] .pw-debrief-sheet:not(.pw-sms) section h3{font-size:10px!important;margin-bottom:3px!important}
 body[data-pw-outcome="success"] [data-pw-result-host] .pw-debrief-signature{margin:4px 0 6px!important}
 body[data-pw-outcome="success"] [data-pw-result-host] .pw-debrief-actions{grid-template-columns:repeat(3,minmax(0,1fr))!important}
}
dialog[data-pw-session-outcome][open]{box-sizing:border-box!important;max-width:min(36rem,calc(100% - 24px))!important;width:min(36rem,calc(100% - 24px))!important;max-height:calc(100dvh - 26px)!important;margin:auto!important;padding:clamp(14px,3vw,26px)!important;overflow:auto!important;border-radius:26px!important;background:linear-gradient(145deg,#172231f7,#0b0f1bef)!important;border:1px solid color-mix(in srgb,var(--pw-outcome-accent) 48%,#77859c 30%)!important;color:#f8f6fc!important;box-shadow:0 20px 70px #0008,inset 0 1px 0 #ffffff29!important;text-align:left!important}
dialog[data-pw-session-outcome]::backdrop{background:linear-gradient(125deg,#070b1680,#070b16dc),var(--pw-outcome-image) center center/cover no-repeat!important;backdrop-filter:none!important}
dialog[data-pw-session-outcome] :is(#end-title,h2){color:#fff!important;font:760 clamp(23px,5vw,32px)/1.08 system-ui,sans-serif!important;letter-spacing:-.03em!important;mask-image:none!important;-webkit-mask-image:none!important;margin:6px 0 9px!important}
dialog[data-pw-session-outcome] :is(#end-eyebrow){display:none!important}
dialog[data-pw-session-outcome] .end-stats{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important;margin:10px 0!important}
dialog[data-pw-session-outcome] .end-stats>div{border:1px solid #ffffff20!important;border-radius:10px!important;background:#d9eaff09!important;padding:7px 8px!important;display:grid!important;gap:3px!important}
dialog[data-pw-session-outcome] .end-stats small{display:block!important;font:650 10px/1.1 system-ui,sans-serif!important;color:#c1d0e7!important;letter-spacing:.08em!important}
dialog[data-pw-session-outcome] .end-stats strong{display:block!important;font:760 clamp(17px,4vw,25px)/1.07 system-ui,sans-serif!important;color:#fff!important}
dialog[data-pw-session-outcome] :is(#end-message,p){color:#dbe4f3!important;font:450 13px/1.45 system-ui,sans-serif!important}
dialog[data-pw-session-outcome] :is(a,button){border:1px solid #ffffff30!important;border-radius:13px!important;min-height:44px;background:#d9eaff12!important;color:#f6f7fa!important;text-shadow:none!important}
dialog[data-pw-session-outcome] :is(#retry-button,#survival-button):not([hidden]){background:var(--pw-outcome-accent)!important;color:#151526!important}
@media (orientation:portrait){dialog[data-pw-session-outcome]::backdrop{background-image:linear-gradient(0deg,#070b167f,#070b16ca),var(--pw-outcome-portrait)!important}}
@media(max-height:460px){dialog[data-pw-session-outcome][open]{padding:12px 19px!important}dialog[data-pw-session-outcome] .pw-outcome-header{margin-bottom:5px}}
@media(max-width:350px){.pw-outcome-actions{grid-template-columns:1fr}}
`;
function styles(doc){
 const prev=doc.getElementById('pw-outcome-style');if(prev){doc.head.append(prev);return;}
 const s=doc.createElement('style');s.id='pw-outcome-style';s.textContent=css;doc.head.append(s);
}
const el=(d,t,c,txt)=>{const n=d.createElement(t);if(c)n.className=c;if(txt!=null)n.textContent=txt;return n;};
const accents={ghju:'#ffa5cc',lylu:'#93c9ff'};
const titles={success:'Mission accomplie',failure:'Mission échouée',technical:'Interruption du rendu'};
const paths={success:'M5 12l4 4L19 6',failure:'M8 5h8l5 8-5 7H8l-5-7 5-8z M9 10l6 6m0-6-6 6',technical:'M12 3 2 20h20L12 3z M12 9v5m0 3v.2'};
function stamp(doc,info,kind,kindLabel){
 const h=el(doc,'div','pw-outcome-header'),icon=el(doc,'span','pw-outcome-symbol');
 icon.setAttribute('aria-hidden','true');icon.innerHTML='<svg viewBox="0 0 24 24"><path d="'+paths[kind]+'"/></svg>';
 const label=el(doc,'div',null);label.append(el(doc,'p','pw-outcome-label',kindLabel||(kind==='technical'?'Incident technique':info.nonMission?(kind==='success'?'Session accomplie':'Session terminée'):titles[kind])),el(doc,'p','pw-outcome-stamp','PINK WARS · '+info.stamp+' · '+info.hero.toUpperCase()));
 h.append(icon,label);return h;
}
function coverVars(node,info){
 const neutral='linear-gradient(145deg,#293950,#100f20 62%,#211220)';
 node.style.setProperty('--pw-outcome-image',info.image?'url("'+info.image+'")':neutral);
 node.style.setProperty('--pw-outcome-portrait',info.portrait?'url("'+info.portrait+'")':neutral);
 node.style.setProperty('--pw-outcome-accent',accents[info.hero]);
}
let lastHost=null,releaseHost=null;
function leaveSuccess(){
 if(releaseHost)releaseHost();
}
function cover(doc,info,kind){
 let layer=doc.getElementById('pw-outcome-cover');
 if(!layer){layer=el(doc,'div');layer.id='pw-outcome-cover';layer.setAttribute('aria-hidden','true');doc.body.append(layer);}
 coverVars(layer,info);doc.body.dataset.pwOutcome=kind;
 return layer;
}
function unlock(doc,kind){
 if(doc.body.dataset.pwOutcome!==kind)return;
 doc.getElementById('pw-outcome-cover')?.remove();delete doc.body.dataset.pwOutcome;
}
export function clearMissionDebriefAppearance(parent){
 if(parent===lastHost)leaveSuccess();
}
// The success report itself continues to own the conversation, links, checkpoint
// and progression. This function only styles and isolates its existing DOM.
export function mountMissionDebriefAppearance(parent,{mission,characterId}={}){
 if(!parent||parent===lastHost)return;
 leaveSuccess();
 const doc=parent.ownerDocument??document,info=missionOutcomeInfo(mission,characterId,doc.location.href);
 styles(doc);cover(doc,info,'success');coverVars(parent,info);parent.dataset.pwResultHost='';
 const header=el(doc,'div','pw-outcome-summary-head');header.append(stamp(doc,info,'success'),el(doc,'p','pw-outcome-summary-title',info.title));parent.prepend(header);
 const surface=parent.closest('dialog,#shade,#fin,#result,#complete,[role=dialog]')||parent;
 surface.dataset.pwResultSurface='';coverVars(surface,info);const oldRole=surface.getAttribute('role');if(!surface.matches('dialog')){surface.setAttribute('role','dialog');surface.setAttribute('aria-modal','true');}
 const other=[];if(!surface.matches('dialog')){for(let node=surface;node&&node!==doc.body;node=node.parentElement){for(const sibling of node.parentElement?.children||[]){if(sibling!==node&&!sibling.inert){sibling.inert=true;other.push(sibling);}}}}
 const unregister=menuPadRegister(surface,{back:()=>{const btn=parent.querySelector('[data-debrief-home],[data-hideout-return]');btn?.click();}});
 const obs=new MutationObserver(()=>{if(!parent.isConnected||parent.hidden||surface.hidden||surface.matches('dialog:not([open])')||surface.style.display==='none')leaveSuccess();});
 obs.observe(doc.body,{childList:true,subtree:true});obs.observe(surface,{attributes:true,attributeFilter:['hidden','open','style']});
 lastHost=parent;releaseHost=()=>{obs.disconnect();unregister();for(const n of other)n.inert=false;header.remove();delete parent.dataset.pwResultHost;delete surface.dataset.pwResultSurface;if(!surface.matches('dialog')){if(oldRole==null)surface.removeAttribute('role');else surface.setAttribute('role',oldRole);surface.removeAttribute('aria-modal');}lastHost=releaseHost=null;unlock(doc,'success');};
}
function diagnosticsBox(doc,diagnostics,detail){
 const section=el(doc,'details'),summary=el(doc,'summary',null,'Diagnostic technique'),pre=el(doc,'pre'),b=el(doc,'button','pw-outcome-copy','Copier le diagnostic');b.type='button';
 let text=detail||'Interruption du rendu';
 const read=()=>{try{return (typeof diagnostics==='function'?diagnostics():diagnostics)||globalThis.__pwDiag?.rapport?.()||text;}catch{return text;}};
 pre.textContent=text;section.addEventListener('toggle',()=>{if(section.open){text=String(read());pre.textContent=text;}});b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(text);b.textContent='Diagnostic copié';}catch{b.textContent='Copie indisponible : sélectionne le texte';}});
 section.append(summary,pre,b);return section;
}
const modalIds={success:'pw-mission-success',failure:'pw-mission-failure',technical:'pw-mission-interruption'};
function present(opts){
 const {kind='failure',mission,characterId,title,description,actions=[],doc=globalThis.document,diagnostics,detail,refresh=false,kindLabel}=opts;
 const id=modalIds[kind],old=doc.getElementById(id);
 if(old?.open&&!refresh)return old;
 // A late context loss must not replace a completed mission or a death modal.
 const success=doc.getElementById(modalIds.success),failure=doc.getElementById(modalIds.failure);
 if(kind==='technical'&&(doc.body.dataset.pwOutcome==='success'||success?.open||failure?.open))return success||failure||lastHost;
 if(kind==='failure'&&doc.body.dataset.pwOutcome==='technical')return doc.getElementById(modalIds.technical);
 old?.pwRelease?.();leaveSuccess();
 const info=missionOutcomeInfo(mission,characterId,doc.location.href);styles(doc);
 // Hide diagnostic only if it was automatically opened before our render callback.
 globalThis.__pwDiag?.fermer?.();cover(doc,info,kind);
 const dialog=el(doc,'dialog','pw-outcome-dialog');dialog.id=id;dialog.dataset.pwCover='';coverVars(dialog,info);
 dialog.setAttribute('aria-labelledby',id+'-title');const card=el(doc,'article','pw-outcome-card');card.append(stamp(doc,info,kind,kindLabel));
 const heading=el(doc,'h2',null,title||(info.nonMission&&kind!=='technical'?(kind==='success'?'Session accomplie':'Session terminée'):titles[kind]));heading.id=id+'-title';
 card.append(heading,el(doc,'p','pw-outcome-chapter',info.title));
 if(description)card.append(el(doc,'p','pw-outcome-detail',description));
 const nav=el(doc,'nav','pw-outcome-actions');nav.setAttribute('aria-label','Actions');
 let chosen=false;function release(){unregister();if(dialog.open)dialog.close();dialog.remove();unlock(doc,kind);}
 function invoke(action,e){if(chosen||action.disabled)return;if(action.href&&!action.action)return;
  e?.preventDefault();chosen=true;release();if(action.action)action.action();else if(action.href)doc.location.assign(action.href);}
 for(const [i,a] of actions.entries()){
  const b=el(doc,a.href&&!a.action?'a':'button',null,a.label);if(!a.href||a.action)b.type='button';else b.href=a.href;
  if(a.primary??i===0)b.dataset.primary='';if(a.disabled){b.disabled=true;b.setAttribute('aria-disabled','true');}
  // Keep the modal locked until navigation or explicit resume, not the first touch.
  b.addEventListener('click',e=>invoke(a,e),{once:false});nav.append(b);
 }
 card.append(nav);if(kind==='technical')card.append(diagnosticsBox(doc,diagnostics,detail));dialog.append(card);
 dialog.addEventListener('cancel',e=>e.preventDefault());dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();}});
 doc.body.append(dialog);const unregister=menuPadRegister(dialog,{back:()=>{const a=actions.find(a=>a.back);if(a)invoke(a);}});
 dialog.pwRelease=release;dialog.showModal();
 return dialog;
}
export function showMissionResult(opts){return present(opts);}
export function showMissionInterruption({error,mission,characterId,onReload,onHome,checkpoint=true,detail,diagnostics,description,reloadLabel,safeReloadLabel='Recharger en mode sûr',homeLabel='Retour à l’accueil',onSafeReload,onSafe,waiting=false,refresh=false,live=false,doc=globalThis.document}={}){
 const href=doc.location.href,info=missionOutcomeInfo(mission,characterId,href),primary=onReload||(()=>doc.location.replace(interruptionURL(href,{checkpoint,safe:false})));
 const home=onHome||(()=>doc.location.assign(outcomeReturnURL(href,characterId)));
 const actions=[{label:reloadLabel||(checkpoint?'Reprendre au dernier checkpoint':'Recharger'),action:primary,primary:true,disabled:waiting},
  {label:safeReloadLabel,action:onSafeReload||onSafe||(()=>doc.location.replace(interruptionURL(href,{checkpoint,safe:true})))},
  {label:homeLabel,action:home,back:true}];
 return present({kind:'technical',mission,characterId,doc,refresh,description:description||(info.nonMission?'L’affichage 3D a été interrompu. Il ne s’agit pas d’un résultat de partie. Les sauvegardes déjà effectuées restent disponibles.':live?'L’affichage est de nouveau disponible. La mission peut reprendre au même point.':checkpoint?'L’affichage 3D a été interrompu. Ce n’est pas une défaite. Le dernier point de contrôle est conservé.':'L’affichage 3D n’a pas pu démarrer. Aucune progression de mission n’a été validée.'),actions,detail:detail||String(error?.message||error||'Contexte graphique interrompu'),diagnostics});
}

export function dismissMissionInterruption(doc=globalThis.document){const d=doc?.getElementById(modalIds.technical);if(d?.open){d.pwRelease?.();return true;}return false;}

const activeSessionSheets=new WeakMap();
export function mountSessionOutcomeAppearance(dialog,{mission,characterId,kind='success',kindLabel}={}){
 if(!dialog?.open)return null;
 activeSessionSheets.get(dialog)?.();
 const doc=dialog.ownerDocument||document,info=missionOutcomeInfo(mission,characterId,doc.location.href);
 styles(doc);coverVars(dialog,info);dialog.dataset.pwSessionOutcome='';cover(doc,info,kind);
 const header=stamp(doc,info,kind,kindLabel);header.dataset.pwSessionHeader='';dialog.prepend(header);
 const cleanup=()=>{observer.disconnect();dialog.removeEventListener('close',cleanup);header.remove();delete dialog.dataset.pwSessionOutcome;unlock(doc,kind);activeSessionSheets.delete(dialog);};
 const observer=new MutationObserver(()=>{if(!dialog.isConnected||!dialog.open)cleanup();});
 observer.observe(dialog,{attributes:true,attributeFilter:['open']});dialog.addEventListener('close',cleanup,{once:true});activeSessionSheets.set(dialog,cleanup);
 return cleanup;
}
