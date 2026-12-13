export const SHADOW_PREFERENCE='pink-wars-soft-shadows';
export const SHADOW_MODES=Object.freeze({realistic:'Réaliste',soft:'Adouci',off:'Sans ombre'});
export const SHADOW_MODE_ORDER=Object.freeze(Object.keys(SHADOW_MODES));
export const normalizeShadowMode=value=>value==='off'?'off':value==='soft'?'soft':'realistic';

function read(){
 try{return normalizeShadowMode(globalThis.localStorage?.getItem(SHADOW_PREFERENCE));}
 catch{return 'realistic';}
}
let mode=read();
const listeners=new Set(),modeListeners=new Set();
export const getShadowMode=()=>mode;
export const shadowsEnabled=()=>mode!=='off';
export const shadowAppearance=()=>mode==='realistic'
 ? {intensity:.88,radius:1.25,contact:2.05,projection:1.85}
 : {intensity:.42,radius:2.7,contact:1,projection:1};
function update(next){
 if(next===mode)return;
 const wasEnabled=shadowsEnabled();mode=next;
 // Existing owners of generated geometry only need notification on/off.
 if(wasEnabled!==shadowsEnabled())for(const listener of listeners)listener(shadowsEnabled());
 for(const listener of modeListeners)listener(mode);
}
export function setShadowMode(next){
 next=normalizeShadowMode(next);
 try{globalThis.localStorage?.setItem(SHADOW_PREFERENCE,next);}catch{}
 update(next);return mode;
}
export function setShadowsEnabled(next){
 if(!next)setShadowMode('off');
 else if(!shadowsEnabled())setShadowMode('realistic');
 return shadowsEnabled();
}
export function watchShadows(listener){
 listeners.add(listener);listener(shadowsEnabled());
 return()=>listeners.delete(listener);
}
export function watchShadowMode(listener){
 modeListeners.add(listener);listener(mode);
 return()=>modeListeners.delete(listener);
}
globalThis.addEventListener?.('storage',e=>{if(e.key===SHADOW_PREFERENCE||e.key===null)update(read());});

export function createShadowControl(doc=document){
 const root=doc.createElement('div');root.className='setting-row pw-shadow-setting';
 root.dataset.shadowSetting='';root.setAttribute('role','group');root.setAttribute('aria-label','Ombres');
 root.style.cssText='display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;min-height:48px;pointer-events:auto';
 const title=doc.createElement('span');title.textContent='Ombres';
 const choices=doc.createElement('span');choices.style.cssText='display:flex;flex-wrap:wrap;gap:4px;max-width:100%';
 const buttons=SHADOW_MODE_ORDER.map(value=>{
  const b=doc.createElement('button');b.type='button';b.dataset.shadowMode=value;b.textContent=SHADOW_MODES[value];
  b.style.cssText='border:1px solid #d4bdd465;border-radius:7px;padding:7px 9px;background:#191725;color:#fbeefa;font:inherit;font-size:.85rem;letter-spacing:0;text-transform:none;cursor:pointer';
  b.onclick=()=>setShadowMode(value);choices.append(b);return b;
 });
 const refresh=()=>buttons.forEach(b=>{
  const pressed=b.dataset.shadowMode===mode;b.setAttribute('aria-pressed',String(pressed));
  b.style.background=pressed?'#654157':'#191725';
  b.style.borderColor=pressed?'#ef91b4':'#d4bdd465';
 });
 root.refresh=refresh;root.dispose=watchShadowMode(refresh);root.append(title,choices);return root;
}
