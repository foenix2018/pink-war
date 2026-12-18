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
 function measure(){
  var vv=win.visualViewport,h=Math.round(win.innerHeight||0),w=Math.round(win.innerWidth||0);
  // pincer pour zoomer réduit visualViewport : on ne s'en sert que pour agrandir, jamais pour rétrécir.
  if(vv&&vv.scale<=1.01){h=Math.max(h,Math.round(vv.height||0));w=Math.max(w,Math.round(vv.width||0));}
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
  state:function(){return {vw:root.style.getPropertyValue('--pw-vw'),vh:root.style.getPropertyValue('--pw-vh')};}
 });
})();
