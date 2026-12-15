import {shotIntersection} from './world-collision.js';

const samples=Object.freeze([[0,0],[1,0],[-1,0],[0,1],[0,-1],[.707,.707],[-.707,.707],[.707,-.707],[-.707,-.707]]);
export const opaqueCover=o=>!!o&&o.ballistic!==false&&!o.noCollision&&!o.trigger&&o.surface!=='glass'&&!o.transparent;
// Sample the visible silhouette of each game hit volume, at the same cover
// surfaces used by bullets, never a hidden invulnerability flag.
export function bodyScreened(threat,spheres,{blocked,obstacle,floor=0,margin=.025}={}){
 if(!threat||![threat.x,threat.y,threat.z].every(Number.isFinite)||!spheres?.length)return false;
 const trace=obstacle?((a,b)=>{if(!opaqueCover(obstacle))return false;const t=shotIntersection(a,b,obstacle);return t!==null&&t>.001&&t<.994;}):blocked;
 if(typeof trace!=='function')return false;
 for(const b of spheres){
  if(b.samples){
   if(!b.samples.length||b.samples.some(v=>!trace(threat,v)))return false;
   continue;
  }
  const x=b.x-threat.x,y=b.y-threat.y,z=b.z-threat.z,flat=Math.hypot(x,z),d=Math.hypot(x,y,z),R=b.r+margin;
  if(d<R+.09||flat<.01)return false;
  const rx=-z/flat,rz=x/flat,ux=-x*y/(flat*d),uy=flat/d,uz=-z*y/(flat*d);
  const c={x:b.x-x/d*(R*.17),y:b.y-y/d*(R*.17),z:b.z-z/d*(R*.17)};
  for(const [s,t] of samples){
   const up=b.r+Math.min(.025,margin);
   const v={x:c.x+R*s*rx+up*t*ux,y:Math.max(floor+.024,c.y+up*t*uy),z:c.z+R*s*rz+up*t*uz};
   if(!trace(threat,v))return false;
  }
 }
 return true;
}
