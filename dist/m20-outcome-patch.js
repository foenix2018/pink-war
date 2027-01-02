// The shipped level 20 uses a packed V50 program. Keep the pack and its
// accepted cinematic, consent logic, checkpoint and progression untouched.
// Apply after all existing continuity / art / loading overlays.
export function patchM20Outcome(files){
 const next={...files},name='v32-campaign-entry.mjs';let s=next[name];
 if(typeof s!=='string')throw Error('Convergence : entrée manquante');
 const replace=(old,value)=>{if(s.split(old).length!==2)throw Error('Convergence : ancre résultat absente ou ambiguë '+old.slice(0,100));s=s.replace(old,value);};
 s="import {showMissionInterruption,showMissionResult} from 'pw/mission-outcome.js';\n"+s;
 replace("const title=$('#title'),desc=$('#desc'),status=$('#load'),banner=$('#banner'),bossUI=$('#boss'),bossBar=$('#boss-bar');",
 `const title=$('#title'),desc=$('#desc'),status=$('#load'),banner=$('#banner'),bossUI=$('#boss'),bossBar=$('#boss-bar');
 let outcomeRenderFailed=false;
 function m20Technical(error){
  if(outcomeRenderFailed)return;outcomeRenderFailed=true;
  paused=true;running=false;press=false;aim=false;keys.clear();touch?.reset();hud?.setVisible(false);document.exitPointerLock?.();sheet.hidden=true;
  if(finalized){if(film||filmOpening)closeFinalFilm();else m20Success();return;}
  showMissionInterruption({error,mission:20,characterId:selected,checkpoint:params.get('resume')==='1'});
 }
 surface.addEventListener('webglcontextlost',event=>{event.preventDefault();m20Technical(Error('Contexte WebGL perdu'));});
 function m20Success(){
  sheet.hidden=true;hud?.setVisible(false);
  showMissionResult({kind:'success',mission:20,characterId:selected,description:'L’autorité humaine est restaurée. Retrouve AEGIS ou revois l’épilogue.',actions:[
   {label:campaignOfficial?'Retour au refuge':'Retour aux chapitres',action:()=>$('#home-link').click(),primary:true},
   {label:'Revoir l’épilogue',action:()=>outcomeRenderFailed?location.assign('./epilogue.html?character='+selected):$('#epilogue-replay').click()},
   {label:'Accueil',action:()=>location.assign('./index.html?character='+selected),back:true}
  ]});
 }`);
 // Preserve the existing down-state handler, which restarts either the valley
 // segment or the actual persisted mission checkpoint.
 replace("$('#reset').hidden=mode==='welcome';$('#launch').hidden=mode==='done';status.textContent='';if(campaign){$('#home-link').hidden=mode==='welcome';$('#epilogue-replay').hidden=mode!=='done';$('#view-toggle').hidden=mode!=='paused';}",
 "$('#reset').hidden=mode==='welcome';$('#launch').hidden=mode==='done';status.textContent='';if(campaign){$('#home-link').hidden=mode==='welcome';$('#epilogue-replay').hidden=mode!=='done';$('#view-toggle').hidden=mode!=='paused';if(mode==='down'){sheet.hidden=true;showMissionResult({kind:'failure',title:'Hors de combat',mission:20,characterId:selected,description:'Reprends au dernier point de contrôle.',actions:[{label:'Reprendre au dernier checkpoint',action:()=>$('#launch').click(),primary:true},{label:'Retour à l’accueil',action:()=>location.assign('./index.html?character='+selected),back:true}]});}}");
 replace("$('#m20-film').hidden=true;$('#epilogue-close').hidden=true;sheet.hidden=false;$('#epilogue-replay').hidden=false;}",
 "$('#m20-film').hidden=true;$('#epilogue-close').hidden=true;sheet.hidden=false;$('#epilogue-replay').hidden=false;if(finalized)m20Success();}");
 // Retain original boot failure logging / loading diagnostics, add a separate
 // error surface. Never credit the mission in this path.
 const begin=s.indexOf("}catch(e){title.textContent='Chargement impossible';");
 if(begin<0)throw Error('Convergence : erreur de démarrage introuvable');
 const end=s.indexOf('console.error(e);}',begin);if(end<0)throw Error('Convergence : erreur de démarrage incomplète');
 s=s.slice(0,end)+s.slice(end).replace('console.error(e);}','console.error(e);m20Technical(e);}');
 // Stop frame scheduling on loss, and catch any previously uncaught rendering
 // exception across the normal or epilogue scenes.
 replace('function loop(ms){','function loop(ms){if(outcomeRenderFailed)return;try{');
 const tail='performanceMeter.frame(ms,!paused,valley?.active?\'vallée\':mission.phase,v39Optimization?.lastCull);';
 replace(tail,tail+'}catch(error){m20Technical(error);}');
 next[name]=s;return next;
}
