// T-01 : exploration libre dans la vraie vallée AEGIS. Collision issue des maillages Blender évalués.
import {GRID,HEIGHTS,SUPPORT,VALID,HIGH,DRY,DEPART} from './t01-vallee-data.js?v=bord-1';
import {massif,dansCoeur,solMassif,roulantMassif,bloqueMassif,matiereMassif,adherenceMassif,dessusFalaise,rayonSol,rayonVolume} from './montagne-terrain.js?v=2';
export {DEPART};
// Une fois le massif chargé (montagne-terrain.js), cette grille ne répond plus que dans le cœur de la vallée ; autour, c'est la montagne.
const dehors=(x,z)=>!!massif()&&!dansCoeur(x,z),falaise=(x,z)=>!!massif()&&z<z0+.12;
const {x0,z0,w,h,step}=GRID;
export const LIMITES=Object.freeze({x0,z0,x1:x0+w*step,z1:z0+h*step});
const b64=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
const g=new Int16Array(b64(HEIGHTS).buffer),support=b64(SUPPORT),valid=b64(VALID),high=b64(HIGH),dry=b64(DRY),objets=new Uint8Array(w*h);
const bit=(tab,k)=>!!(tab[k>>3]&(1<<(k&7)));
const idx=(x,z)=>{const i=Math.floor((x-x0)/step),j=Math.floor((z-z0)/step);return i<0||j<0||i>=w||j>=h?-1:j*w+i;};
/** Sans donnée, le relief vaut −20 m : on ne marche ni ne roule jamais sur un trou. */
const VIDE=-15;
const lerp=(a,b,t)=>a+(b-a)*t;
function interpoler(tab,x,z,scale,masque=false){
 const u=Math.max(0,Math.min(w-1.00001,(x-x0)/step-.5)),v=Math.max(0,Math.min(h-1.00001,(z-z0)/step-.5)),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*w+i;
 const val=q=>masque&&(!bit(valid,q)||objets[q])?0:tab[q]*scale;
 return lerp(lerp(val(k),val(k+1),a),lerp(val(k+w),val(k+w+1),a),b);
}
export const solTerrain=(x,z)=>dehors(x,z)?solMassif(x,z):falaise(x,z)?dessusFalaise(x,z):interpoler(g,x,z,.01);
export function solRoulant(x,z){if(dehors(x,z))return roulantMassif(x,z);if(falaise(x,z))return dessusFalaise(x,z);const k=idx(x,z);return solTerrain(x,z)+(k<0||!bit(valid,k)||objets[k]?0:interpoler(support,x,z,.01,true));}
export function bloque(x,z){if(dehors(x,z))return bloqueMassif(x,z);if(falaise(x,z))return dessusFalaise(x,z)<VIDE||Math.hypot(dessusFalaise(x+1,z)-dessusFalaise(x-1,z),dessusFalaise(x,z+1)-dessusFalaise(x,z-1))>2;const k=idx(x,z);return k<0||!bit(valid,k)||!!objets[k]||solTerrain(x,z)<VIDE;}
export function matiere(x,z){if(dehors(x,z))return matiereMassif(x,z);const k=idx(x,z);return k>=0&&bit(dry,k)?'gravel':'grass';}
export const adherence=(x,z)=>dehors(x,z)?adherenceMassif(x,z):matiere(x,z)==='gravel'?.82:.74;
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
// Rayon entièrement dans la montagne : calcul direct. À cheval sur le cœur : les deux, le premier touché l'emporte.
const coeurTouche=(a,b)=>Math.min(a.x,b.x)<44&&Math.max(a.x,b.x)>-44&&Math.min(a.z,b.z)<50&&Math.max(a.z,b.z)>-14;
const court=(u,v)=>u===null?v:v===null?u:Math.min(u,v);
const bornes=(a,b)=>{let e=0,s=1;for(const [p,d,l,h]of [[a.x,b.x-a.x,-44,44],[a.z,b.z-a.z,-14,50]]){if(Math.abs(d)<1e-9){if(p<l||p>h)return null;continue;}const u=(l-p)/d,v=(h-p)/d;e=Math.max(e,Math.min(u,v));s=Math.min(s,Math.max(u,v));}return e<s?[e,s]:null;};
const partie=(a,b,u,v)=>[{x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,z:a.z+(b.z-a.z)*u},{x:a.x+(b.x-a.x)*v,y:a.y+(b.y-a.y)*v,z:a.z+(b.z-a.z)*v}];
function melange(a,b,coeur,mont){
 if(!massif())return coeur(a,b);const k=coeurTouche(a,b)?bornes(a,b):null;if(!k)return mont(a,b);
 const morceaux=[[0,k[0],mont],[k[0],k[1],coeur],[k[1],1,mont]];for(const [u,v,f]of morceaux){if(v-u<1e-6)continue;const r=f(...partie(a,b,u,v));if(r!==null)return u+(v-u)*r;}return null;
}
export function impactSol(a,b){return melange(a,b,(p,q)=>premier(p,q,(x,y,z)=>(idx(x,z)>=0||falaise(x,z))&&y<solTerrain(x,z)+.018),rayonSol);}
export function impactVolume(a,b){return melange(a,b,(p,q)=>premier(p,q,(x,y,z)=>{const k=idx(x,z);if(k<0)return false;const hauteur=Math.max(high[k]*.10,support[k]*.01),sol=interpoler(g,x,z,.01);return hauteur>.13&&y>sol-.06&&y<sol+hauteur;}),rayonVolume);}
