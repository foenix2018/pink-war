// Adjust the compositor's peripheral detail; never swap models, textures or
// screen-space HUD during an immersive session. Undefined runtime support is safe.
export function createXRFrameBudget({initial=.55}={}){
 let level=initial,total=0,n=0,slow=0,fast=0,last=null;
 const reset=()=>{total=0;n=0;slow=0;fast=0;last=null;};
 const tick=(ms,rate=72,active=true)=>{
  if(!active||!Number.isFinite(ms)){reset();return null;}
  if(last===null){last=ms;return null;}
  const dt=ms-last;last=ms;
  if(dt<=0||dt>200){total=n=slow=fast=0;return null;}
  total+=dt;n++;
  if(n<36||total<550)return null;
  const ratio=(total/n)/(1000/(Number.isFinite(rate)&&rate>=60?rate:72));total=n=0;
  let next=level;
  if(ratio>1.17){fast=0;if(++slow>=2){next=Math.min(1,level+.12);slow=0;}}
  else if(ratio<1.035){slow=0;if(++fast>=6){next=Math.max(.43,level-.06);fast=0;}}
  else slow=fast=0;
  if(next===level)return null;level=next;return level;
 };
 return {tick,stats:()=>({foveation:level}),reset};
}
export function bindXRFrameBudget(renderer,session,onFrame,{initial=.55,active=()=>true}={}){
 const budget=createXRFrameBudget({initial});
 let last=null,pressure=0,pending=false,retryAfter=0;
 return (now,frame)=>{
  const running=active()&&(!session?.visibilityState||session.visibilityState==='visible');
  const hz=session?.frameRate;
  const change=budget.tick(now,hz,running);
  if(change!==null)try{renderer.xr.setFoveation?.(change);}catch{/* Runtime without adjustable foveation. */}
  const dt=last===null?0:now-last;last=running&&Number.isFinite(now)?now:null;
  if(!running||!Number.isFinite(hz)||hz<=72||budget.stats().foveation<.999||dt<=0||dt>=200){pressure=0;}
  else pressure=Math.max(0,pressure+(dt>1.17*1000/hz?dt:-dt));
  if(pressure>=1800&&!pending&&now>=retryAfter&&typeof session.updateTargetFrameRate==='function'){
   pressure=0;retryAfter=now+8000;
   const next=Array.from(session.supportedFrameRates??[]).filter(rate=>Number.isFinite(rate)&&rate>=72&&rate<hz).sort((a,b)=>b-a)[0];
   if(next){
    const from=hz;pending=true;
    Promise.resolve().then(()=>{if(session.frameRate===from&&active()&&(!session.visibilityState||session.visibilityState==='visible'))return session.updateTargetFrameRate(next);}).then(()=>budget.reset(),()=>{}).finally(()=>{pending=false;});
   }
  }
  return onFrame(now,frame);
 };
}
