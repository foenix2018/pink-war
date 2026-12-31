// Vallée de la planque : parcours, repères et règles de marche. Module pur ; les volumes viennent de la géométrie Blender (vallee-solides.js).
import {hauteur as hauteurVallee,marchable as praticable,solides as VALLEE_SOLIDES} from './vallee-hangar.js';
export const arriveeZ=40;
export const ARRIVEE=Object.freeze({x:1.55,z:arriveeZ,yaw:.03});              // sur le chemin, face à la grotte
export const SORTIE_SAS=Object.freeze({x:1.2,z:-33.4,yaw:Math.PI});            // dos à la porte, face à la galerie
export const PORTE=Object.freeze({x:1.2,z:-35.6,largeur:3.3,portee:2.6});
export const ENTREE=Object.freeze({x:1.2,z:-9.2});                              // là où l'on passe du ciel à la galerie
export const dansGalerie=z=>z<ENTREE.z;
export function solVallee(x,z){return z<-9.6?(z<-26.1||Math.abs(x-1.2)<2.4?'concrete':'gravel'):cheminProche(x,z)?'gravel':'grass';}
const CHEMIN=[[1.2,-9],[.6,0],[-1.2,10],[-1.6,20],[.4,30],[1.6,40],[5,48],[12,53.5],[21,56]];
export const cheminProche=(x,z)=>CHEMIN.slice(1).some(([bx,bz],i)=>{const [ax,az]=CHEMIN[i],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));return Math.hypot(x-ax-t*dx,z-az-t*dz)<2.4;});
const libre=(x,z,r=.35)=>praticable(x,z)&&[[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>praticable(x+a*r*.6,z+b*r*.6));
export function creerTraversee(){
 return {bounds:{min:-35.2,max:58.4},routes:[],lifts:[],navigation:{min:-35.2,max:58.4},
  surfaces:(x,z)=>[{id:'vallee',height:hauteurVallee(x,z),surface:solVallee(x,z)}],height:(x,z)=>hauteurVallee(x,z),
  canWalk:(x,z,r)=>libre(x,z,r),routeForSurface:()=>null,traceGround:()=>null};
}
export const volumes=()=>VALLEE_SOLIDES.map(o=>({...o}));
/** But affiché : la grotte, puis la porte. */
export const objectif=z=>dansGalerie(z)?{x:PORTE.x,z:PORTE.z+1.2,label:'Porte de la planque'}:{x:ENTREE.x,z:ENTREE.z-1,label:'Entrée de la grotte'};
export const devantPorte=p=>Math.hypot(p.x-PORTE.x,p.z-PORTE.z)<PORTE.portee;
