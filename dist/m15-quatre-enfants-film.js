// Presentation only. The original archive trigger starts the existing extended truth hold;
// this player only reads its clock and has no access to saves or mission.advance.
export const DURATION=335;
export const FILES=Object.freeze(["pere", "archive", "soeurs", "reponse", "ville", "tests", "veille", "appel", "drone", "epave", "capsules", "bracelet", "ecoute", "notes", "accident", "tony", "pink"]);
export const CUTS=Object.freeze([[0, 11, 0, 0.68, 0.43, 0.03, 0.105], [11, 23, 4, 0.52, 0.5, 0.1, 0.035], [23, 35, 0, 0.68, 0.43, 0.03, 0.105], [35, 47, 5, 0.52, 0.5, 0.1, 0.035], [47, 58, 13, 0.52, 0.5, 0.03, 0.105], [58, 69, 6, 0.52, 0.5, 0.1, 0.035], [69, 81, 13, 0.52, 0.5, 0.03, 0.105], [81, 89, 12, 0.52, 0.5, 0.1, 0.035], [89, 101, 7, 0.52, 0.5, 0.03, 0.105], [101, 114, 14, 0.52, 0.5, 0.1, 0.035], [114, 125, 14, 0.52, 0.5, 0.03, 0.105], [125, 136, 0, 0.68, 0.43, 0.1, 0.035], [136, 148, 16, 0.52, 0.5, 0.03, 0.105], [148, 160, 16, 0.52, 0.5, 0.1, 0.035], [160, 168, 2, 0.52, 0.5, 0.03, 0.105], [168, 176, 2, 0.52, 0.5, 0.1, 0.035], [176, 185, 3, 0.52, 0.43, 0.03, 0.105], [185, 196, 0, 0.68, 0.43, 0.1, 0.035], [196, 207, 8, 0.52, 0.5, 0.03, 0.105], [207, 219, 9, 0.52, 0.5, 0.1, 0.035], [219, 230, 10, 0.52, 0.5, 0.03, 0.105], [230, 242, 1, 0.52, 0.5, 0.1, 0.035], [242, 250, 1, 0.52, 0.5, 0.03, 0.105], [250, 258, 13, 0.52, 0.5, 0.1, 0.035], [258, 268, 3, 0.52, 0.43, 0.03, 0.105], [268, 280, 15, 0.68, 0.43, 0.1, 0.035], [280, 291, 15, 0.68, 0.43, 0.03, 0.105], [291, 300, 15, 0.68, 0.43, 0.1, 0.035], [300, 309, 3, 0.52, 0.43, 0.03, 0.105], [309, 318, 3, 0.52, 0.43, 0.1, 0.035], [318, 328, 11, 0.52, 0.5, 0.03, 0.105], [328, 335, 2, 0.52, 0.5, 0.1, 0.035]].map(Object.freeze));
export function shotAt(t){
 const q=CUTS.findIndex(c=>t<c[1]),i=q<0?CUTS.length-1:q,[a,b,asset,x,y,lo,hi]=CUTS[i];
 const f=Math.min(1,Math.max(0,(t-a)/(b-a))),ease=(1-Math.cos(Math.PI*f))/2;
 return {i,asset,x,y,scale:1+lo+(hi-lo)*ease};
}
export function createFamilyFilm({onLeave=()=>{},onPause=()=>{},onSkip=()=>{},document:doc=globalThis.document}={}){
 let root=null,picture=null,scene=null,who=null,caption=null,previous=null,skipped=false,requested=false,ready=false,focus=null,style=null,lastAsset=-1,epoch=0,presentationSuppressed=true;
 const base=new URL('./assets/m15-memoire/animatique-v2/',import.meta.url);
 function make(){if(root)return;
  style=doc.createElement('style');style.textContent=`
   #pw15-film{position:fixed;inset:0;z-index:2147482000;display:grid;place-items:center;isolation:isolate;background:#020609;color:#fff;touch-action:manipulation;overflow:hidden;font-family:system-ui,sans-serif}
   #pw15-film[hidden]{display:none!important}
   #pw15-film .pw15-scene{position:relative;width:min(100%,177.7778vh);width:min(100%,177.7778dvh);max-height:100%;aspect-ratio:16/9;overflow:hidden;background:#05090c}
   #pw15-film:not(.pw15-ready) .pw15-scene::before{content:'Archives des Tilleuls · Chargement…';position:absolute;inset:0;display:grid;place-items:center;color:#a6bbc5;font-size:clamp(15px,3vmin,22px);letter-spacing:.07em;background:radial-gradient(ellipse at 50% 50%,#182c35,#020609);text-align:center}
   #pw15-film img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
   #pw15-film .pw15-caption{position:absolute;bottom:0;left:0;right:0;text-align:center;padding:5.5% 7% 3.2%;background:linear-gradient(transparent,rgba(0,0,0,.68));font-size:clamp(17px,3.8vmin,32px);line-height:1.26;text-shadow:0 1px 5px #000;white-space:pre-line}
   #pw15-film .pw15-caption[hidden]{display:none}#pw15-film b{display:block;font-size:.62em;letter-spacing:.13em;margin-bottom:.3em}
   #pw15-film nav{position:absolute;right:max(12px,env(safe-area-inset-right));top:max(8px,env(safe-area-inset-top));display:flex;gap:6px;z-index:1}
   #pw15-film button{height:44px;min-width:44px;cursor:pointer;background:#0d141bbd;border:1px solid #ffffff47;border-radius:22px;color:#fff;padding:0 13px;font:600 12px system-ui}
   #pw15-film button:focus-visible{outline:2px solid #e6eced;outline-offset:2px}
   @media (orientation:portrait){#pw15-film{background:radial-gradient(ellipse at 30% 45%,#102127,#03080b 70%)}#pw15-film .pw15-scene{position:static;width:100vw;aspect-ratio:4/3;overflow:visible}
   #pw15-film img{inset:auto;top:calc(50% - 37.5vw);width:100%;height:75vw;transform:none!important}
   #pw15-film .pw15-caption{position:fixed;top:calc(50% + 37.5vw + 10px);bottom:auto;padding:0 6%;background:none;font-size:clamp(16px,4.4vw,25px);line-height:1.35}}
   @media (prefers-reduced-motion:reduce){#pw15-film img{transform:none!important}}
  `;doc.head.append(style);
  root=doc.createElement('section');root.id='pw15-film';root.hidden=false;root.setAttribute('role','region');root.setAttribute('aria-label','Archive familiale : Les Quatre Enfants');
  root.innerHTML='<div class="pw15-scene"><div class="pw15-caption" aria-live="polite" aria-atomic="true" hidden><b></b><span></span></div></div><nav><button type="button" aria-label="Mettre le jeu en pause">Ⅱ</button><button type="button" aria-label="Passer volontairement le film, revenir au laboratoire">Passer le film</button></nav>';
  scene=root.querySelector('.pw15-scene');const sub=scene.querySelector('div');who=sub.querySelector('b');caption=sub.querySelector('span');
  const buttons=root.querySelectorAll('button');buttons[0].onclick=onPause;buttons[1].onclick=skip;
  doc.body.append(root);
 }
 function cleanup(){epoch++;presentationSuppressed=true;if(!root)return;root.remove();style.remove();root=picture=scene=who=caption=style=null;ready=false;previous=null;lastAsset=-1;
  if(focus?.isConnected)focus.focus?.({preventScroll:true});focus=null;onLeave();
 }
 function fallback(){skipped=true;cleanup();}
 function skip(){fallback();onSkip();}
 function reset(){skipped=requested=false;cleanup();}
 function start(){reset();requested=true;focus=doc.activeElement;make();}
 function sync({time,line,paused=false,hidden=false}={}){
  if(!requested||skipped)return false;
  if(!Number.isFinite(time)){reset();return false;}
  presentationSuppressed=paused||hidden;const shot=shotAt(time);if(lastAsset!==shot.asset){
   lastAsset=shot.asset;const token=epoch,img=doc.createElement('img');img.alt='';img.decoding='sync';
   img.onload=()=>{
    if(!root||skipped||token!==epoch||lastAsset!==shot.asset)return;
    const old=picture;picture=img;scene.prepend(img);old?.remove();ready=true;root.classList?.add('pw15-ready');root.hidden=presentationSuppressed||!!doc.hidden;};
   img.onerror=()=>{if(root&&token===epoch&&lastAsset===shot.asset)fallback();};
   img.src=new URL(FILES[shot.asset]+'.webp',base).href;
   if(!ready)setTimeout(()=>{if(root&&token===epoch&&lastAsset===shot.asset&&!ready)fallback();},8000);
  }
  root.hidden=paused||hidden;
  if(root.hidden)return false;
  if(!ready)return true;
  if(picture){picture.style.objectPosition=(shot.x*100)+'% 50%';picture.style.transformOrigin=(shot.x*100)+'% '+(shot.y*100)+'%';picture.style.transform='scale('+shot.scale.toFixed(5)+')';}
  if(line!==previous){previous=line;const sub=caption.parentElement;sub.hidden=!line;if(line){who.textContent=line.speaker.name;who.style.color=line.speaker.color;caption.textContent=line.text;}}
  return true;
 }
 return {start,sync,reset,skip,get ready(){return ready;},get active(){return requested&&!skipped&&!!root&&!root.hidden;},get requested(){return requested&&!skipped;},get visible(){return !!root&&!root.hidden;}};
}
