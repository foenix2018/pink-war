// T-01 : exploration libre dans la vraie vallée AEGIS. Collision issue des maillages Blender évalués.
import {GRID,HEIGHTS,SUPPORT,VALID,HIGH,DRY,DEPART} from './t01-vallee-data.js?v=3-porte';
export {DEPART};
const {x0,z0,w,h,step}=GRID;
export const LIMITES=Object.freeze({x0,z0,x1:x0+w*step,z1:z0+h*step});
const b64=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
const g=new Int16Array(b64(HEIGHTS).buffer),support=b64(SUPPORT),valid=b64(VALID),high=b64(HIGH),dry=b64(DRY),objets=new Uint8Array(w*h);
const bit=(tab,k)=>!!(tab[k>>3]&(1<<(k&7)));
const idx=(x,z)=>{const i=Math.floor((x-x0)/step),j=Math.floor((z-z0)/step);return i<0||j<0||i>=w||j>=h?-1:j*w+i;};
const lerp=(a,b,t)=>a+(b-a)*t;
function interpoler(tab,x,z,scale,masque=false){
 const u=Math.max(0,Math.min(w-1.00001,(x-x0)/step-.5)),v=Math.max(0,Math.min(h-1.00001,(z-z0)/step-.5)),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*w+i;
 const val=q=>masque&&(!bit(valid,q)||objets[q])?0:tab[q]*scale;
 return lerp(lerp(val(k),val(k+1),a),lerp(val(k+w),val(k+w+1),a),b);
}
export const solTerrain=(x,z)=>interpoler(g,x,z,.01);
export function solRoulant(x,z){const k=idx(x,z);return solTerrain(x,z)+(k<0||!bit(valid,k)||objets[k]?0:interpoler(support,x,z,.01,true));}
export function bloque(x,z){const k=idx(x,z);return k<0||!bit(valid,k)||!!objets[k];}
export function matiere(x,z){const k=idx(x,z);return k>=0&&bit(dry,k)?'gravel':'grass';}
export const adherence=(x,z)=>matiere(x,z)==='gravel'?.82:.74;
// Les cibles d'essai (et seulement elles) s'ajoutent à la collision géométrique.
export function ajouterObstacle(o){
 const i0=Math.max(0,Math.floor((o.x-o.hx-x0)/step)),i1=Math.min(w-1,Math.floor((o.x+o.hx-x0)/step)),j0=Math.max(0,Math.floor((o.z-o.hz-z0)/step)),j1=Math.min(h-1,Math.floor((o.z+o.hz-z0)/step));
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*w+i;objets[k]=1;}
}
// Raycasts séparés du masque de circulation : le bord invisible de la zone ne devient jamais un mur caméra.
function premier(a,b,occupe){
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,n=Math.max(1,Math.ceil(Math.hypot(dx,dy,dz)/.16));
 let avant=0;
 for(let i=1;i<=n;i++){const t=i/n,x=a.x+dx*t,y=a.y+dy*t,z=a.z+dz*t;if(occupe(x,y,z)){let l=avant,r=t;for(let j=0;j<6;j++){const m=(l+r)/2;if(occupe(a.x+dx*m,a.y+dy*m,a.z+dz*m))r=m;else l=m;}return r;}avant=t;}
 return null;
}
export function impactSol(a,b){return premier(a,b,(x,y,z)=>idx(x,z)>=0&&y<solTerrain(x,z)+.018);}
export function impactVolume(a,b){return premier(a,b,(x,y,z)=>{const k=idx(x,z);if(k<0)return false;const hauteur=Math.max(high[k]*.10,support[k]*.01),sol=solTerrain(x,z);return hauteur>.13&&y>sol-.06&&y<sol+hauteur;});}
