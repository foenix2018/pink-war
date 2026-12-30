// Terrain d'essai du T-01 : relief, zone praticable et volumes de l'île modélisée dans Blender (ile-solides.js), rejoués par le simulateur du banc. Module pur.
import {hauteurIle,praticable,ILE_SOLIDES} from './ile-solides.js';
import {solIle,impactSol,PORTE_Z} from './ile-plan.js';
export const LIMITES=Object.freeze({x0:-32,x1:32,z0:-124,z1:44});
export const DEPART=Object.freeze({x:0,z:8,yaw:0});
export {impactSol};
export const solTerrain=hauteurIle,matiere=solIle;
const ADHERENCE={concrete:.95,gravel:.78,grass:.70};
export const adherence=(x,z)=>ADHERENCE[matiere(x,z)]??.7;
// Obstacles rangés une fois dans une grille de 25 cm : la conduite interroge des dizaines de points par image.
const PAS=.25,W=Math.ceil((LIMITES.x1-LIMITES.x0)/PAS),H=Math.ceil((LIMITES.z1-LIMITES.z0)/PAS),grille=new Uint8Array(W*H);
for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=LIMITES.x0+(i+.5)*PAS,z=LIMITES.z0+(j+.5)*PAS;if(!praticable(x,z)||z<PORTE_Z+1.2)grille[j*W+i]=1;}
/** Un objet de moins de 35 cm passe sous la caisse ; ce qui est à plus de 2,3 m du sol passe au-dessus. */
export function ajouterObstacle(o){
 const y=(o.y??solTerrain(o.x,o.z))-solTerrain(o.x,o.z);if(y+o.height<=.35||y>2.3)return;
 const i0=Math.max(0,Math.floor((o.x-o.hx-LIMITES.x0)/PAS)),i1=Math.min(W-1,Math.floor((o.x+o.hx-LIMITES.x0)/PAS)),j0=Math.max(0,Math.floor((o.z-o.hz-LIMITES.z0)/PAS)),j1=Math.min(H-1,Math.floor((o.z+o.hz-LIMITES.z0)/PAS));
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)grille[j*W+i]=1;
}
for(const o of ILE_SOLIDES)ajouterObstacle(o);
export function bloque(x,z){const i=Math.floor((x-LIMITES.x0)/PAS),j=Math.floor((z-LIMITES.z0)/PAS);return i<0||j<0||i>=W||j>=H||!!grille[j*W+i];}
const V=Object.freeze(ILE_SOLIDES);
/** Premier volume du décor touché de a à b ; part du trajet (0 à 1) ou null. */
export function impactVolume(a,b){
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;let best=null;
 for(const o of V){let t0=0,t1=best??1,ok=true;for(const [p,d,lo,hi] of [[a.x,dx,o.x-o.hx,o.x+o.hx],[a.z,dz,o.z-o.hz,o.z+o.hz],[a.y,dy,o.y,o.y+o.height]]){if(Math.abs(d)<1e-9){if(p<lo||p>hi){ok=false;break;}continue;}let u=(lo-p)/d,v=(hi-p)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1){ok=false;break;}}if(ok&&t0>1e-4)best=t0;}
 return best;
}
