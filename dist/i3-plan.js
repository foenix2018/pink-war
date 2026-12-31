// Interlude III : poste de défense au sommet de la planque. Cotes reprises de tools/blender/vallee/zones/sommet.py. Module pur.
import {hauteurAssaut} from './i3-terrain.js';
export const Y0=30.6,PIVOT=Object.freeze({x:1.2,y:Y0+1.42,z:-10.1});
export const TRAPPE=Object.freeze({x:-4.7,z:-18.4}),DEPART=Object.freeze({x:-4.7,z:-16.9,yaw:Math.PI+.62}),AFFUT=Object.freeze({x:1.2,z:-11.75,portee:1.75});
export const ABRI=Object.freeze({x0:5.35,x1:9.05,z0:-20.05,z1:-16.7}),BUT_ABRI=Object.freeze({x:6.3,z:-18.3});
const BORD={minX:-6.95,maxX:9.35,minZ:-20.4,maxZ:-9.2};
/** Bornes du monde : les balles vont jusqu'au bout de la vallée, la marche est limitée par `canWalk`. */
export const BORNES=Object.freeze({minX:-160,maxX:170,minZ:-30,maxZ:290,min:-160,max:290});
const dalle=(x,z,r=0)=>x>BORD.minX+r&&x<BORD.maxX-r&&z>BORD.minZ+r&&z<-11.7-r,balcon=(x,z,r=0)=>x>-.70+r&&x<3.10-r&&z>-12.2&&z<BORD.maxZ-.12-r;
export const surDalle=(x,z)=>x>-7.2&&x<9.6&&z>-20.6&&z<-11.2||x>-.75&&x<3.15&&z<=-9.2&&z>-12;
const B=(x0,x1,z0,z1,height,plus={})=>Object.freeze({x:(x0+x1)/2,z:(z0+z1)/2,hx:(x1-x0)/2,hz:(z1-z0)/2,y:Y0,height,kind:'poste',surface:'concrete',mantle:false,...plus});
/** Volumes du poste. `mantle:false` : on ne bascule pas dans le vide par-dessus un parapet. */
const V=[
 B(-7.2,-.75,-11.7,-11.2,1.20),B(3.15,9.6,-11.7,-11.2,1.20),B(-7.2,-6.7,-16.2,-11.7,1.20),B(9.1,9.6,-16.2,-11.7,1.20),
 B(-4.95,-2.45,-14.34,-13.86,1.2,{mantle:true}),B(4.75,7.05,-14.54,-14.06,1.2,{mantle:true}),
 B(-.77,-.68,-11.2,-9.2,1.05,{surface:'metal'}),B(3.08,3.17,-11.2,-9.2,1.05,{surface:'metal'}),
 B(.32,2.08,-11.0,-9.2,.36,{noPlayerCover:true}),B(.72,1.68,-10.6,-9.6,1.75,{surface:'metal'}),
 B(5.3,9.3,-20.3,-20.0,2.25),B(9.0,9.3,-20.3,-16.6,2.25),B(6.8,9.3,-16.9,-16.6,2.25),B(5.05,9.55,-20.55,-16.35,.28,{y:Y0+2.25,noPlayerCover:true}),B(5.32,5.48,-17.23,-17.07,2.25,{surface:'metal'}),
 B(5.9,8.8,-19.9,-19.46,.47,{surface:'wood'}),B(8.38,8.98,-19.4,-17.7,.84,{surface:'wood'}),
 B(-5.52,-3.88,-19.22,-17.58,.27,{noPlayerCover:true}),B(-3.88,-3.7,-19.05,-17.75,1.48,{surface:'metal'}),
 B(-1.36,-.5,-14.12,-13.68,.40,{surface:'wood',mantle:true}),B(-2.0,-1.45,-15.35,-14.45,.72,{surface:'wood',mantle:true}),B(3.5,4.4,-15.95,-15.45,.40,{surface:'wood',mantle:true}),B(3.35,3.85,-17.65,-16.75,.36,{surface:'wood',mantle:true}),
 B(-2.85,-2.27,-12.86,-12.26,.46,{surface:'metal'}),B(-2.24,-1.62,-12.74,-12.28,.44,{surface:'wood'}),
 B(-6.65,-6.05,-14.5,-12.1,.68,{surface:'wood'}),B(-6.75,-5.9,-17.5,-16.7,.48,{surface:'metal'}),B(8.45,8.95,-13.4,-12.6,.36,{surface:'metal'}),
 B(-.25,1.05,-18.7,-17.9,.72,{surface:'wood',mantle:true}),B(.12,.48,-17.68,-17.32,.44,{surface:'metal'}),B(1.15,2.05,-20.1,-19.5,.75,{surface:'metal'}),
 ...[[-2.9,-20],[3.4,-20],[-2.9,-16.3],[3.4,-16.3],[-.6,-20.1]].map(([x,z])=>B(x-.05,x+.05,z-.05,z+.05,2.6,{surface:'metal',noPlayerCover:true}))];
export const volumes=()=>V.map(o=>({...o}));
/** Relief vu par les balles : dalle, crête, falaise, puis la vallée. */
export function relief(x,z){if(surDalle(x,z))return Y0;const bord=-8+.011*x*x-2.3;if(z<bord)return Y0-.1+Math.max(0,Math.max(Math.abs(x-1.2)-9.4,-20.8-z))*.4;return z<-6?0:hauteurAssaut(x,z);}
export function impactSol(a,b){
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,L=Math.hypot(dx,dy,dz);if(L<1e-6||dy>=0&&a.y>45)return null;
 const sous=t=>a.y+dy*t<relief(a.x+dx*t,a.z+dz*t)-.02;if(sous(0))return null;const n=Math.min(320,Math.max(1,Math.ceil(L/.6)));
 for(let i=1,p=0;i<=n;i++){const t=i/n;if(sous(t)){let u=p,v=t;for(let k=0;k<7;k++){const m=(u+v)/2;if(sous(m))v=m;else u=m;}return v;}p=t;}return null;
}
export const creerTraversee=()=>({bounds:BORNES,routes:[],lifts:[],surfaces:()=>[{id:'poste',height:Y0,surface:'concrete'}],height:relief,canWalk:(x,z,r=.35)=>dalle(x,z,r*.3)||balcon(x,z,r*.3),routeForSurface:()=>null,traceGround:impactSol});
export const dansAbri=p=>p.x>ABRI.x0&&p.x<ABRI.x1&&p.z>ABRI.z0&&p.z<ABRI.z1;
/** Un mur bas entre le joueur et la vallée, à moins de 1,3 m devant lui. */
export const derriereMur=p=>V.some(o=>o.height>=.68&&o.height<1.6&&o.y===Y0&&Math.abs(p.x-o.x)<o.hx+.15&&p.z<o.z&&o.z-o.hz-p.z<1.3);
/** Part du corps offerte aux tirs venus de la vallée. */
export function exposition(p,affut=false){if(affut)return .45;if(dansAbri(p))return 0;if(derriereMur(p))return p.crouched?.04:.6;return p.crouched?.35:p.z<-15?.55:1;}
export function degatsObus(o,p,affut=false){if(dansAbri(p))return 0;const d=Math.hypot(o.x-p.x,o.z-p.z);if(d>=o.r)return 0;return Math.round(o.degats*(1-d/o.r)*(p.crouched&&derriereMur(p)?.3:1)*(affut?.85:1));}
export const presAffut=p=>Math.hypot(p.x-AFFUT.x,p.z-AFFUT.z)<AFFUT.portee,presTrappe=p=>Math.hypot(p.x-TRAPPE.x,p.z-TRAPPE.z)<1.75;
