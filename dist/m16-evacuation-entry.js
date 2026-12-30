// N16 film entry: choose the lightweight illustrated montage BEFORE any Three.js
// or renderer initialisation. All mission return semantics remain the original.
import {readEvacuation,markEvacuationSeen,readEvacuationMediaTime,markEvacuationMediaTime} from './m16-evacuation-route.js?v=85';
import {evacuationPresentation,legacyEvacuationURL,mountGoelandVideo} from './m16-goeland-animatic.js?v=91-shaheen';
import {addHideoutDebrief} from './hideout-links.js';
import './desktop-input.js';
import {menuPadRegister} from './menu-pad-navigation.js';
const $=id=>document.getElementById(id),state=readEvacuation({search:location.search});
let ended=false,controller=null,unregister=null;
let sound=true;try{sound=JSON.parse(localStorage.getItem('rosee-settings')||'{}').sound!==false;}catch{}
function finish(){
 if(ended)return;ended=true;controller?.dispose({save:false});unregister?.();$('evac-actions').hidden=true;$('loading').hidden=true;$('sub').hidden=true;$('fade').style.opacity=1;
 if(state.mission){
  markEvacuationSeen();const game={nano:{profile:{equippedSuit:state.suit}},weaponIndex:state.weapon};
  // Mission completion was recorded by niveau16.js, not by the film.
  addHideoutDebrief($('result'),{level:16,characterId:state.character,game,record:false});if(!$('result').open)$('result').showModal();
 }else $('replay').hidden=false;
}
$('again').onclick=()=>location.reload();
async function legacy(){
 // Only reached when the artwork cannot represent chosen suits, capture mode
 // requests the source scene, or the real media file cannot be played.
 try{await import('./m16-evacuation.js?v=91-legacy-shaheen-goeland1');}
 catch(error){console.error('Shaheen / secours 3D',error);$('loading-text').textContent='La séquence ne peut pas être affichée. Passer pour accéder au compte rendu.';$('progress').hidden=true;$('skip').onclick=finish;unregister=menuPadRegister($('evac-actions'),{back:finish,options:finish});}
}
const mode=evacuationPresentation(state,location.search);
if(mode==='seen')finish();
else if(mode==='legacy')void legacy();
else{
 controller=mountGoelandVideo(document,{sound,resumeAt:readEvacuationMediaTime(state),
  onPosition:t=>markEvacuationMediaTime(state,t),
  onFinish:finish,
  // Replace, rather than replay the 3D module in the same page. This releases
  // the media decoder before the legacy GPU scene and prevents duplicate handlers.
  onFallback:()=>location.replace(legacyEvacuationURL(location.href))
 });
 unregister=menuPadRegister($('evac-actions'),{back:finish,options:finish,
  candidates:()=>[controller.play,controller.pause,controller.ambience,controller.skip],
  initial:items=>items.find(x=>x===controller.play)||items.find(x=>x===controller.pause)||items[0]});
}
