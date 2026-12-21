// An immersive session belongs to its document. Keep *intent* in this tab;
// each destination gets a fresh, explicit WebXR gesture.
export const VR_INTENT_KEY='pink-wars-mission-vr-intent';
export function missionVRRequested({search=globalThis.location?.search,storage}={}){
 const flag=new URLSearchParams(search).get('vr');
 if(flag!==null)return flag==='1';
 try{return (storage??globalThis.sessionStorage)?.getItem(VR_INTENT_KEY)==='1';}catch{return false;}
}
export function rememberMissionVR(active,{storage,clearURL=false}={}){
 try{const tab=storage??globalThis.sessionStorage;if(active)tab?.setItem(VR_INTENT_KEY,'1');else tab?.removeItem(VR_INTENT_KEY);}catch{}
 if(clearURL)try{const url=new URL(location.href);if(url.searchParams.has('vr')){url.searchParams.delete('vr');history.replaceState(history.state,'',url.href);}}catch{}
}
export function mountMissionVRContinuation({enter,onScreen=()=>{},doc=document,initial=false}){
 const row=doc.createElement('section');row.dataset.missionVrContinuation='';row.hidden=true;
 row.style.cssText='position:fixed;z-index:5000;left:50%;bottom:max(66px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(360px,calc(100% - 24px));padding:12px;background:#111b2b;color:#e5edf7;border:1px solid #7691ac;border-radius:10px;font:14px system-ui;text-align:center;pointer-events:auto';
 const status=doc.createElement('div');status.setAttribute('role','status');
 const button=(label)=>{const b=doc.createElement('button');b.type='button';b.textContent=label;b.style.cssText='min-height:44px;margin:6px 3px 0;padding:4px 12px;color:#e5edf7;background:#243550;border:1px solid #7691ac;border-radius:6px';return b;};
 const resume=button(initial?'Activer les manettes Quest · VR':'Reprendre en VR'),flat=button('Continuer sur écran');row.append(status,resume,flat);doc.body.append(row);
 let busy=false;
 resume.onclick=async()=>{if(busy)return;busy=true;resume.disabled=flat.disabled=true;
  try{await enter();row.hidden=true;}catch(error){status.textContent=error?.message||'Impossible de reprendre en VR.';}
  finally{busy=false;resume.disabled=flat.disabled=false;}};
 flat.onclick=()=>{rememberMissionVR(false,{clearURL:true});row.hidden=true;onScreen();};
 return {show(){status.textContent=initial?'Pour utiliser les manettes Touch, lance ce chapitre en VR.':'Ce chapitre est prêt pour le casque.';row.hidden=false;},hide(){row.hidden=true;}};
}
