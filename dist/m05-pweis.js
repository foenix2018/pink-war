// PWEIS N05: stage-local mechanisms. Coordinates follow the real low-track rail gauge.
export const VALVE_SECONDS=3.0,DRAIN_SECONDS=6.0;
export const TROLLEY=Object.freeze({from:-55.65,to:-42.0,z:72,hx:1.21,hz:.92,height:1.17,duration:7.5,interaction:Object.freeze({id:'wagon-p9',label:'LIBÉRER LE FREIN DU CHARIOT',x:-55.65,z:74.5,y:0,radius:1.05})});
export const clamp01=v=>Math.min(1,Math.max(0,v));
export const drainFraction=(remaining,duration=DRAIN_SECONDS)=>clamp01(1-remaining/duration);
export const valveAdvance=(progress,dt,near)=>near?clamp01(progress+Math.max(0,dt)/VALVE_SECONDS):progress;
export const trolleyFraction=(elapsed)=>clamp01(elapsed/TROLLEY.duration);
export function trolleyX(progress){let p=clamp01(progress);return TROLLEY.from+(TROLLEY.to-TROLLEY.from)*(p*p*(3-2*p));}
export function trolleyCollision(state,progress=0){
 const t=TROLLEY,x=state==='parked'?t.to:state==='rolling'?trolleyX(progress):t.from;
 return {id:'pweis-wagon',kind:'wagon',x,z:t.z,y:0,hx:t.hx,hz:t.hz,height:t.height,surface:'metal'};
}
