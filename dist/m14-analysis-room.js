export const LAB_ANALYSIS=Object.freeze({x:-113.38,y:32,z:-61.69,face:0});
export function analysisRoomCollisions(){
 const p=LAB_ANALYSIS;
 const b=(id,x,z,hx,hz,y,height)=>({id:'m14-analysis-'+id,kind:'instrumentation d’analyses',x:p.x+x,z:p.z+z,hx,hz,y:p.y+y,height,navPad:.07});
 return [b('bed',0,0,1.77,.628,0,1.02),b('measure',-.2,-.04,1.42,.51,1.03,.96),
  b('case-bench',1.38,4.94,.907,.472,0,1.172)];
}
