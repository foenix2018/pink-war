import {railCollision} from './world-collision.js';

// The same tubes and feet feed both the renderer and projectile traces.
export function m11RailParts(a,b,style){
 const crest=style==='crest';
 const span=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(1,Math.ceil(span/(crest?3.2:3)));
 const tube=(p,q,r,material='edge')=>({a:p,b:q,r,material,surface:'metal'});
 const raised=(p,h)=>[p[0],p[1]+h,p[2]];
 const parts=(crest?[[.48,.032,'gold'],[1.08,.052]]:[[-.10,.137],[1.04,.045],[.46,.032,'gold']])
  .map(([h,r,m])=>tube(raised(a,h),raised(b,h),r,m));
 for(let i=0;i<=n;i++){
  const p=a.map((v,j)=>v+(b[j]-v)*i/n),[x,y,z]=p;
  if(crest)parts.push({x,y:y+.054-.069/2,z,hx:.105,hz:.09,height:.069,surface:'metal',material:'edge'});
  parts.push(tube(raised(p,crest?.058:0),raised(p,crest?1.12:1.04),crest?.052:.031));
 }
 return parts;
}
export function drawM11OpenRail({box,rod},a,b,style){
 for(const p of m11RailParts(a,b,style)){
  if(p.a)rod(p.a,p.b,p.r,p.material);
  else box([p.x,p.y+p.height/2,p.z],[p.hx*2,p.height,p.hz*2],p.material);
 }
}
export function m11OpenRailCollision(a,b,style){
 const move=railCollision(a,b,style==='crest'?1.16:1.12);
 // Broad-phase extends beyond the moving player's fence to include the low curb
 // tube and caps on sloping spans, without adding colliders to movement/nav.
 const shotBounds={...move,hx:.17,hz:move.hz+.13,y:move.y-.36,height:move.height+.66};
 return {...move,shotParts:m11RailParts(a,b,style),shotBounds};
}
