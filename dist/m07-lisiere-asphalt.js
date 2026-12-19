const mix=(a,b,t)=>a+(b-a)*t;
const step=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
// Retain the ramp and the turnout; only dress the old road between the lisière and the forest.
export const m07RoadWearMask=x=>step(-76,-69,x)*(1-step(-48,-41,x));
export function m07RoadFinish(x,z,k,oldTone){
 const mask=m07RoadWearMask(x),u=Math.abs(k);
 if(mask===0)return [oldTone*.9,oldTone*.94,oldTone*.93,1];
 const warmRise=1.77+.22*Math.sin(x*1.04+z*.51)**2;
 const roll=.19*Math.exp(-((u-.39)**2)*42);
 const refill=step(-65.1,-64.75,x)*(1-step(-61.46,-61.05,x))*(1-step(.24,.62,Math.abs(k+.14)));
 const grains=.055*Math.sin(x*4.8-z*2.7)+.031*Math.sin(x*9.2+z*2.4);
 const verge=step(.73,1,u),lean=1.08+verge*.24-.11*refill;
 const tone=warmRise*(1-roll)+grains;
 return [mix(oldTone*.9,tone*.94*lean,mask),mix(oldTone*.94,tone*.94*(1+verge*.13-.10*refill),mask),mix(oldTone*.93,tone*.91*(1+verge*.07-.085*refill),mask),1-mask*step(.69,1,u)];
}
export function m07LisiereRoadClear(x,z,road,r=0){
 if(m07RoadWearMask(x)<.16||z<86||z>101)return false;
 const limit=2.17+Math.min(.2,Math.max(0,r)*.35);
 for(let i=1;i<road.length;i++){
  const [a,b]=[road[i-1],road[i]],dx=b[0]-a[0],dz=b[1]-a[1];
  const p=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
  if(Math.hypot(x-a[0]-p*dx,z-a[1]-p*dz)<limit)return true;
 }
 return false;
}
