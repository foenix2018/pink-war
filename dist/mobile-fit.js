/* PINK WARS — plein écran adaptatif mobile (iPhone, Android, iPad ; Safari ou écran d'accueil).
 *
 * Une seule règle pour toutes les pages de jeu : la page et son canvas occupent exactement la surface
 * visible, sans bande noire en bas. Le correctif iPhone 14 Pro de la v3.86 (`100vw × 100dvh`) n'existait
 * que page par page ; les chapitres 1 et 2, la forêt, etc. gardaient `height:100%`, d'où la bande.
 *
 * Ce module est ADDITIF : il ne retire aucune règle de page.
 *  - la hauteur retenue est `max(100dvh, innerHeight mesuré)` : jamais plus petite que le correctif v3.86,
 *    jamais plus petite que la surface visible quand Safari annonce une hauteur périmée après une rotation ;
 *  - `viewport-fit=cover` est imposé (sans lui, Safari laisse des bandes noires sous la barre d'accueil) ;
 *  - les variables --pw-vw / --pw-vh sont remesurées à chaque rotation, redimensionnement ou retour d'onglet.
 * Les commandes tactiles restent dans les zones de sécurité (env(safe-area-inset-*)) définies par chaque page.
 */
(function(){
 'use strict';
 var win=window,doc=document,root=doc.documentElement;
 if(!root||root.hasAttribute('data-pw-fit'))return;
 root.setAttribute('data-pw-fit','');

 // 1. viewport-fit=cover : la page peut se dessiner sous l'encoche et la barre d'accueil.
 try{
  var meta=doc.querySelector('meta[name="viewport"]');
  if(!meta){
   meta=doc.createElement('meta');meta.setAttribute('name','viewport');
   meta.setAttribute('content','width=device-width,initial-scale=1,viewport-fit=cover');
   (doc.head||root).appendChild(meta);
  }else{
   var content=meta.getAttribute('content')||'';
   if(!/viewport-fit\s*=/.test(content))meta.setAttribute('content',content.replace(/[\s,]+$/,'')+',viewport-fit=cover');
  }
 }catch(e){}

 // 2. Règle commune (le canvas principal des pages de jeu : #game, #world ou #view).
 var H='max(100dvh,var(--pw-vh,0px))',W='max(100vw,var(--pw-vw,0px))';
 var canvases='html[data-pw-fit] canvas#game,html[data-pw-fit] canvas#world,html[data-pw-fit] canvas#view';
 var css=
  'html[data-pw-fit],html[data-pw-fit] body{width:100%;height:100%;min-height:100%}'+
  '@supports(height:100dvh){'+
   'html[data-pw-fit],html[data-pw-fit] body{height:'+H+';min-height:'+H+'}'+
   canvases+'{position:fixed;top:0;left:0;right:auto;bottom:auto;width:'+W+';height:'+H+'}'+
   'html[data-pw-fit] body.pw-immersion-hud .pw-hud{height:'+H+';min-height:'+H+';bottom:auto}'+
  '}'+
  '@supports not (height:100dvh){'+
   canvases+'{position:fixed;top:0;left:0;right:auto;bottom:auto;width:100%;height:var(--pw-vh,100%)}'+
  '}';
 try{
  var style=doc.createElement('style');style.id='pw-mobile-fit';style.textContent=css;
  (doc.head||root).appendChild(style);
 }catch(e){}

 // 3. Mesure de la surface visible, remise à jour à chaque changement (Safari annonce parfois
 //    l'ancienne hauteur juste après une rotation : on remesure plusieurs fois).
 var last='';
 // Application ajoutée à l'écran d'accueil : la page occupe TOUT l'écran. WebKit y annonce parfois une hauteur
 // réduite de la zone de sécurité du haut (59 px sur iPhone 14 Pro) alors que le contenu se dessine sous la barre
 // d'état : bande sombre de 59 px en bas. Dans ce mode seulement, la taille de l'écran sert de plancher.
 function standalone(){
  try{if(win.navigator&&win.navigator.standalone===true)return true;}catch(e){}
  try{return !!(win.matchMedia&&(win.matchMedia('(display-mode: standalone)').matches||win.matchMedia('(display-mode: fullscreen)').matches));}catch(e){return false;}
 }
 function screenFloor(){
  var s=win.screen;if(!s)return null;
  var a=Math.round(s.width||0),b=Math.round(s.height||0);if(!a||!b)return null;
  var landscape=false;
  try{landscape=win.matchMedia('(orientation: landscape)').matches;}catch(e){landscape=(win.innerWidth||0)>(win.innerHeight||0);}
  var lo=Math.min(a,b),hi=Math.max(a,b);
  return landscape?{w:hi,h:lo}:{w:lo,h:hi};
 }
 var probe=null,probeAt=0;
 function topInset(){
  // zone de sécurité du haut (encoche / Dynamic Island), mesurée avec un élément invisible.
  try{
   if(!probe){probe=doc.createElement('div');probe.setAttribute('aria-hidden','true');
    probe.style.cssText='position:fixed;left:0;top:0;width:1px;height:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none';}
   if(!probe.parentNode){var host=doc.body||root;host.appendChild(probe);}
   return Math.round(probe.getBoundingClientRect().height)||0;
  }catch(e){return 0;}
 }
 function measure(){
  var vv=win.visualViewport,h=Math.round(win.innerHeight||0),w=Math.round(win.innerWidth||0);
  // pincer pour zoomer réduit visualViewport : on ne s'en sert que pour agrandir, jamais pour rétrécir.
  if(vv&&vv.scale<=1.01){h=Math.max(h,Math.round(vv.height||0));w=Math.max(w,Math.round(vv.width||0));}
  var f=screenFloor();
  // plancher plausible seulement : même largeur (à 2 px), hauteur d'au plus 120 px de plus que la mesure.
  if(f&&Math.abs(f.w-w)<=2&&f.h>h&&f.h-h<=120){
   // Application à l'écran d'accueil, OU écart égal à la zone de sécurité du haut (±3 px) : seul ce défaut
   // précis rétrécit la fenêtre de cette valeur (une barre d'outils de Safari donne un autre écart).
   if(standalone()||Math.abs((f.h-h)-topInset())<=3)h=f.h;
  }
  if(!h||!w)return;
  var key=w+'x'+h;if(key===last)return;last=key;
  root.style.setProperty('--pw-vw',w+'px');root.style.setProperty('--pw-vh',h+'px');
 }
 var timers=[];
 function settle(){
  measure();
  while(timers.length)clearTimeout(timers.pop());
  [60,180,400,800,1500].forEach(function(ms){timers.push(setTimeout(function(){measure();if(ms>=400)try{win.scrollTo(0,0);}catch(e){}},ms));});
 }
 measure();
 win.addEventListener('resize',settle,{passive:true});
 win.addEventListener('orientationchange',settle,{passive:true});
 win.addEventListener('pageshow',settle,{passive:true});
 doc.addEventListener('visibilitychange',function(){if(!doc.hidden)settle();},{passive:true});
 doc.addEventListener('fullscreenchange',settle,{passive:true});
 if(win.visualViewport){win.visualViewport.addEventListener('resize',settle,{passive:true});}
 if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',settle,{once:true});else settle();

 win.PW_FIT=Object.freeze({
  refresh:function(){last='';measure();},
  state:function(){return {vw:root.style.getPropertyValue('--pw-vw'),vh:root.style.getPropertyValue('--pw-vh'),standalone:standalone(),
   inner:[win.innerWidth,win.innerHeight],inset:topInset(),screen:win.screen?[win.screen.width,win.screen.height]:null};}
 });
 // ?fitdebug=1 : petit relevé à l'écran (pour comprendre une bande restante sur un appareil réel).
 try{
  if(/[?&]fitdebug=1/.test(win.location.search)){
   var box=doc.createElement('pre');
   box.style.cssText='position:fixed;left:6px;bottom:max(6px,env(safe-area-inset-bottom));z-index:2147483647;margin:0;padding:6px 8px;font:11px/1.35 monospace;color:#9ff;background:rgba(0,0,0,.72);border-radius:6px;pointer-events:none;white-space:pre';
   var tick=function(){var st=win.PW_FIT.state();box.textContent='standalone '+st.standalone+'\ninset '+st.inset+'\ninner '+st.inner.join('x')+'\nscreen '+(st.screen||[]).join('x')+'\nfit '+st.vw+' x '+st.vh+'\ndvh '+Math.round(root.getBoundingClientRect().height);};
   doc.addEventListener('DOMContentLoaded',function(){doc.body.appendChild(box);tick();setInterval(tick,700);},{once:true});
   if(doc.readyState!=='loading'){doc.body.appendChild(box);tick();setInterval(tick,700);}
  }
 }catch(e){}
})();
