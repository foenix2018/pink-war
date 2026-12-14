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
 return (now,frame)=>{
  const change=budget.tick(now,session?.frameRate,active()&&(!session?.visibilityState||session.visibilityState==='visible'));
  if(change!==null)try{renderer.xr.setFoveation?.(change);}catch{/* Runtime without adjustable foveation. */}
  return onFrame(now,frame);
 };
}
