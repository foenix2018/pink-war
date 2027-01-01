/** Les Sables muets: bent upper escape grotto. The floor and the Blender decor (m21-decor.js) share this section plan. */
const sections=Object.freeze([
 [60.90,0,14.6,1.63],[63.25,.05,14.6,1.83],[65.3,.68,14.56,2.13],
 [68.2,2.44,14.18,2.39],[71.4,3.78,13.66,2.32],[74.4,3.3,13.24,2.23],
 [76.9,1.9,12.88,2.28],[79.4,.42,12.55,2.47],[82.4,-.52,12.31,2.59],
 [84.9,-.9,12.23,3.56],[87,-1.05,12.22,4.27],[89,-1.12,12.25,4.39],
].map(Object.freeze));
const eps=1e-6,lerp=(a,b,t)=>a+(b-a)*t,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const M21_UPPER_CAVE_START=Object.freeze({x:0,z:60.9,y:14.6});
export const M21_UPPER_CAVE_EXIT=Object.freeze({x:-1.043,z:86.9,y:12.22048});
export const M21_UPPER_CAVE_ROUTE=sections;
function section(z){
 if(z<sections[0][0]-eps||z>sections.at(-1)[0]+eps)return null;
 let i=1;while(i<sections.length-1&&sections[i][0]<z)i++;
 const a=sections[i-1],b=sections[i],t=clamp((z-a[0])/(b[0]-a[0]),0,1);
 return [z,lerp(a[1],b[1],t),lerp(a[2],b[2],t),lerp(a[3],b[3],t)];
}
export function m21UpperCaveFloor(x,z){
 const p=section(z);
 return p&&Math.abs(x-p[1])<=p[3]+.36?p[2]:null;
}
/** The entire final balcony is the exit, not a narrow point in its centre. */
export function m21ReachedExit(p,{phase,step,egressOpened,doorOpen}={}){
 if(phase!=='gallery'||step!==7||!egressOpened||!doorOpen||!p||![p.x,p.z,p.elevation].every(Number.isFinite)||p.z<84.9)return false;
 const floor=m21UpperCaveFloor(p.x,p.z);
 return floor!=null&&Math.abs(p.elevation-floor)<.64;
}
export function m21UpperCaveHeights(x,z){
 const y=m21UpperCaveFloor(x,z);
 return y==null?[]:[y];
}
function sweepCollider(a,b,r,low,high,kind){
 const dx=b[0]-a[0],dz=b[1]-a[1];
 return {x:(a[0]+b[0])*.5,z:(a[1]+b[1])*.5,hx:r,hz:Math.hypot(dx,dz)*.5+.09,
  collisionYaw:Math.atan2(dx,dz),baseY:low,y:low,height:high-low,kind};
}
export function m21UpperCaveSolids(){
 const result=[];
 for(let i=1;i<sections.length;i++){
  const [za,xa,ya,wa]=sections[i-1],[zb,xb,yb,wb]=sections[i];
  for(const s of [-1,1]){
   const y0=Math.min(ya,yb)-.23,ht=za>83.5?1.12:4.05;
   result.push(sweepCollider([xa+s*(wa+.18),za],[xb+s*(wb+.18),zb],.19,y0,Math.max(ya,yb)+ht,
    za>83.5?'grotte-balustrade':'grotte-paroi'));
  }
  if(za<82.4){
   // Aerial collision high above the corridor; does not clip the 2.8 m opening.
   const under=Math.max(ya,yb)+2.87;
   result.push(sweepCollider([xa,za],[xb,zb],Math.max(wa,wb)+.36,under,under+.66,'grotte-voute'));
  }
 }
 const [z,x,y,w]=sections.at(-1);
 result.push({x,z:z-.02,hx:w+.3,hz:.11,y,baseY:y,height:1.04,kind:'grotte-balustrade-finale'});
 return result;
}
