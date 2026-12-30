// Terrain d'essai du T-01 : relief, zone praticable et volumes de l'île modélisée dans Blender (ile-solides.js), rejoués par le simulateur du banc. Module pur.
import {hauteurIle,praticable,ILE_SOLIDES} from './ile-solides.js';
import {solIle,impactSol,PORTE_Z} from './ile-plan.js';
export const LIMITES=Object.freeze({x0:-32,x1:32,z0:-124,z1:44});
export const DEPART=Object.freeze({x:0,z:8,yaw:0});
export {impactSol};
export const solTerrain=hauteurIle,matiere=solIle;
const ADHERENCE={concrete:.95,gravel:.78,grass:.70};
export const adherence=(x,z)=>ADHERENCE[matiere(x,z)]??.7;
// Deux couches : obstacle infranchissable et support des roues. Le terrain et les volumes raycast restent IDENTIQUES.
const PAS=.25,W=Math.ceil((LIMITES.x1-LIMITES.x0)/PAS),H=Math.ceil((LIMITES.z1-LIMITES.z0)/PAS),grille=new Uint8Array(W*H),support=new Float32Array(W*H);
const MAX_PETIT=.60,RAMPE=.42;
for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=LIMITES.x0+(i+.5)*PAS,z=LIMITES.z0+(j+.5)*PAS;if(!praticable(x,z)||z<PORTE_Z+1.2)grille[j*W+i]=1;}
/** Un petit volume posé au sol porte les roues ; gros murs et bord du terrain restent bloquants. */
export function classeObstacle(o){
 const g=solTerrain(o.x,o.z),y=(o.y??g)-g,haut=y+o.height;
 if(haut<=.10||y>2.3)return 'ignore';
 if(y<=.16&&haut<=MAX_PETIT&&(haut<=.42||Math.max(o.hx,o.hz)<=1.15))return 'roulable';
 return haut<=.35?'ignore':'mur';
}
export function ajouterObstacle(o){
 const classe=classeObstacle(o);if(classe==='ignore')return;
 const roulable=classe==='roulable',m=roulable?RAMPE:0,haut=(o.y??solTerrain(o.x,o.z))+o.height;
 const i0=Math.max(0,Math.floor((o.x-o.hx-m-LIMITES.x0)/PAS)),i1=Math.min(W-1,Math.floor((o.x+o.hx+m-LIMITES.x0)/PAS)),j0=Math.max(0,Math.floor((o.z-o.hz-m-LIMITES.z0)/PAS)),j1=Math.min(H-1,Math.floor((o.z+o.hz+m-LIMITES.z0)/PAS));
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
  const k=j*W+i;if(!roulable){grille[k]=1;continue;}
  if(grille[k])continue;
  const x=LIMITES.x0+(i+.5)*PAS,z=LIMITES.z0+(j+.5)*PAS,d=Math.hypot(Math.max(0,Math.abs(x-o.x)-o.hx),Math.max(0,Math.abs(z-o.z)-o.hz));
  const t=Math.max(0,1-d/RAMPE),h=Math.max(0,Math.min(MAX_PETIT,haut-solTerrain(x,z)));
  support[k]=Math.max(support[k],h*t*t*(3-2*t));
 }
}
for(const o of ILE_SOLIDES)ajouterObstacle(o);
export function bloque(x,z){const i=Math.floor((x-LIMITES.x0)/PAS),j=Math.floor((z-LIMITES.z0)/PAS);return i<0||j<0||i>=W||j>=H||!!grille[j*W+i];}
// Interpolation continue du support seulement, et uniquement à l'intérieur de la zone autorisée.
export function solRoulant(x,z){
 const g=solTerrain(x,z);if(bloque(x,z))return g;
 const u=(x-LIMITES.x0)/PAS-.5,v=(z-LIMITES.z0)/PAS-.5,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;
 if(i<0||j<0||i+1>=W||j+1>=H)return g;
 const h=k=>grille[k]?0:support[k],k=j*W+i;
 return g+(h(k)*(1-a)+h(k+1)*a)*(1-b)+(h(k+W)*(1-a)+h(k+W+1)*a)*b;
}
const V=Object.freeze(ILE_SOLIDES);
/** Premier volume du décor touché de a à b ; part du trajet (0 à 1) ou null. */
export function impactVolume(a,b){
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;let best=null;
 for(const o of V){let t0=0,t1=best??1,ok=true;for(const [p,d,lo,hi] of [[a.x,dx,o.x-o.hx,o.x+o.hx],[a.z,dz,o.z-o.hz,o.z+o.hz],[a.y,dy,o.y,o.y+o.height]]){if(Math.abs(d)<1e-9){if(p<lo||p>hi){ok=false;break;}continue;}let u=(lo-p)/d,v=(hi-p)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1){ok=false;break;}}if(ok&&t0>1e-4)best=t0;}
 return best;
}
