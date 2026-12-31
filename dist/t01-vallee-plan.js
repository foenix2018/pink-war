// Matériel T-01 dans la vallée réelle ; rien n'est ajouté au refuge ni à la campagne.
import {solTerrain,impactSol,impactVolume,ajouterObstacle,bloque} from './t01-vallee-terrain.js?v=hud-compact-1-pied-1';
import {CIBLES_LIBRES} from './t01-vallee-data.js?v=bord-1';
export const CIBLES=Object.freeze(CIBLES_LIBRES.filter(c=>!bloque(c.x,c.z)).map(Object.freeze));
// Aucun plot de slalom, aucun jalon, et aucune direction obligatoire dans la vallée libre.
export const PLOTS=Object.freeze([]);
for(const c of CIBLES)ajouterObstacle({x:c.x,z:c.z,hx:.8+(c.course||0),hz:.6,height:1.8});
export function impact(o,d,portee,cibles){
 const b={x:o.x+d.x*portee,y:o.y+d.y*portee,z:o.z+d.z*portee};let t=1,genre='vide',cible=null;
 const s=impactSol(o,b);if(s!==null){t=s;genre='sol';}const v=impactVolume(o,b);if(v!==null&&v<t){t=v;genre='decor';}
 for(const c of cibles){if(c.tombee)continue;const nx=Math.sin(c.yaw),nz=Math.cos(c.yaw),q=(d.x*nx+d.z*nz)*portee;if(Math.abs(q)<1e-6)continue;
  const k=((c.x-o.x)*nx+(c.z-o.z)*nz)/q;if(k<=0||k>=t)continue;const x=o.x+(b.x-o.x)*k-c.x,z=o.z+(b.z-o.z)*k-c.z,u=x*nz-z*nx,w=o.y+(b.y-o.y)*k-(c.y-1.15);
  if(Math.abs(u)<.58&&w>.46&&w<1.70||Math.abs(u)<.25&&w>=1.70&&w<2.16){t=k;genre='cible';cible=c;}}
 return {genre,cible,distance:t*portee,x:o.x+(b.x-o.x)*t,y:o.y+(b.y-o.y)*t,z:o.z+(b.z-o.z)*t};
}
export const siteMini=azimut=>Math.abs(azimut)<.55?-.11:-.24;
export {solTerrain};
