// The production level loads the V50 packed program via niveau20.html.
// This small, strict, versioned overlay fixes continuity without repacking assets.
const prefix='pw-convergence-v32-cp-',previewPrefix='pw-convergence-preview-v32-cp-';
const heroes=['ghju','lylu'];
const phases=['centralDown','centralReturn','gallery','down','terrace'];
export function isM20Campaign(search='',storage=null){
 const q=new URLSearchParams(search);let replay=false;
 try{replay=storage?.getItem('pink-wars-story-mode-v1')==='replay';}catch{}
 return !replay&&q.get('source')!=='replay'&&q.get('source')!=='exploration'&&q.get('replay')!=='1'&&q.get('official')!=='0'&&!['creator','drone','aerial','debug','preview','rehearsal'].some(k=>q.has(k));
}
export function scopeM20Storage(storage,{official=false,ephemeral=false}={}){
 if(official&&storage)return storage;
 const shadow=new Map(),isCheckpoint=k=>heroes.some(h=>k===prefix+h),mapped=k=>isCheckpoint(k)?previewPrefix+k.slice(prefix.length):k;
 return {
  getItem(key){const k=mapped(key);if(shadow.has(k))return shadow.get(k);if(ephemeral&&isCheckpoint(key))return null;try{return storage?.getItem(k)??null;}catch{return null;}},
  setItem(key,value){const k=mapped(key);if(!ephemeral&&storage&&isCheckpoint(key)){storage.setItem(k,String(value));return;}shadow.set(k,String(value));},
  removeItem(key){const k=mapped(key);if(!ephemeral&&storage&&isCheckpoint(key)){storage.removeItem(k);return;}shadow.set(k,null);}
 };
}
export function readM20CampaignSave(hero,storage){
 if(!heroes.includes(hero)||!storage)return null;
 try{const p=JSON.parse(storage.getItem(prefix+hero)||'null');
  return p?.version===1&&phases.includes(p.phase)&&Number.isFinite(p.p?.x)&&Number.isFinite(p.p?.y)&&Number.isFinite(p.p?.z)&&p.p.x>=-180&&p.p.x<=103&&p.p.z>=70&&p.p.z<=151&&p.p.y>=-20&&p.p.y<=13&&(p.endingCut===undefined||typeof p.endingCut==='boolean')&&(p.endingCut!==true||p.phase==='terrace')?p:null;
 }catch{return null;}
}
function one(code,from,to){
 const at=code.indexOf(from);if(at<0||code.indexOf(from,at+from.length)>=0)throw Error('Convergence : ancre de continuité invalide : '+from.slice(0,100));
 return code.slice(0,at)+to+code.slice(at+from.length);
}
export function patchM20Continuity(original){
 const files={...original},entry='v32-campaign-entry.mjs',mission='m20-brief-mission-v11.mjs';
 let e=files[entry],m=files[mission];
 const E=(a,b)=>{e=one(e,a,b);},M=(a,b)=>{m=one(m,a,b);};
 E("const campaignStorage=(()=>{try{return campaign?globalThis.localStorage||null:null}catch{return null}})();",`import {scopeM20Storage,isM20Campaign} from 'pw/m20-continuity.js';
const durableStorage=(()=>{try{return campaign?globalThis.localStorage||null:null}catch{return null}})();
const campaignOfficial=campaign&&isM20Campaign(location.search,durableStorage);
const campaignStorage=scopeM20Storage(durableStorage,{official:campaignOfficial,ephemeral:params.has('debug')});`);
 E('let playerControl=null,','let filmGeneration=0;\nlet playerControl=null,');
 E('function closeFinalFilm(){film?.close?.();','function closeFinalFilm(){filmGeneration++;film?.close?.();');
 E('if(!campaign||film||filmOpening)return;comms?.clear?.();','if(!campaign||film||filmOpening)return;const request=++filmGeneration;comms?.clear?.();');
 E('if(!filmOpening)return;','if(request!==filmGeneration||!filmOpening)return;');
 E("}catch(error){console.warn('Convergence : épilogue',error);closeFinalFilm();status.textContent='Épilogue momentanément indisponible.';}finally{filmOpening=false;}}", "}catch(error){if(request===filmGeneration){console.warn('Convergence : épilogue',error);closeFinalFilm();status.textContent='Épilogue momentanément indisponible.';}}finally{if(request===filmGeneration)filmOpening=false;}}");
 E('if(!finalized){recordHideoutArrival({characterId:selected,level:20,game,completed:true});refugeCycleFinalURL=globalThis.__PW_M20_REFUGE_CYCLE?.missionReturnURL(selected,{level:20,suit:game.nano?.profile?.equippedSuit,weapon:game.weaponIndex});finalized=true;}', 'if(!finalized){if(campaignOfficial){recordHideoutArrival({characterId:selected,level:20,game,completed:true});refugeCycleFinalURL=globalThis.__PW_M20_REFUGE_CYCLE?.missionReturnURL(selected,{level:20,suit:game.nano?.profile?.equippedSuit,weapon:game.weaponIndex});}finalized=true;}');
 E('function openRun(){',`let launchPending=false,launchFresh=false;
function prepareM20Launch(fresh){launchPending=campaign;launchFresh=!!fresh;}
function commitM20Launch(){
 if(!launchPending||renderer?.getContext?.()?.isContextLost?.())return;launchPending=false;
 if(launchFresh&&valley?.active)mission?.clearSaved?.();
 params.set('resume','1');const url=new URL(location.href);url.searchParams.set('resume','1');
 try{history.replaceState(history.state,'',url.href);}catch{}
}
function m20ReplayMenu(){const q=new URLSearchParams({screen:'chapters',character:selected});for(const name of ['suit','quality','renderer'])if(params.has(name))q.set(name,params.get(name));return './index.html?'+q;}
function openRun(){`);
 E("if(loading)return;loading=true;paused=true;valley=null;","if(loading)return;loading=true;paused=true;valley=null;launchPending=false;");
 E("  choice='start';","  const launchWasFresh=choice==='restart'||params.get('resume')==='0';\n  choice='start';");
 E("openRun();if(valley.active)sayNative('s0-0');","openRun();if(valley.active)sayNative('s0-0');prepareM20Launch(launchWasFresh);");
 E('renderer.render(scene,camera);','renderer.render(scene,camera);commitM20Launch();');
 E("$('#reset').onclick=()=>{choice='restart';mission?.clearSaved?.();modal('welcome','Convergence','Repartir depuis le premier pas dans la vallée.');};", "$('#reset').onclick=()=>{if(pauseMode==='done'){const url=new URL(location.href);url.searchParams.set('source','replay');url.searchParams.set('resume','0');url.searchParams.delete('official');url.searchParams.delete('route');location.assign(url.href);return;}choice='restart';modal('welcome','Convergence','Repartir depuis le premier pas dans la vallée.');};");
 E("$('#home-link').onclick=()=>location.assign(refugeCycleFinalURL||hideoutURL({characterId:selected,level:20}));","$('#home-link').onclick=()=>location.assign(campaignOfficial?(refugeCycleFinalURL||hideoutURL({characterId:selected,level:20})):m20ReplayMenu());");
 M("import {createReleaseGate} from 'pw/m20-consent-gold.mjs';","import {createReleaseGate} from 'pw/m20-consent-gold.mjs';\nimport {readM20CampaignSave} from 'pw/m20-continuity.js';");
 M("const read=()=>{if(!campaign||!realStorage)return null;try{const p=JSON.parse(realStorage.getItem(saveKey)||'null');return p?.version===1&&['centralDown','gallery','down','terrace'].includes(p.phase)&&Number.isFinite(p.p?.x)&&Number.isFinite(p.p?.y)&&Number.isFinite(p.p?.z)&&p.p.x>=-180&&p.p.x<=103&&p.p.z>=70&&p.p.z<=151&&p.p.y>=-20&&p.p.y<=13?p:null;}catch{return null;}};",'const read=()=>campaign?readM20CampaignSave(character,realStorage):null;');
 // The native configureWeaponAccess() initializes its own profile before the supplied
 // storage is applied; invalidate that cached profile only when it belongs to a different scope.
 M("game.reset(character);game.configureWeaponAccess({mode:'campaign',level:20});configureNanoForge(game,{storage,allowCreator:false});", "game.reset(character);game.configureWeaponAccess({mode:'campaign',level:20});if(game.nano?.storage!==storage)game.nano=null;configureNanoForge(game,{storage,allowCreator:false});");
 M("distributionVerified=true;switchTo('centralReturn');notice('DISTRIBUTION VÉRIFIÉE · RETOUR AU HANGAR');", "distributionVerified=true;switchTo('centralReturn');checkpoint('Distribution vérifiée');notice('DISTRIBUTION VÉRIFIÉE · RETOUR AU HANGAR');");
 M("opened=true;updateWorld();notice('SAS OUVERT · RAMPE VERS PRIME');", "opened=true;updateWorld();checkpoint('Sas ouvert',checkPoint);notice('SAS OUVERT · RAMPE VERS PRIME');");
 files[entry]=e;files[mission]=m;return files;
}
