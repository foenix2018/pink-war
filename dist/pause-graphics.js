import {MISSION_QUALITY_OPTIONS,readMissionQuality,rememberMissionQuality,missionQualityURL} from './mission-quality.js';

const controllers=new WeakMap();
export function registerPauseGraphics(canvas,api){
 if(!canvas)return ()=>{};
 controllers.set(canvas,api);
 return ()=>{if(controllers.get(canvas)===api)controllers.delete(canvas);};
}
function activeController(doc){
 const canvases=[...doc.querySelectorAll('canvas')].filter(c=>c.isConnected&&c.getClientRects().length&&controllers.has(c));
 return canvases.sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight).map(c=>controllers.get(c))[0];
}
export function createPauseGraphics(doc=document){
 const root=doc.createElement('fieldset');
 root.dataset.pauseGraphics='';root.setAttribute('aria-label','Graphismes');
 root.style.cssText='min-inline-size:0;margin:8px 0;padding:8px;border:1px solid #d4bdd455;border-radius:10px;display:grid;gap:6px;max-width:100%;';
 const legend=doc.createElement('legend');legend.textContent='Graphismes';
 const choices=doc.createElement('div');choices.style.cssText='display:flex;flex-wrap:wrap;gap:5px';
 const note=doc.createElement('small');note.setAttribute('aria-live','polite');note.style.cssText='line-height:1.35;opacity:.85';
 const current=()=>doc.defaultView?.location;
 const buttons=MISSION_QUALITY_OPTIONS.map(([value,label])=>{
  const button=doc.createElement('button');button.type='button';button.dataset.graphicsQuality=value;button.textContent=label;
  button.style.cssText='min-height:44px;font:inherit;font-size:.81rem;letter-spacing:0;text-transform:none;padding:6px 9px;border:1px solid #d4bdd455;border-radius:8px;color:#fff;';
  button.addEventListener('click',()=>{
   const loc=current(),api=activeController(doc);if(!api||!loc)return;
   const quality=rememberMissionQuality(value);
   try{doc.defaultView.history.replaceState(doc.defaultView.history.state,'',missionQualityURL(loc.href,quality));}catch{}
   api.apply(quality);
   refresh();
   note.textContent='Appliqué sans recharger. Les textures et modèles changent au prochain chargement.';
  });
  choices.append(button);return button;
 });
 function refresh(){
  const controller=activeController(doc),available=!!controller;
  const selected=controller?.quality?.()??readMissionQuality(current()?.search);
  buttons.forEach(b=>{
   const pressed=b.dataset.graphicsQuality===selected;
   b.disabled=!available;b.setAttribute('aria-pressed',String(pressed));
   b.style.background=pressed?'#654157':'#191725';
  });
  note.textContent=available?'Résolution et effets 3D. Interface et sauvegarde inchangées.':'Le moteur graphique est en préparation.';
 }
 root.append(legend,choices,note);root.refresh=refresh;refresh();
 return root;
}
