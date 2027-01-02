// Inserts silencieux V4; sous les fondus et sous-titres du film, jamais sur une commande jouable.
const imgSrc = name => new URL('./assets/epilogue-premier-matin/'+name+'.webp', import.meta.url).href;
export const TEMOINS = Object.freeze([
  // Dans chaque plan la caméra se rapproche sur le geste, pas sur le visage en train de parler.
  {id:'temoignage',sec:7.3,caption:'Au tribunal des quartiers, Mara témoigne. Son fils est au premier rang.',x:[.46,.515],y:[.53,.48],z:[1.035,1.095]},
  {id:'nox',sec:5.7,caption:'',x:[.50,.45],y:[.48,.515],z:[1.085,1.035]},
  {id:'tilleul',sec:8.7,caption:'',x:[.47,.50],y:[.50,.505],z:[1.035,1.08]}
]);
export const TEMOINS_DURATION=TEMOINS.reduce((s,p)=>s+p.sec,0);
const E=u=>u*u*(3-2*u),clamp=x=>Math.max(0,Math.min(1,x)),lerp=(a,b,u)=>a+(b-a)*u;
export function createTemoins(element,{reduced=false}={}){
 let disposed=false,ready=null,current=-1,shots=[],epoch=0;
 const host=document.createElement('div');host.dataset.epTemoins='';host.setAttribute('aria-hidden','true');host.hidden=true;
 host.style.cssText='position:absolute;inset:0;pointer-events:none;background:black;overflow:hidden;';
 const stage=document.createElement('div');
 stage.style.cssText='position:absolute;left:50%;top:50%;width:min(100%,239vh);height:min(100%,41.841vw);transform:translate(-50%,-50%);overflow:hidden;background:#050809;';
 const flare=document.createElement('i');flare.style.cssText='position:absolute;width:6%;height:2px;z-index:1;pointer-events:none;transform:translate(-50%,-50%);background:linear-gradient(90deg,transparent,#ffd6ac 45%,#fff5df 50%,#ffd6ac 55%,transparent);mix-blend-mode:screen;';stage.append(flare);
 host.append(stage);element.prepend(host);
 function prepare(){
  const job=epoch;
  if(!ready)ready=Promise.all(TEMOINS.map(async p=>{
   const im=new Image();im.decoding='async';im.alt='';im.setAttribute('aria-hidden','true');im.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;display:none';
   let timer=0,ended=false;let finish;
   const loaded=new Promise(resolve=>{
    finish=ok=>{if(ended)return;ended=true;clearTimeout(timer);im.onload=im.onerror=null;resolve(ok)};
    im.onload=()=>finish(true);im.onerror=()=>finish(false);timer=setTimeout(()=>finish(false),4200);im.src=imgSrc(p.id);
   });
   const ok=await loaded;
   if(!ok||disposed||epoch!==job){im.removeAttribute('src');return null;}
   stage.append(im);return im;
  })).then(all=>{if(disposed||epoch!==job){all.forEach(im=>im?.remove());return false;}shots=all;return shots.some(Boolean);});return ready;
 }
 function tick(t){
  if(disposed||!shots.length){host.hidden=true;return {skip:true,caption:'',black:1};}
  let local=Math.max(0,t),index=0;
  while(index<TEMOINS.length-1&&local>=TEMOINS[index].sec){local-=TEMOINS[index].sec;index++;}
  // A missing shot never leaves a blank timed interval; use available neighbouring art without a mismatched subtitle.
  const source=shots[index]?index:(shots.findIndex(Boolean));
  if(source<0){host.hidden=true;return {skip:true,caption:'',black:1};}
  if(source!==current){if(current>=0&&shots[current])shots[current].style.display='none';current=source;shots[current].style.display='block';}
  const shot=TEMOINS[source],im=shots[source],scheduled=TEMOINS[index],u=reduced?.5:E(clamp(local/scheduled.sec));
  im.style.transformOrigin=lerp(...shot.x,u)*100+'% '+lerp(...shot.y,u)*100+'%';
  const scale=lerp(...shot.z,u);
  im.style.transform='scale('+scale+')';host.hidden=false;
  // A single, restrained anamorphic glint on an actual bright source; never light the memorial itself.
  const key=[[.936,.166],[.449,.163],[.294,.169]][source],ox=lerp(...shot.x,u),oy=lerp(...shot.y,u);
  flare.style.left=(ox+(key[0]-ox)*scale)*100+'%';flare.style.top=(oy+(key[1]-oy)*scale)*100+'%';
  flare.style.opacity=reduced?'0':String((source===1?.06:.12)*Math.sin(Math.PI*u)**2);
  const black=Math.max(1-clamp(local/.46),1-clamp((scheduled.sec-local)/.56));
  return {skip:false,black,caption:source===index&&local>1.0&&local<scheduled.sec-.85?shot.caption:'',source:shot.id};
 }
 function hide(){host.hidden=true;}
 function release(){epoch++;hide();for(const im of shots){im?.remove();im?.removeAttribute('src');}shots=[];current=-1;ready=null;}
 function close(){if(disposed)return;disposed=true;release();host.remove();}
 return {prepare,tick,hide,release,close};
}
