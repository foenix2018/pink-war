// L'île d'ORDRE (ouverture du chapitre 19) : parcours, étapes, gardes, défenses et règles de marche. Module pur.
import {hauteurIle,praticable,ILE_SOLIDES} from './ile-solides.js';
export const ETAPES=Object.freeze([
 {id:'terrasse',titre:'LA TERRASSE',but:{x:0,z:-37,label:'Batterie côtière',proche:7},texte:'Remonte la côte jusqu’à la batterie d’ORDRE',depart:{x:0,z:12,yaw:0}},
 {id:'batterie',titre:'LA BATTERIE',but:{x:-17.2,z:-58.3,label:'Relais de la porte',proche:2.6},texte:'Coupe le relais dans le blockhaus de gauche',depart:{x:-1,z:-33,yaw:0}},
 {id:'porte',titre:'LA PORTE',but:{x:0,z:-122,label:'Porte de la citadelle',proche:4},texte:'Franchis la porte de la citadelle',depart:{x:-13.4,z:-56,yaw:-.5}},
]);
export const RELAIS=Object.freeze({x:-17.2,z:-58.3,portee:2.4});
export const PORTE_Z=-125.4;
export const BORNES=Object.freeze({minX:-31.5,maxX:31.5,minZ:-128.6,maxZ:44,min:-128.6,max:44});
const libre=(x,z,r=.35)=>praticable(x,z)&&[[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>praticable(x+a*r*.6,z+b*r*.6));
/** Un tir s'arrête sur le relief dessiné : marche courte, puis dichotomie. */
export function impactSol(a,b){
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,L=Math.hypot(dx,dy,dz);if(L<1e-6||a.y>70&&b.y>70)return null;
 const dessous=t=>{const x=a.x+dx*t,z=a.z+dz*t;return Math.abs(x)<53&&z>-139&&z<95&&a.y+dy*t<hauteurIle(x,z)-.03;};
 if(dessous(0))return null;const n=Math.min(260,Math.max(1,Math.ceil(L/.55)));
 for(let i=1,p=0;i<=n;i++){const t=i/n;if(dessous(t)){let u=p,v=t;for(let k=0;k<7;k++){const m=(u+v)/2;if(dessous(m))v=m;else u=m;}return v;}p=t;}
 return null;
}
export const solIle=(x,z)=>Math.abs(x)<3.3&&z<11?"concrete":z<-38?"gravel":"grass";
export const creerTraversee=()=>({bounds:BORNES,routes:[],lifts:[],maxMoveStep:.32,
 surfaces:(x,z)=>[{id:'ile',height:hauteurIle(x,z),surface:solIle(x,z)}],height:(x,z)=>hauteurIle(x,z),canWalk:(x,z,r)=>libre(x,z,r),routeForSurface:()=>null,traceGround:impactSol});
export const VANTAUX=Object.freeze({x:0,z:PORTE_Z,y:hauteurIle(0,-122)-.4,hx:5.3,hz:.35,height:10,kind:'porte',surface:'metal',mantle:false});
const pose=(x,z,vx,vz)=>({x,y:hauteurIle(x,z),z,yaw:Math.atan2(vx-x,vz-z)});
const T=(name,...p)=>Object.freeze({id:'turret',name,...pose(...p),halfX:.73,halfZ:.61,height:1.26,hp:3}),C=(name,...p)=>Object.freeze({id:'camera',name,...pose(...p),halfX:.45,halfZ:.44,height:1.46,hp:2}),D=(name,...p)=>Object.freeze({id:'dome',name,...pose(...p),halfX:.45,halfZ:.44,height:1.47,hp:2});
/** Tourelles adossées à un vrai solide (conteneur, blockhaus, écran, pylône) ; elles ne tirent que si une caméra de leur réseau voit le joueur. */
export const DEFENSES=Object.freeze([
 {id:'entree',stage:1,units:[T('BASTION-I1',-14.6,-42.9,-3,-36),C('VIGIE-I1',-7.6,-40.0,-1,-37)]},
 {id:'cour',stage:1,units:[T('BASTION-I2',18.6,-82.6,4,-76),C('VIGIE-I2A',11.4,-69.2,3,-66),D('VIGIE-I2B',12.2,-87.2,4,-82)]},
 {id:'porte',stage:2,units:[T('BASTION-I3',-8.6,-121.4,-1,-110),C('VIGIE-I3',8.6,-121.4,1,-110)]},
]);
export const soclesDefenses=()=>DEFENSES.flatMap(n=>n.units.map(p=>({kind:'ordre-defense-base',x:p.x,y:p.y,z:p.z,hx:p.halfX*.75,hz:p.halfZ*.74,height:.70,navPad:.08,ballistic:false,surface:'metal'})));
/** Soldats humains d'ORDRE, en poste avant l'arrivée ; une étape atteinte garde ses postes actifs. */
const garde=(id,label,stage,x,z,yaw,phase)=>Object.freeze({id:'m19-ile-'+id,label,stage,x,y:hauteurIle(x,z),z,yaw,route:[[x+1.6,z],[x+1.5,z+1.3],[x,z]],bounds:[x-3.4,x+3.4,z-3.4,z+3.4],weapon:'VIGIE-8',duty:'veille',phase});
export const GARDES=Object.freeze([
 garde('vigie','Guetteur de la terrasse','terrasse',5.2,-22.5,2.9,1.7),
 garde('blockhaus','Blockhaus B-01','terrasse',-12.6,-58.4,2.2,2.6),garde('canon','Servant de la pièce','terrasse',10.6,-52.4,2.6,5.2),
 garde('cour','Cour de la batterie','terrasse',2.2,-71.6,3.1,3.4),
 garde('porte-g','Porte de la citadelle','batterie',-4.4,-111.4,3.1,2.2),garde('porte-d','Porte de la citadelle','batterie',4.6,-112.6,3.1,4.6)]);
/** Châssis synthétiques qui patrouillent entre la batterie et la porte. */
export const PATROUILLES=Object.freeze([[-4.2,-33.6,'synth'],[7.4,-64,'synth'],[-13.8,-81.4,'synth'],[-3.6,-86,'synth'],[2.8,-101,'synth']]);
export const obstacles=(ouverte=false)=>[...ILE_SOLIDES,...soclesDefenses(),...(ouverte?[]:[VANTAUX])].map(o=>({...o}));
const cle=h=>'pink-wars-ile-v1-'+(h==='lylu'?'lylu':'ghju');
/** -1 : le largage n'a pas eu lieu. */
export function lireIle(h,s=globalThis.localStorage){try{const v=JSON.parse(s?.getItem(cle(h))??'null');return v?.version===1&&Number.isInteger(v.etape)&&v.etape>=0&&v.etape<ETAPES.length?v.etape:-1;}catch{return -1;}}
export function noterIle(h,etape,s=globalThis.localStorage){try{etape<0?s?.removeItem(cle(h)):s?.setItem(cle(h),JSON.stringify({version:1,etape}));}catch{}}
export {hauteurIle,praticable};
