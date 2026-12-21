// Alternate elevation is selected by the real height of a pawn/projectile, not a zone trigger.
export const UPPER=12, LOWER=-19, SHAFT=Object.freeze({x:145,x0:142.6,x1:147.4,z0:-54.15,z1:-48.3,clear:1.57});
export const ANNEX={x0:127,x1:163,z0:-92,z1:-56};
const inside=(x,z,b)=>x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1;
const inShaft=(x,z)=>inside(x,z,SHAFT);
const inUpper=(x,z)=>x>=124&&x<=149.7&&z>=SHAFT.z1&&z<=-41.9;
const inLower=(x,z)=>inside(x,z,ANNEX)||(x>=141.8&&x<=148.2&&z>=-56.2&&z<=SHAFT.z0);
const snap=(p,y)=>Object.assign(p,{elevation:y,grounded:true,verticalSpeed:0,airJumps:0,jumpImpulseX:0,jumpImpulseZ:0});
const close=.7,ride=8.2,open=.75;
const easing=x=>x*x*(3-2*x);
export function createPrimeLift({changed=()=>{}}={}){
 let y=UPPER,from=UPPER,to=UPPER,t=0,dock=UPPER,phase='open',permitted=false,released=false,returned=false;
 const docked=floor=>phase==='open'&&dock===floor;
 const onboard=p=>p&&Math.abs(p.x-SHAFT.x)<1.50&&p.z>=SHAFT.z0+.52&&p.z<=SHAFT.z1-.52&&Math.abs(p.elevation-y)<.30;
 function setAccess(ready,defeated){permitted=!!ready;released=!!defeated;}
 function visualState(){
   const opening=phase==='travel'?0:phase==='open'?1:phase==='closing'?1-t/close:t/open;
   return {y,upperOpen:permitted&&(phase==='closing'?from:dock)===UPPER?opening:0,lowerOpen:permitted&&(phase==='closing'?from:dock)===LOWER?opening:0};
 }
 return {get y(){return y;},get moving(){return phase!=='open';},get returned(){return returned;},onboard,setAccess,visualState,
   get upperPass(){return permitted&&docked(UPPER);},get lowerPass(){return permitted&&docked(LOWER);},
   reset(bottom=false){y=from=to=dock=bottom?LOWER:UPPER;t=0;phase='open';returned=false;},
   interaction(p){if(!permitted||!onboard(p)||phase!=='open')return '';return dock===UPPER?'Descendre vers l’arène de Prime':released?'Remonter au point de séparation':'';},
   request(p){if(!this.interaction(p))return false;
     from=dock;to=dock===UPPER?LOWER:UPPER;t=0;phase='closing';p.x=SHAFT.x;p.z=(SHAFT.z0+SHAFT.z1)*.5;snap(p,y);changed();return true;},
   seat(p){if(phase==='open')return false;if(!inShaft(p.x,p.z))return false;snap(p,y);return true;},
   tick(dt,p){if(phase==='open')return false;const riding=inShaft(p.x,p.z);if(!riding)return false;
     t+=Math.max(0,Math.min(.1,dt));
     if(phase==='closing'&&t>=close){phase='travel';t-=close;}
     if(phase==='travel'){
       if(t>=ride){y=dock=to;t-=ride;phase='opening';}
       else y=from+(to-from)*easing(Math.max(0,Math.min(1,t/ride)));
     }
     if(phase==='opening'&&t>=open){phase='open';t=0;if(from===LOWER&&to===UPPER)returned=true;changed();}
     if(riding)snap(p,y);
     return true;
   }
 };
}
const floor=(id,height)=>({id,height,surface:'metal'});
export function wrapPrimeTraversal(base,lift){
 const baseSurfaces=base.surfaces.bind(base),baseTrace=base.traceGround.bind(base);
 const surfaces=(x,z,t)=>{
   if(inShaft(x,z))return [floor('prime-lift',lift.y)];
   const a=baseSurfaces(x,z,t);
   // The existing building deck remains supported above the lower arena. Only the shaft is cut.
   if(inLower(x,z))return [...a,floor('prime-vault',LOWER)];
   if(inUpper(x,z))return [...a.filter(s=>Math.abs(s.height-UPPER)>.05),floor('prime-walkway',UPPER)];
   return a;
 };
 const height=(x,z,t,max=Infinity)=>Math.max(-65,...surfaces(x,z,t).filter(s=>s.height<=max).map(s=>s.height));
 const underground=(p)=>p.y<UPPER-.35&&(inLower(p.x,p.z)||inShaft(p.x,p.z));
 const intersectAt=(a,b,y,contains)=>{
   if((a.y-y)*(b.y-y)>0||Math.abs(b.y-a.y)<1e-8)return null;
   const t=(y-a.y)/(b.y-a.y);
   if(t<1e-4||t>1||!contains(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return null;
   return t;
 };
 return {...base,surfaces,height,climb:p=>lift.seat(p),traceGround(a,b){
   if(underground(a)||underground(b)||inShaft(a.x,a.z)||inShaft(b.x,b.z)){
      return [intersectAt(a,b,LOWER,inLower),intersectAt(a,b,lift.y,inShaft),intersectAt(a,b,UPPER,inUpper)].filter(x=>x!==null).sort((a,b)=>a-b)[0]??null;
   }
   return baseTrace(a,b);
 }};
}
const box=(id,x,z,y,w,d,h)=>({id:'m20-lift-'+id,kind:'blindage',x,z,y,hx:w*.5,hz:d*.5,height:h,navPad:.08});
export function primeLiftObstacles(lift){
 const x=SHAFT.x,z=(SHAFT.z0+SHAFT.z1)*.5,depth=SHAFT.z1-SHAFT.z0;
 const a=[box('west',142.6,z,LOWER,.32,depth,35.8),box('east',147.4,z,LOWER,.32,depth,35.8),
 box('north-wall',x,SHAFT.z1,LOWER,4.8,.28,31),box('south-wall',x,SHAFT.z0,LOWER+4.4,4.8,.28,31),
 box('north-crown',x,SHAFT.z1,UPPER+4.1,4.8,.28,1.1),
 box('return-wall-west',141.6,-55.14,LOWER,.28,2.4,4.8),box('return-wall-east',148.4,-55.14,LOWER,.28,2.4,4.8)];
 for(const [tag,zz,h] of [['upper',SHAFT.z1,UPPER],['lower',SHAFT.z0,LOWER]]){
  a.push(box(tag+'-frame-left',x-1.96,zz,h,.8,.28,4.4),box(tag+'-frame-right',x+1.96,zz,h,.8,.28,4.4));
  if(!(tag==='upper'?lift.upperPass:lift.lowerPass))a.push(box(tag+'-gate',x,zz,h,3.14,.28,4.28));
 }
 return a;
}
