import {ensureRefugeLoadingStyle} from './refuge-loading-progress.js?v=1';
import {chapterCover,chapterPortraitCover} from './mission-briefing.js?v=20261226-cinema-hd-2';
/* Loading overlay for Pink Wars. No timers/fake network percentages:
   bar advances only when the engine completes actual initialization steps. */
export const SCENARIO_LOADING_ART = Object.freeze({
  noxlab: Object.freeze({
    src:'art/loading/nox-1-laboratoire.webp',portrait:'art/loading/nox-1-laboratoire-portrait.webp',
    fallback:'art/loading/nox-1-laboratoire.webp',eyebrow:'AEGIS / RÉÉDUCATION MOTRICE',
    title:'Laboratoire NOX-1',description:'Sortie du berceau. Dix épreuves pour réapprendre à bouger.'
  }),
  training: {src:'art/loading/stand-de-tir-hq.avif?v=20261226-cinema-hd-2',portrait:'art/loading/stand-de-tir-portrait.webp?v=20261226-cinema-hd-2',fallback:'art/loading/stand-de-tir.avif?v=20261226-cinema-hd-2',title:'Stand de tir',description:'Centre de qualification · chargement des équipements et des cibles.'},
  arena: {src:'art/loading/arene-hq.avif?v=20261226-cinema-hd-2',portrait:'art/loading/arene-portrait.webp?v=20261226-cinema-hd-2',fallback:'art/loading/arene.avif?v=20261226-cinema-hd-2',title:'Arène · Survie',description:'Vingt vagues d’ORDRE · initialisation des tourelles et de l’arène fortifiée.'}
});
// A <picture> source wins over img.src on iPhone (portrait). Each mode that has
// its own portrait art installs it; every other mode gets the campaign source
// back, so a dedicated wallpaper can never leak into another mode, and the
// campaign portrait can never replace a dedicated one (stand de tir, arène).
const originalPortraits=new WeakMap();
const CINEMA_CHAPTERS=Object.freeze({campaign:1,campaign2:2,campaign3:3,campaign4:4,ligne9:5,campaign6:6,foret:7,campaign8:8,campaign9:9,campaign10:10,campaign11:11,campaign12:12,campaign13:13,campaign14:14,campaign15:15,campaign16:16,campaign17:17,campaign18:18,campaign19:19,campaign20:20});
export const cinemaChapterForMode = mode => CINEMA_CHAPTERS[mode] || null;
export function syncLoadingPortrait(img,mode){
 const portrait=img?.closest('picture')?.querySelector('source[media*="portrait"]');
 if(!portrait)return;
 if(!originalPortraits.has(portrait))originalPortraits.set(portrait,portrait.getAttribute('srcset'));
 const n=cinemaChapterForMode(mode);
 img.dataset.pwNewCover=String(!!n||mode==='training'||mode==='arena');
 const src=SCENARIO_LOADING_ART[mode]?.portrait??(n?chapterPortraitCover(n):originalPortraits.get(portrait));
 if(src===null)portrait.removeAttribute('srcset');
 else if(portrait.getAttribute('srcset')!==src)portrait.setAttribute('srcset',src);
}
export function syncNoxLabPortrait(img,active){syncLoadingPortrait(img,active?'noxlab':null);}
const byId=id=>document.getElementById(id);
export function setLoadingProgress(value,description=''){
 const root=byId('loading-screen');if(!root)return;
 const fill=byId('loading-progress'),progress=byId('loading-progress-track'),val=byId('loading-value');
 const n=Math.min(100,Math.max(0,Number(value)||0));
 if(fill)fill.style.transform='scaleX('+(n/100)+')';
 if(progress){if(progress.localName==='progress')progress.value=n;progress.setAttribute('aria-valuenow',String(Math.round(n)));progress.setAttribute('aria-valuetext',description||('Étape '+Math.round(n)+' sur 100'));}
 if(val)val.textContent=Math.round(n)+' %';
 if(description && byId('loading-status'))byId('loading-status').textContent=description;
 root.classList.toggle('pw-load-complete',n===100);
}
export function beginScenarioLoading(mode,characterId='ghju',status='Initialisation du secteur…'){
 const root=byId('loading-screen');if(!root)return;ensureRefugeLoadingStyle();
 const img=root.querySelector('img[data-character-art]');
 const cfg=SCENARIO_LOADING_ART[mode];
 root.dataset.mode=mode;
 syncLoadingPortrait(img,mode);
 if(cfg){
  const eyebrow=root.querySelector('.loading-copy .eyebrow');
  if(eyebrow)eyebrow.textContent=cfg.eyebrow||(mode==='training'?'CENTRE DE QUALIFICATION / VESPER':'MODE SURVIE / VESPER');
  if(img){img.onerror=()=>{img.onerror=null;if(img.getAttribute('src')!==cfg.fallback)img.src=cfg.fallback;};img.src=cfg.src;}
  if(byId('loading-title'))byId('loading-title').textContent=cfg.title;
  if(byId('loading-description'))byId('loading-description').textContent=cfg.description;
 }else if(img){
  const eyebrow=root.querySelector('.loading-copy .eyebrow');
  if(eyebrow)eyebrow.textContent='PRÉPARATION DU SECTEUR';
  img.onerror=null;
  img.src=chapterCover(cinemaChapterForMode(mode))||img.dataset[characterId==='lylu'?'lyluSrc':'ghjuSrc']||img.getAttribute('src');
 }
 root.hidden=false;
 setLoadingProgress(0,status);
}
export async function endScenarioLoading({completed=true}={}){
 const root=byId('loading-screen');if(!root)return;
 if(completed) setLoadingProgress(100,'Secteur prêt · synchronisation terminée');
 await new Promise(resolve=>requestAnimationFrame(resolve));
 root.hidden=true;
}
