import {colliderYaw,solidCollider,colliderBaseAt,segmentBox} from './world-collision.js';
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const dot=(x,z,a,b)=>x*a+z*b;
const approach=(a,b,k)=>a+(b-a)*k;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const STOP=.13, GRAB=1.65, PUSH_TIME=.35;
// Collé de face à un abri (poussée vers l'avant, immobile contre lui) pendant PUSH_TIME : le couvert s'enclenche tout seul.
// L'escalade (saut, ou poussée franche sur un obstacle de 1 m et plus) passe avant : elle part dès 0,11 s et fait quitter le sol.
// Un objet bas (caisse, muret, jersey : dès 0,78 m) abrite un joueur ACCROUPI ; au-dessus de 1,53 m il abrite debout (cf. `low`).
export const COVER_MIN_HEIGHT=.78;
const usable=b=>solidCollider(b)&&!b.walkableSurface&&!b.stairBody&&!b.slope
 &&b.shape!=='disc'&&!b.noPlayerCover&&Number.isFinite(b.hx)&&Number.isFinite(b.hz)&&b.height>=COVER_MIN_HEIGHT;
function faceClear(p,f,boxes,radius){
 const x=f.px+f.nx*f.gap,z=f.pz+f.nz*f.gap,y=(p.elevation||0)+.65;
 const a={x:p.x,y,z:p.z},b={x,y,z};
 return !boxes.some(o=>o!==f.box&&solidCollider(o)&&!o.walkableSurface&&
   segmentBox(a,b,{...o,hx:o.hx+radius*.85,hz:o.hz+radius*.85})!==null);
}
export function findPlayerCover(p,boxes,looking,radius=.55){
 let best=null,score=Infinity;
 for(const b of boxes){
  if(!usable(b)||Math.abs(b.x-p.x)>b.hx+b.hz+GRAB||Math.abs(b.z-p.z)>b.hx+b.hz+GRAB)continue;
  const y=p.elevation||0,base=colliderBaseAt(b,p.x,p.z),top=base+b.height;
  if(base>y+.42||top<y+COVER_MIN_HEIGHT)continue;
  const rot=colliderYaw(b),c=Math.cos(rot),s=Math.sin(rot);
  for(const [nx,nz,size,half] of [[c,-s,b.hx,b.hz],[-c,s,b.hx,b.hz],[s,c,b.hz,b.hx],[-s,-c,b.hz,b.hx]]){
   if(half<.39)continue;
   const tx=nz,tz=-nx,px=b.x+nx*size,pz=b.z+nz*size;
   const off=dot(p.x-px,p.z-pz,nx,nz),along=dot(p.x-px,p.z-pz,tx,tz);
   if(off<radius*.68||off>GRAB||Math.abs(along)>half-.06)continue;
   const d=off+.16*clamp(dot(Math.sin(looking),Math.cos(looking),nx,nz),-1,1)*-1;
   if(d<score&&faceClear(p,{box:b,px:px+tx*along,pz:pz+tz*along,nx,nz,gap:radius+.085},boxes,radius)){
    score=d;best={box:b,px,pz,nx,nz,tx,tz,span:half-STOP,gap:radius+.085,low:top-y<1.53};
   }
  }
 }
 return best;
}
// Compatibility with earlier campaign modules whose walks are defined by
// named room footprints rather than the shared 3-D collider list.
export function findFootprintCover(p,clear,looking,radius=.29){
 let best=null,score=Infinity;
 for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const tx=nz,tz=-nx;
  for(let d=.10;d<=GRAB;d+=.075){
   const px=p.x-nx*d,pz=p.z-nz*d;
   if(clear(px,pz,.015))continue;
   if(clear(px+tx*.33,pz+tz*.33,.015)||clear(px-tx*.33,pz-tz*.33,.015))break;
   const edge=d-.038,pox=p.x-nx*edge,poz=p.z-nz*edge,gap=radius+.11;
   if(!clear(pox+nx*gap,poz+nz*gap,radius*.98))break;
   const limit=dir=>{let n=.23;while(n<6&&!clear(px+tx*dir*n,pz+tz*dir*n,.015)
     &&clear(pox+tx*dir*n+nx*gap,poz+tz*dir*n+nz*gap,radius*.98))n+=.12;return Math.max(.12,n-.14);};
   const lo=limit(-1),hi=limit(1),off=(hi-lo)*.5;
   const value=edge-.16*dot(Math.sin(looking),Math.cos(looking),nx,nz);
   if(value<score){score=value;best={px:pox+tx*off,pz:poz+tz*off,nx,nz,tx,tz,span:(hi+lo)/2,gap,low:false,
    probe:{depth:.058}};}
   break;
  }
 }
 return best;
}
function makeButton(onPress,doc=globalThis.document){
 if(!doc?.body)return null;
 if(!doc.querySelector('link[data-pw-cover-css]')){
  const link=doc.createElement('link');link.rel='stylesheet';link.href=new URL('./player-cover.css?v=2',import.meta.url).href;link.dataset.pwCoverCss='';doc.head.append(link);
 }
 const b=doc.createElement('button');b.type='button';b.className='pw-player-cover';b.hidden=true;
 b.setAttribute('aria-keyshortcuts','G');
 b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4v16M8 4h3m-3 16h3M15.2 7.5h.02M11.5 18l1.5-4 3.5.2 1.7 3.8M12.8 13.8l1-3.5 4.2 1.7"/><circle cx="15.2" cy="7" r="1.7"/></svg>';
 b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();onPress();});
 b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(e.detail===0)onPress();});
 doc.body.append(b);return b;
}
export function createPlayerCover(doc=globalThis.document){
 let f=null,wanted=false,actorYaw=null,enabled=false,backTime=0,last=null,near=false,check=0,peek=0,steer=0,visual=0,lean=0,face=null,push=0,seen=null;
 let shoulderSide=1,shoulderBlend=1,combat=null;
 const shoulderPose=()=>({shoulderSide,shoulderBlend});
 const button=makeButton(()=>{if(enabled&&(near||f))wanted=true;},doc);
 const press=()=>{if(enabled)wanted=true;};
 const desktop=e=>{if(e.code!=='KeyG'||e.repeat||!enabled||(!near&&!f)||e.target?.closest?.('input,textarea,select,dialog[open],[contenteditable]'))return;
  e.preventDefault();press();};
 doc?.addEventListener('keydown',desktop);
 function syncShotHand(game){
  if(combat&&combat!==game)combat.coverShotHand=null;
  combat=game??null;
  if(combat)combat.coverShotHand=f?(shoulderSide<0?'left':'right'):null;
 }
 function exit(){
  f=null;last=null;backTime=0;peek=0;steer=0;visual=0;lean=0;shoulderSide=1;
  syncShotHand(null);
 }
 function show(v){enabled=!!v;if(!enabled){wanted=false;exit();actorYaw=null;shoulderBlend=1;}
  if(button){
   // Keep the control discoverable in 3P. It does not activate until a physical face is in reach.
   const disabled=!near&&!f;
   if(button.hidden===enabled)button.hidden=!enabled;
   if(button.disabled!==disabled)button.disabled=disabled;
   const label=f?'Quitter le couvert':'Se mettre à couvert';
   if(button.getAttribute('aria-label')!==label)button.setAttribute('aria-label',label);
   const pressed=String(!!f);
   if(button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed);
   const hint=button.disabled?'Approche-toi d’un mur':label+' (G)';
   if(button.title!==hint)button.title=hint;
  }
 }
 function step(p,boxes,{dt,x=0,z=0,yaw=0,allow=true,jump=false,aim=false,radius=.55,clear=null}){
  const pick=()=>findPlayerCover(p,boxes,yaw,radius)??(clear?findFootprintCover(p,clear,yaw,radius):null);
  if(!allow){show(false);return null;}
  enabled=true;check-=dt;
  // Collé de face : poussée vers l'avant, face de l'abri en vue, quasi immobile.
  const slow=seen&&dt>0?Math.hypot(p.x-seen.x,p.z-seen.z)/dt<.4:false;seen={x:p.x,z:p.z};
  if(!f&&face&&near&&z<-.35&&Math.abs(x)<.7&&slow&&!jump&&p.grounded!==false&&!p.sliding&&!p.jetpackActive&&p.hp!==0&&
     dot(-Math.sin(yaw),-Math.cos(yaw),face.nx,face.nz)<-.72)push+=dt;else push=0;
  if(push>=PUSH_TIME){wanted=true;push=0;}
  const grab=wanted;wanted=false;let newYaw=null;
  if(f&&grab){exit();show(true);return null;}
  if(jump||p.grounded===false||p.sliding||p.jetpackActive||p.hp===0){exit();near=false;show(true);return null;}
  if(!f&&(grab||check<=0)){
   const found=pick();near=!!found;face=found;check=.16;
   if(grab&&found){
    f=found;actorYaw??=yaw;
    const q=dot(-Math.sin(yaw),-Math.cos(yaw),f.tx,f.tz),dir=q<0?-1:1;
    // Le héros tourne le dos au mur : la caméra se place DEVANT lui, côté dégagé, et regarde vers le mur (légèrement
    // de biais, du côté où il regardait) pour voir ce qui arrive de l'autre côté de l'abri. Plus de vue de dos le long du mur.
    newYaw=Math.atan2(-(-f.nx*.9+f.tx*dir*.44),-(-f.nz*.9+f.tz*dir*.44));
   }
  }
  if(!f){
   actorYaw=null;
   shoulderBlend=approach(shoulderBlend,1,1-Math.exp(-dt*15));
   show(true);
   return null;
  }
  if(f.box&&(!boxes.includes(f.box)||!usable(f.box))||last&&Math.hypot(p.x-last.x,p.z-last.z)>1.45){exit();show(true);return null;}
  const dx=p.x-f.px,dz=p.z-f.pz,normal=dot(dx,dz,f.nx,f.nz),along=dot(dx,dz,f.tx,f.tz);
  if(normal<radius*.58||normal>GRAB+.16||Math.abs(along)>f.span+(f.box?.height>0?.78:.29)||
    f.box&&((p.elevation||0)<colliderBaseAt(f.box,p.x,p.z)-.47||(p.elevation||0)>colliderBaseAt(f.box,p.x,p.z)+(f.box.height>1.0?f.box.height-1.0:f.box.height*.5))){   // monté dessus : on quitte l'abri (un abri bas de 0,78 à 1 m ne fait plus quitter d'office)
   exit();show(true);return null;
  }
  if(f.probe&&clear&&clear(f.px+f.tx*along-f.nx*f.probe.depth,f.pz+f.tz*along-f.nz*f.probe.depth,.015)){exit();show(true);return null;}
  backTime=z>.54&&z>Math.abs(x)*.85?backTime+dt:0;
  if(backTime>=.075){exit();show(true);return null;}
  last={x:p.x,z:p.z};const yawNow=newYaw??yaw;
  // Horizontal stick always slides along the face. Keep the mapping screen-relative
  // except near a straight side view, when the last stable orientation is retained.
  const projected=dot(Math.cos(yawNow),-Math.sin(yawNow),f.tx,f.tz);
  if(Math.abs(projected)>.28||!steer)steer=projected<0?-1:1;
  const lateral=clamp(x,-1,1)*steer*(f.low?1.27:1.75);
  const normalView=dot(-Math.sin(yawNow),-Math.cos(yawNow),f.nx,f.nz);
  const tangentView=dot(-Math.sin(yawNow),-Math.cos(yawNow),f.tx,f.tz);
  const endSign=along<0?-1:1,edgeDistance=f.span-Math.abs(along);
  const canLean=f.box&&!f.low&&edgeDistance<.82&&normalView<.18&&tangentView*endSign>-.30;
  // Aiming turns the shoulders even midway along a wall; exposing the body
  // is a separate, bounded animation near the corner, never a teleport.
  peek=approach(peek,aim?1:0,1-Math.exp(-dt*13));
  lean=approach(lean,aim&&canLean?1:0,1-Math.exp(-dt*9));
  const allowance=f.box?.height>0? .68*lean:0;
  let target=clamp(along+lateral*dt,-f.span-allowance,f.span+allowance);
  if(lean>.025&&Math.abs(x)<.16){
   const leanTarget=endSign*(f.span+.65*lean);
   target=along+clamp(leanTarget-along,-1.62*dt,1.62*dt);
  }
  const alongSpeed=dt>0?clamp((target-along)/dt,-1.78,1.78):0;
  visual=approach(visual,Math.max(0,f.gap-.28)*clamp(1-Math.abs(f.gap-normal)*2.8,0,1),1-Math.exp(-dt*15));
  const normalSpeed=clamp((f.gap-normal)*13,-3.3,1.3);
  // Près du bord, le côté de sortie est la tangente orientée vers le coin,
  // projetée sur la droite de l'écran. Au milieu, suivre le déplacement ou la visée.
  if(edgeDistance<Math.min(1.05,f.span*.72)){
   shoulderSide=endSign*steer;
  }else if(Math.abs(x)>.23){
   shoulderSide=Math.sign(x);
  }else if(aim&&normalView<.24&&Math.abs(tangentView)>.42){
   shoulderSide=Math.sign(tangentView)*steer;
  }
  shoulderBlend=approach(shoulderBlend,shoulderSide,1-Math.exp(-dt*15));
  // Caméra de face (regard vers le mur) : à la visée, le corps se tourne entièrement vers la direction de tir.
  const away=Math.atan2(-f.nx,-f.nz),limit=normalView<-.25?Math.PI:1.38+lean*.89,turn=clamp(wrap(yawNow-away),-limit,limit);
  actorYaw=(actorYaw??yawNow)+wrap(away+turn*peek-(actorYaw??yawNow))*(1-Math.exp(-dt*16));
  show(true);
  return {vx:f.tx*alongSpeed+f.nx*normalSpeed,vz:f.tz*alongSpeed+f.nz*normalSpeed,
   moving:Math.abs(alongSpeed)>.10,low:f.low,stand:f.low&&peek>.42&&normalView<.34,newYaw,slide:alongSpeed,openSide:shoulderSide};
 }
 return {step,show,press,exit,shoulderPose,syncShotHand,
  get shoulderBlend(){return shoulderBlend;},
  get active(){return !!f;},get peek(){return peek;},
  yaw(yaw){return f?actorYaw??yaw:yaw;},
  place(root){
   if(!f)return;
   root.position.x-=f.nx*visual*(1-.38*peek);
   root.position.z-=f.nz*visual*(1-.38*peek);
  },
  pose(){return f?{x:-f.nx*visual*(1-.38*peek),z:-f.nz*visual*(1-.38*peek)}:null;},
  // Caméra devant le héros (côté dégagé) : rien à ajouter ; sinon, jamais à moins de 0,8 m de la face de l'abri.
  cameraEnd(end){if(f){const need=.81+peek*.18,off=dot(end.x-f.px,end.z-f.pz,f.nx,f.nz);if(off<need){end.x+=f.nx*(need-off);end.z+=f.nz*(need-off);}}},
  snapshot(){return f?{active:true,peek,normal:[f.nx,f.nz],low:f.low,lean,bodyYaw:actorYaw,...shoulderPose()}: {active:false};},
  dispose(){doc?.removeEventListener('keydown',desktop);button?.remove();exit();}
 };
}
