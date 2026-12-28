// One lightweight, native progress indicator, matching the Refuge.
// All values are completed startup milestones, not elapsed time or network %.
export const clampProgress=v=>Math.max(0,Math.min(1,Number(v)||0));
export function chapterLoadingStage(label=''){
 const s=label.toLowerCase(),fraction=s.match(/(\d+)\s*\/\s*(\d+)/),f=fraction&&Number(fraction[2])>0?clampProgress(Number(fraction[1])/Number(fraction[2])):0;
 if(/impossible|erreur|échec|interrompu|réessaie/.test(s))return null;
 if(/prêt à jouer|secteur prêt/.test(s))return 1;
 if(/préparation de l.image|premier rendu/.test(s))return .88+.10*f;
 if(/gardiens|unités de campagne/.test(s))return .82;
 if(/armes, commandes|jouabilité/.test(s))return .75;
 if(/géométrie blender|modèles blender/.test(s))return .60+.12*f;
 if(/registre familial/.test(s))return .56;
 if(/matériaux et personnages/.test(s))return .50;
 if(/décor blender/.test(s))return .24+.46*f;
 if(/textures/.test(s))return .19;
 if(/construction|chargement du|chargement des|complexe janus/.test(s))return .24;
 if(/préparation du moteur/.test(s))return .08;
 return 0;
}
const css=new URL('./refuge-loading-progress.css?v=1',import.meta.url).href;
export function ensureRefugeLoadingStyle(doc=document){
 if(!doc.querySelector||!doc.createElement||!doc.head||doc.querySelector('[data-pw-refuge-loading-style]'))return;
 const link=doc.createElement('link');link.rel='stylesheet';link.href=css;link.dataset.pwRefugeLoadingStyle='';doc.head.append(link);
}
export function createRefugeLoadingProgress(root,{doc=document,label='Préparation du secteur…',home='./index.html?screen=chapters',retry=true}={}){
 ensureRefugeLoadingStyle(doc);
 const box=doc.createElement('div');box.className='pw-refuge-load';box.dataset.loadingState='loading';
 const meter=doc.createElement('progress');meter.className='pw-refuge-progress';meter.max=1;meter.value=0;meter.setAttribute('aria-label','Progression du chargement');
 const status=doc.createElement('p');status.className='pw-refuge-load-status';status.setAttribute('role','status');status.textContent=label;
 const percent=doc.createElement('span');percent.className='pw-refuge-load-value';percent.textContent='0 %';
 const row=doc.createElement('div');row.className='pw-refuge-load-row';row.append(status,percent);
 const controls=doc.createElement('div');controls.className='pw-refuge-load-actions';
 const again=doc.createElement('button');again.type='button';again.textContent='Réessayer';again.hidden=true;again.onclick=()=>location.reload();
 const back=doc.createElement('a');back.href=home;back.textContent='Retour aux chapitres';controls.append(again,back);box.append(meter,row,controls);root.append(box);
 let value=0,failed=false,slowTimer;
 const clearSlow=()=>clearTimeout(slowTimer);
 const armSlow=()=>{clearSlow();if(!retry||failed||value>=1)return;slowTimer=setTimeout(()=>{if(!box.hidden){again.hidden=false;box.dataset.loadingState='slow';status.textContent=label+' · connexion ou préparation lente';}},25000);};
 function set(v,text){
  if(failed)return;const next=Math.max(value,clampProgress(v)),changed=next!==value||text&&text!==label;
  value=next;meter.value=value;percent.textContent=Math.floor(value*100)+' %';
  if(text){label=text;status.textContent=text;}
  if(changed){box.dataset.loadingState='loading';again.hidden=true;armSlow();}
 }
 function finish(){set(1,'Secteur prêt');clearSlow();box.dataset.loadingState='ready';}
 function fail(text){failed=true;clearSlow();box.hidden=false;box.dataset.loadingState='error';const message=String(text||'Chargement interrompu');status.textContent=/failed to fetch|importing a module script failed|load failed|networkerror/i.test(message)?'Fichiers du niveau indisponibles. Vérifie la connexion puis réessaie.':message.replace(/https?:\/\/[^\s]+/g,'[ressource]').slice(0,200);again.hidden=!retry;}
 function hide(){clearSlow();box.hidden=true;}
 function show(){box.hidden=false;armSlow();}
 function reset(text='Préparation du secteur…'){failed=false;value=0;meter.value=0;percent.textContent='0 %';label=text;status.textContent=text;box.dataset.loadingState='loading';again.hidden=true;show();}
 armSlow();return {root:box,meter,status,retryButton:again,set,finish,fail,hide,show,reset,get progress(){return value;}};
}
// Decorated chapter pages already provide explicit phase labels and a disabled
// start button. Mirror their true stages; never count a missing scene as loaded.
export function observeChapterLoading(shade,status,start,{doc=document,manual=false}={}){
 const ui=createRefugeLoadingProgress(shade,{doc});
 let active=!manual,finished=false;
 if(manual)ui.hide();else ui.set(.02,'Ouverture du chapitre…');
 const sync=()=>{
  const text=status?.textContent?.trim()||'';
  if(shade.hidden||shade.style.display==='none'||shade.classList.contains('ended')||shade.classList.contains('lost')){
   if(active&&!finished&&shade.style.display==='none'){ui.finish();finished=true;}
   ui.hide();return;
  }
  if(finished)return;
  if(/erreur|impossible|échec|interrompu|réessaie/i.test(text)){ui.fail(text);return;}
  if(start?.disabled&&!active){active=true;ui.show();}
  if(!active)return;
  const phase=chapterLoadingStage(text);
  if(phase!==null&&phase>0)ui.set(phase,text);
 };
 const observer=new MutationObserver(sync);
 if(status)observer.observe(status,{childList:true,characterData:true,subtree:true});
 if(start)observer.observe(start,{attributes:true,attributeFilter:['disabled']});
 observer.observe(shade,{attributes:true,attributeFilter:['hidden','style','class']});sync();
 return ui;
}
