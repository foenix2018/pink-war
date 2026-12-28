// The published N20 uses a packed V50 entry, not dist/niveau20.js.
// Patch its unique completion/return anchors and attach the shared display mode.
export function patchM20RefugeCycle(code){
 const replace=(from,to)=>{
  const at=code.indexOf(from);
  if(at<0||code.indexOf(from,at+from.length)>=0)throw Error('Convergence : ancre du cycle refuge invalide');
  code=code.slice(0,at)+to+code.slice(at+from.length);
 };
 replace('let shutdownAudioModule=null,shutdownAudio=null;', 'let shutdownAudioModule=null,shutdownAudio=null,refugeCycleFinalURL=null;');
 replace('recordHideoutArrival({characterId:selected,level:20,game,completed:true});finalized=true;',
  'recordHideoutArrival({characterId:selected,level:20,game,completed:true});refugeCycleFinalURL=globalThis.__PW_M20_REFUGE_CYCLE?.missionReturnURL(selected,{level:20,suit:game.nano?.profile?.equippedSuit,weapon:game.weaponIndex});finalized=true;');
 replace("$('#home-link').onclick=()=>location.assign(hideoutURL({characterId:selected,level:20}));",
  "$('#home-link').onclick=()=>location.assign(refugeCycleFinalURL||hideoutURL({characterId:selected,level:20}));");
 const rendererAnchor="renderer=new T.WebGLRenderer({canvas:surface,antialias:!matchMedia('(pointer:coarse)').matches,powerPreference:'high-performance'});";
 // Optional and fail closed: do not prevent loading a future packed episode.
 if(code.split(rendererAnchor).length===2)code=code.replace(rendererAnchor,rendererAnchor+"await hostImport('cel-renderer.js?v=1').then(m=>m.installCelRenderer(renderer,{three:T})).catch(e=>console.warn('Convergence : rendu original',e));");
 return code;
}
