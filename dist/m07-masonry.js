import {m07ExitLaneContains} from './m07-exit-connection.js?v=1';
export function m07ArchProfile(span,deckBase){
 const outer=span*.5-.20,inner=outer-.36,rise=Math.min(2.42,outer*.94);
 return {outer,inner,rise,base:deckBase-rise+.025,thickness:.36,depth:2.08};
}
export function m07ArchWedge(p,i,n){
 const a=i*Math.PI/n+.006,b=(i+1)*Math.PI/n-.006;
 const point=(r,t)=>[r*Math.cos(t),p.rise*(r/p.outer)*Math.sin(t)];
 const m=(a+b)*.5;
 return [point(p.outer,a),point(p.outer,m),point(p.outer,b),point(p.inner,b),point(p.inner,m),point(p.inner,a)];
}

// Exit plate uses the face seen from the lower path, not the north point
// of the map; the arrow is computed in the reader's local horizontal axis.
export function m07ExitPlate(a,{approach=[84.7,41.9],next=[90.2,43.9]}={}){
 const dx=a.x1-a.x0,dz=a.z1-a.z0,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,i=4;
 const yaw=-Math.atan2(dz,dx)-Math.PI/2,offset=.844;
 const x=a.x0+dx*i/a.piers-ux*offset,z=a.z0+dz*i/a.piers-uz*offset;
 const side=(next[0]-x)*Math.cos(yaw)-(next[1]-z)*Math.sin(yaw);
 const seeing=(approach[0]-x)*Math.sin(yaw)+(approach[1]-z)*Math.cos(yaw);
 return {x,z,yaw,arrow:side<0?'←':'→',seeing,offset,w:1.04,h:.39};
}

export const M07_WALK_FINISH=Object.freeze({x1:51.5,x2:55.1,z1:-8.30,z2:-4.30});
export const M07_CENTRE_THRESHOLD=Object.freeze({x1:47.72,x2:53.4,z1:-19.98,z2:-15.17});
export function m07PlantInPaving(x,z){
 const p=M07_WALK_FINISH,t=M07_CENTRE_THRESHOLD;
 return (x>t.x1-.23&&x<t.x2+.23&&z>t.z1-.26&&z<t.z2+.21) || (x>p.x1-.12&&x<p.x2+.12&&z>p.z1-3.1&&z<p.z2+.12) ||
        (x>48&&x<62&&z>4.8&&z<19.2);
}

// Real final paving and occupied building footprints, not a sector-wide mask.
export const M07_PAVED_GROUND=Object.freeze([
 [43.7,66.7,-19.58,-6.4], [65.85,67.74,-40.5,-8.3], [30.76,79.26,-5.18,31.28],
 [72.0,78.0,-8.13,-3.40], [34,66,-42,-20], [68,82,-42,-24], [32,42,-16,-8],
].map(Object.freeze));
export function m07PlantOnHardscape(x,z){
 return m07ExitLaneContains(x,z)||m07PlantInPaving(x,z)||M07_PAVED_GROUND.some(([a,b,c,d])=>x>a-.24&&x<b+.24&&z>c-.24&&z<d+.24);
}
