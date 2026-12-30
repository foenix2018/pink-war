// Terrain d'essai du T-01 : emplacements des cibles et des plots, règles de tir. Module pur.
import {solTerrain,impactSol,impactVolume,ajouterObstacle} from './t01-terrain.js?v=2';
/** `course` : cible montée sur rail, demi-course en mètres. Le côté peint regarde vers `yaw`. */
export const CIBLES=Object.freeze([
 {x:-3.4,z:-29,yaw:.1},{x:9.5,z:-52,yaw:-.25,course:2.4,vitesse:.7},{x:-12,z:-70,yaw:.35},{x:3,z:-84,yaw:0},{x:-20,z:-92,yaw:.5,course:2.0,vitesse:.9},{x:4,z:-112,yaw:0},{x:-21,z:4,yaw:1.35},{x:22,z:-13,yaw:-1.1}].map(Object.freeze));
/** Slalom de 8 plots espacés de 7 m, à droite de la dalle de départ. */
export const PLOTS=Object.freeze([[2,-6],[3.2,-14],[1.6,-22],[.6,-30],[1.6,-38],[-2.4,-46],[.2,-54],[-1.6,-62]].map(Object.freeze));
for(const c of CIBLES)ajouterObstacle({x:c.x,z:c.z,hx:.8+(c.course||0),hz:.6,height:1.8});
/** Impact d'un tir : première chose touchée parmi le sol, le décor et les cibles debout. */
export function impact(o,d,portee,cibles){
 const b={x:o.x+d.x*portee,y:o.y+d.y*portee,z:o.z+d.z*portee};let t=1,genre='vide',cible=null;
 const s=impactSol(o,b);if(s!==null){t=s;genre='sol';}
 const v=impactVolume(o,b);if(v!==null&&v<t){t=v;genre='decor';}
 for(const c of cibles){if(c.tombee)continue;const nx=Math.sin(c.yaw),nz=Math.cos(c.yaw),q=(d.x*nx+d.z*nz)*portee;if(Math.abs(q)<1e-6)continue;
  const k=((c.x-o.x)*nx+(c.z-o.z)*nz)/q;if(k<=0||k>=t)continue;const x=o.x+(b.x-o.x)*k-c.x,z=o.z+(b.z-o.z)*k-c.z,u=x*nz-z*nx,w=o.y+(b.y-o.y)*k-(c.y-1.15);
  if(Math.abs(u)<.58&&w>.46&&w<1.70||Math.abs(u)<.25&&w>=1.70&&w<2.16){t=k;genre='cible';cible=c;}}
 return {genre,cible,distance:t*portee,x:o.x+(b.x-o.x)*t,y:o.y+(b.y-o.y)*t,z:o.z+(b.z-o.z)*t};
}
/** La cabine masque le tir rasant vers l'avant. */
export const siteMini=azimut=>Math.abs(azimut)<.55?-.11:-.24;
export {solTerrain};
