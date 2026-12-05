// Pink Wars: responsive title card. Artwork contains the visible CTA; the native
// button overlays that exact region, avoiding duplicate text or image cropping.
export async function showTitleSplash(){
  const q=new URLSearchParams(location.search);
  if(q.get('screen')==='chapters'||['mode','autostart','resume','vr','skipSplash'].some(k=>q.has(k)))return;
  try{if(sessionStorage.getItem('pw-title-20261129')==='1')return;}catch{}
  const portrait=matchMedia('(orientation: portrait)');
  const images={landscape:'art/title-screen-landscape.jpg',portrait:'art/title-screen-portrait.jpg'};
  // Fail open if either asset is unavailable: never prevent access to the game.
  const load=url=>new Promise(resolve=>{const image=new Image();image.onload=()=>resolve(true);image.onerror=()=>resolve(false);image.src=url;});
  const ready=await Promise.race([Promise.all(Object.values(images).map(load)).then(a=>a.every(Boolean)),new Promise(r=>setTimeout(()=>r(false),2500))]);
  if(!ready)return;
  const style=document.createElement('style');
  style.textContent=`
#pw-title-splash{position:fixed!important;inset:0!important;margin:0!important;padding:0!important;border:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;max-width:none!important;max-height:none!important;background:#100810!important;overflow:hidden!important;z-index:2147483647!important}
#pw-title-splash::backdrop{background:#100810}
#pw-title-splash .pw-title-bg{position:absolute;inset:-22px;background:center/cover no-repeat;filter:blur(22px) brightness(.35);pointer-events:none}
#pw-title-splash .pw-title-frame{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(100vw,177.7778vh);width:min(100vw,177.7778dvh);aspect-ratio:16/9}
#pw-title-splash img{display:block;width:100%;height:100%;object-fit:contain;pointer-events:none}
#pw-title-start{position:absolute;left:31%;top:86.5%;width:38%;height:8.5%;min-height:44px;appearance:none;background:transparent!important;color:transparent!important;border:0!important;border-radius:4px;cursor:pointer;touch-action:manipulation;padding:0!important;box-shadow:none!important}
#pw-title-start:focus-visible{outline:3px solid #fff!important;outline-offset:4px}
@media(orientation:portrait){#pw-title-splash .pw-title-frame{width:min(100vw,56.25vh);width:min(100vw,56.25dvh);aspect-ratio:9/16}#pw-title-start{left:18%;top:85.3%;width:64%;height:5.8%}}
`;
  document.head.append(style);
  const d=document.createElement('dialog');d.id='pw-title-splash';d.setAttribute('aria-label','Pink Wars — écran de présentation');
  d.innerHTML='<div class="pw-title-bg" aria-hidden="true"></div><div class="pw-title-frame"><img alt="GHJU en rose et LYLU en bleu, accompagnés de GAB-1 et CAR-14"><button type="button" id="pw-title-start" aria-label="Touchez pour commencer">Touchez pour commencer</button></div>';
  const setArt=()=>{const url=portrait.matches?images.portrait:images.landscape;d.querySelector('img').src=url;d.querySelector('.pw-title-bg').style.backgroundImage='url("'+url+'")';};
  setArt();portrait.addEventListener?.('change',setArt);document.body.append(d);
  if(typeof d.showModal!=='function'){d.remove();style.remove();portrait.removeEventListener?.('change',setArt);return;}
  return new Promise(resolve=>{
    let finished=false,frame=0,neutral=false;
    const finish=()=>{if(finished)return;finished=true;cancelAnimationFrame(frame);portrait.removeEventListener?.('change',setArt);d.remove();style.remove();try{sessionStorage.setItem('pw-title-20261129','1');}catch{}resolve();};
    d.querySelector('button').addEventListener('click',finish);
    d.addEventListener('cancel',e=>{e.preventDefault();finish();});
    d.addEventListener('close',finish);
    try{d.showModal();}catch{finish();return;}
    const poll=()=>{if(finished)return;const pressed=Array.from(navigator.getGamepads?.()||[]).some(p=>p?.buttons[0]?.pressed);if(!pressed)neutral=true;if(neutral&&pressed){finish();return;}frame=requestAnimationFrame(poll);};frame=requestAnimationFrame(poll);
  });
}
