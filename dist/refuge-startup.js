import {hubProfile} from './hub-performance.js?v=hub-ios-ultra-1';
// Compact Apple WebKit launches deliberately do not eagerly decode optional
// furniture, the full display catalogue and the separate exterior city.
export function compactRefugeBoot(graphics,{safe=false}={}){
 return !!(safe||graphics.ios&&graphics.phone&&!graphics.headset);
}
// The first refuge image must not depend on either the playable armor rig,
// its second copy in the capsule or the renderer for the city behind the glass.
export function refugeStartupPolicy(graphics,{safe=false,quality='auto',preferCompatible=true}={}){
 const staged=!!(graphics.phone||graphics.economy||safe),mobileBudget=!!(graphics.phone||safe),
  compact=compactRefugeBoot(graphics,{safe}),renderProfile=hubProfile(graphics,safe?'low':quality,{preferCompatible});
 return {staged,safe,compact,eagerGpuWarmup:!compact,diagnosticNoReadback:compact,previewWidth:staged?256:384,
  civilTextureEdge:compact?320:graphics.phone?512:graphics.economy?768:0,
  startInFirstPerson:compact,
  render:compact?{...renderProfile,preferWebGL:true,antialias:false,shadows:false,
   pixelRatioCap:Math.min(renderProfile.pixelRatioCap,safe?.68:.82),maxPixels:Math.min(renderProfile.maxPixels,safe?190000:330000),
   adaptive:true,frameMinimumScale:.60,preserveFrameEffects:false}:renderProfile.iosUltra&&!safe?{...renderProfile,antialias:false}:staged?{...renderProfile,antialias:false,shadows:false,
   pixelRatioCap:Math.min(graphics.pixelRatioCap,mobileBudget ? .82 : 1),maxPixels:Math.min(renderProfile.maxPixels,mobileBudget?550000:690000)}:renderProfile};
}
export function canLoadRefugeExterior(camera,{staged=false,inspection=false,firstFrame=true,wideView=false}={}){
 if(!camera||inspection||!firstFrame)return false;
 return !staged||wideView||camera.position.y>-1&&camera.position.z<-2;
}
export function refugeRecoveryURL(href){
 const url=new URL(href);url.searchParams.set('safe','1');url.searchParams.set('renderer','webgl');return url.href;
}

// L'iPhone peut couper l'affichage 3D en pleine partie. La page repart au même endroit ; à la deuxième coupure en cinq minutes, en mode léger.
const cleReprise=hero=>'pink-wars-refuge-reprise:'+hero,DELAI_REPRISE=300000;
export function noterCoupure(storage,hero,pose,now=Date.now()){
 let fois=[];try{fois=JSON.parse(storage?.getItem(cleReprise(hero))||'{}').fois||[];}catch{}
 fois=[...fois.filter(t=>now>=t&&now-t<DELAI_REPRISE),now];
 try{storage?.setItem(cleReprise(hero),JSON.stringify({pose,t:now,fois}));}catch{return {leger:true,fois:fois.length};}
 return {leger:fois.length>1,fois:fois.length};
}
/** Lue une seule fois ; le compte des coupures récentes reste. */
export function lireReprise(storage,hero,now=Date.now()){
 try{
  const r=JSON.parse(storage?.getItem(cleReprise(hero))||'null');if(!r?.pose)return null;
  storage.setItem(cleReprise(hero),JSON.stringify({fois:r.fois||[]}));
  const p=r.pose;return now>=r.t&&now-r.t<120000&&[p.x,p.z,p.elevation,p.yaw].every(Number.isFinite)?p:null;
 }catch{return null;}
}

// A failed mobile startup can be followed by a WebKit process reload before
// any JavaScript error handler runs. The flag is transient and excludes saves.
export function beginRefugeMobileBoot(storage,hero,{safe=false,now=Date.now(),clock=()=>performance.now()}={}){
 const key='pink-wars-refuge-current-boot:'+hero;
 let settled=false,firstReady=null,frames=0;
 const clear=()=>{settled=true;try{storage?.removeItem(key);}catch{}};
 // Do not clear the interruption marker on the first frame: resident rigs,
 // textures and clothing can still initialise immediately after "Refuge prêt".
 // A normal page exit clears it; after a short span of successful visible
 // renders, ordinary gameplay uses the existing context-loss recovery.
 const ready=()=>{if(!settled&&firstReady===null)firstReady=clock();};
 const frame=()=>{if(settled||firstReady===null)return false;if(++frames>=24&&clock()-firstReady>=10000){clear();return true;}return false;};
 if(safe){clear();return {recover:false,clear,ready,frame};}
 let recover=false;
 try{
  const prev=Number(storage?.getItem(key)||0);
  recover=prev>0&&now>=prev&&now-prev<120000;
  if(recover)clear();else storage?.setItem(key,String(now));
 }catch{}
 return {recover,clear,ready,frame};
}

// Lightweight per-launch trace, report on demand only. GPU counters are counts,
// not an estimate of actual graphics memory on Apple devices.
export function createRefugeBootTrace(now=()=>performance.now()){
 const origin=now(),history=[];let current='',since=origin,frames=0;
 const seconds=t=>Math.max(0,t/1000).toFixed(1)+' s';
 return {
  mark(step){step=String(step);if(step===current)return;const t=now();
   if(current){history.push({step:current,ms:Math.max(0,t-since)});if(history.length>6)history.shift();}
   current=step;since=t;
  },
  presented(){frames++},
  snapshot(){const t=now();return {frames,elapsed:Math.max(0,t-origin),current,phaseMs:Math.max(0,t-since),history:history.map(x=>({...x}))};},
  lines(renderer,{compact=false,ready=false,loading=null}={}){
   const q=this.snapshot(),m=renderer?.info?.memory,render=renderer?.info?.render;
   const prior=q.history.slice(-3).map(x=>x.step+' : '+seconds(x.ms)).join(' · ');
   const status=q.frames?ready?'jouable':'première image calculée':'aucune image 3D terminée';
   const out=['Démarrage : '+(compact?'profil iPhone compact':'profil standard')+' · '+status+' · '+q.frames+' images terminées',
    'Temps de l’étape actuelle : '+seconds(q.phaseMs)+' · total : '+seconds(q.elapsed)];
   if(prior)out.push('Étapes précédentes : '+prior);
   if(m)out.push('Compteurs GPU : '+(m.geometries??0)+' géométries · '+(m.textures??0)+' textures · '+(renderer.info.programs?.length??'?')+' programmes (pas la VRAM)');
   if(q.frames&&render)out.push('Dernier rendu : '+(render.calls??'?')+' appels · '+(render.triangles??'?')+' triangles');
   if(loading)out.push(loading);
   if(compact)out.push('Diagnostic iPhone : lectures synchrones des pixels désactivées ; mesure des dessins conservée.');
   return out;
  }
 };
}
