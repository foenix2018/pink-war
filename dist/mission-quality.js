// Canonical renderer settings. Legacy links and room menus keep working.
const aliases=Object.freeze({
 auto:'auto',normal:'auto',low:'low',balanced:'balanced',equilibre:'balanced','équilibré':'balanced',
 high:'high',ultra:'high',performance:'performance'
});
export const MISSION_QUALITY_OPTIONS=Object.freeze([
 ['auto','Automatique'],['low','Économie'],['performance','Performance'],['balanced','Équilibrée'],['high','Haute qualité']
].map(Object.freeze));
const storageKey='rosee-settings';

export function normalizeMissionQuality(value){
 if(typeof value!=='string')return null;
 const key=value.trim().toLowerCase();
 return Object.hasOwn(aliases,key)?aliases[key]:null;
}
export function selectedMissionQuality(search,saved,fallback='auto'){
 const query=search instanceof URLSearchParams?search:new URLSearchParams(search);
 return normalizeMissionQuality(query.get('quality'))??normalizeMissionQuality(saved?.quality)??fallback;
}
function readSettings(storage){
 try{
  const value=JSON.parse((storage??globalThis.localStorage)?.getItem(storageKey)||'{}');
  return value&&typeof value==='object'&&!Array.isArray(value)?value:{};
 }catch{return {};}
}
export const readMissionQuality=(search,storage,fallback)=>selectedMissionQuality(search,readSettings(storage),fallback);
export function rememberMissionQuality(value,storage){
 const quality=normalizeMissionQuality(value);
 if(!quality)return null;
 try{const store=storage??globalThis.localStorage;store?.setItem(storageKey,JSON.stringify({...readSettings(store),quality}));}catch{}
 return quality;
}
export function showMissionQuality(select,quality){
 const options=MISSION_QUALITY_OPTIONS.map(([value,label])=>{
  const option=select.ownerDocument.createElement('option');option.value=value;option.textContent=label;return option;
 });
 select.replaceChildren(...options);select.value=quality;
}
export function prepareMissionQuality(select,search,storage){
 const quality=readMissionQuality(search,storage);showMissionQuality(select,quality);return quality;
}
export const usesLightMissionArt=quality=>quality==='low'||quality==='performance';
// Keep one effective artwork tier across chapters irrespective of which page owns the renderer.
export const compactMissionArt=(profile,quality)=>!profile.headset&&(
 usesLightMissionArt(quality)||profile.economy||profile.phone&&quality==='auto'
);
// M01–M12 have historically used the smaller mobile canvas in Auto. Preserve
// that behavior without misreporting Auto as a user's explicit Economy choice.
export const compactAutoCanvas=(profile,quality)=>profile.phone&&quality==='auto'
 ?{...profile,pixelRatioCap:Math.min(profile.pixelRatioCap,.90)}:profile;
export function appendMissionQuality(params,value){
 const quality=normalizeMissionQuality(value);if(quality)params.set('quality',quality);return params;
}
export function missionQualityURL(href,quality){
 const url=new URL(href);appendMissionQuality(url.searchParams,quality);return url.href;
}
