const COPY=Object.freeze({
 title:'Hors de combat',
 resume:'Reprendre au checkpoint',
 home:'Retour à l’accueil',
});
const DIALOG_ID='pw-mission-failure';
const FONT_URL=new URL('./fonts/doto-latin.woff2',import.meta.url).href;
const CSS=`
@font-face{font-family:Doto;src:url("${FONT_URL}") format("woff2");font-style:normal;font-weight:100 900;font-display:swap}
#pw-mission-failure{box-sizing:border-box;width:min(24rem,calc(100% - 32px));max-width:none;max-height:calc(100dvh - 24px);overflow:auto;margin:auto;padding:clamp(16px,5vw,28px);border:0;border-radius:12px;background:#0d121b!important;box-shadow:none!important;backdrop-filter:none!important;color:#f0f3f8;text-align:center;font:700 16px Doto,system-ui,sans-serif}
#pw-mission-failure::backdrop{background:#070a10!important;backdrop-filter:none!important}
#pw-mission-failure h2{margin:0 0 18px;font:700 clamp(1.35rem,5vw,1.9rem)/1.13 Doto,system-ui,sans-serif}
#pw-mission-failure button{display:block;width:100%;min-height:48px;margin:0;padding:8px 10px;border:1px solid #485b71;border-radius:7px;background:#192433;color:#f0f3f8;font:inherit;letter-spacing:normal;text-transform:none;white-space:normal;cursor:pointer}
#pw-mission-failure button+button{margin-top:8px;background:transparent}
#pw-mission-failure button:focus-visible{outline:2px solid #9ed5ff;outline-offset:2px}
`;
// A dedicated opaque modal keeps chapter art and old panels out of the defeat
// state. Chapter-specific code still owns saves and checkpoint restoration.
export function showMissionFailure({onResume,onHome=()=>location.assign('./index.html'),doc=document}={}){
 const previous=doc.getElementById(DIALOG_ID);
 if(previous?.open)return previous;
 previous?.remove();
 if(!doc.getElementById(DIALOG_ID+'-style')){
  const style=doc.createElement('style');style.id=DIALOG_ID+'-style';style.textContent=CSS;doc.head.append(style);
 }
 const dialog=doc.createElement('dialog');dialog.id=DIALOG_ID;dialog.setAttribute('aria-labelledby',DIALOG_ID+'-title');
 const h=doc.createElement('h2');h.id=DIALOG_ID+'-title';h.textContent=COPY.title;
 const button=(label,action)=>{
  const b=doc.createElement('button');b.type='button';b.textContent=label;
  b.addEventListener('click',()=>{if(!dialog.open)return;dialog.close();dialog.remove();action();});
  return b;
 };
 const resume=button(COPY.resume,onResume);
 dialog.append(h,resume,button(COPY.home,onHome));
 dialog.addEventListener('cancel',e=>e.preventDefault());
 dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();}});
 doc.body.append(dialog);dialog.showModal();return dialog;
}
