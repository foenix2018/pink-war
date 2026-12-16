const COPY=Object.freeze({
 title:'Hors de combat',
 resume:'Reprendre au checkpoint',
 home:'Retour à l’accueil',
});
const DIALOG_ID='pw-mission-failure';
const TYPE_URL=new URL('./pink-type.css?v=1',import.meta.url).href;
// Même calligraphie et mêmes boutons que la pause (pause-uniform.css), mais toujours opaque et sans flou :
// l'état de défaite ne doit laisser voir ni l'art du chapitre ni les anciens panneaux.
const CSS=`
@import url("${TYPE_URL}");
#pw-mission-failure{box-sizing:border-box;width:min(410px,calc(100% - 32px));max-width:none;max-height:calc(100dvh - 24px);overflow:auto;margin:auto;padding:clamp(20px,5vw,30px);border:1px solid #93a9bc55;border-radius:24px;background:#101c29!important;box-shadow:none!important;backdrop-filter:none!important;color:#e8edf0;text-align:left;font:13px/1.65 system-ui,sans-serif}
#pw-mission-failure::backdrop{background:#070a10!important;backdrop-filter:none!important}
#pw-mission-failure h2{margin:0 0 20px;font:400 clamp(30px,8vw,42px)/1.1 var(--pw-title-font,system-ui),system-ui,sans-serif;letter-spacing:.065em;text-transform:uppercase;color:#fff}
#pw-mission-failure button{display:flex;align-items:center;justify-content:space-between;gap:10px;box-sizing:border-box;width:100%;min-height:46px;margin:0;padding:13px 20px;border:1px solid #7894a45c;border-radius:13px;background:#233447;color:#eef1f1;font:600 14px var(--pw-title-font,system-ui),system-ui,sans-serif;letter-spacing:.055em;text-transform:none;white-space:normal;text-align:left;cursor:pointer}
#pw-mission-failure button:first-of-type{background:var(--fracture,#ef91b4);border-color:transparent;color:#101c29}
#pw-mission-failure button+button{margin-top:10px}
#pw-mission-failure button:first-of-type+button{background:#233447}
#pw-mission-failure button:focus-visible{outline:2px solid var(--fracture,#ef91b4);outline-offset:4px}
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
