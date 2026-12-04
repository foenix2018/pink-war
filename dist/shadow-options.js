export const SHADOW_PREFERENCE='pink-wars-soft-shadows';
function read(){
 try{return globalThis.localStorage?.getItem(SHADOW_PREFERENCE)!=='off';}
 catch{return true;}
}
let enabled=read();
const listeners=new Set();
export const shadowsEnabled=()=>enabled;
function update(next){
 if(next===enabled)return;
 enabled=next;for(const listener of listeners)listener(enabled);
}
export function setShadowsEnabled(next){
 next=!!next;
 try{globalThis.localStorage?.setItem(SHADOW_PREFERENCE,next?'on':'off');}catch{}
 update(next);return enabled;
}
export function watchShadows(listener){
 listeners.add(listener);listener(enabled);
 return()=>listeners.delete(listener);
}
globalThis.addEventListener?.('storage',e=>{if(e.key===SHADOW_PREFERENCE||e.key===null)update(read());});
export function createShadowControl(doc=document){
 const label=doc.createElement('label');label.className='setting-row pw-shadow-setting';
 label.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:24px;min-height:48px;pointer-events:auto';
 const text=doc.createElement('span');text.textContent='Ombres douces';
 const input=doc.createElement('input');input.type='checkbox';input.dataset.shadowSetting='';input.setAttribute('role','switch');
 input.style.cssText='width:22px;height:22px;flex:0 0 22px;accent-color:var(--accent,#ef91b4);cursor:pointer';
 input.checked=enabled;input.onchange=()=>setShadowsEnabled(input.checked);
 const refresh=()=>{input.checked=enabled;};
 doc.defaultView?.addEventListener('storage',refresh);
 label.refresh=refresh;
 label.dispose=()=>doc.defaultView?.removeEventListener('storage',refresh);
 label.append(text,input);return label;
}
