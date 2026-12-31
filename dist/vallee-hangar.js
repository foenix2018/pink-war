// La porte du hangar B dans la vallée à pied : même entrée, même place que celle des véhicules (sortie-terrain.js). Module pur.
import {VALLEY_GATE} from './hangar-drive-physics.js?v=grand-hall-1';
import {hauteurVallee,praticable,VALLEE_SOLIDES} from './vallee-solides.js';
const APLAT=[8.4,26,13.5],borne=v=>Math.max(0,Math.min(1,v)),lisse=t=>t*t*(3-2*t);
/** 1 sur le tablier, 0 au loin : la même transition que tools/blender/porte-hangar/percer.py. */
const poids=(x,z)=>lisse(borne(1-Math.max(APLAT[0]-x,0)/3)*borne(1-Math.max(x-APLAT[1],0)/4.5)*borne(1-Math.max(z-APLAT[2],0)/9));
const tablier=(x,z)=>x>8.7&&x<25.7&&z>-.5&&z<8;
export const hauteur=(x,z)=>{const h=hauteurVallee(x,z);return z<-9.6?h:h*(1-poids(x,z));};
export const marchable=(x,z)=>tablier(x,z)||!(x>7.6&&x<26.8&&z<-.5&&z>-9)&&praticable(x,z);
/** Rochers et troncs retirés devant la porte ; le massif et le vantail clos arrêtent la marche, les tirs et la caméra. */
export const solides=Object.freeze([...VALLEE_SOLIDES.filter(o=>!(o.x+o.hx>8.7&&o.x-o.hx<25.7&&o.z+o.hz>-1.4&&o.z-o.hz<14.5&&o.y<6)),
 Object.freeze({x:VALLEY_GATE.x,z:-4.8,hx:9.6,hz:4.25,y:-.2,height:8,kind:'roche',surface:'stone'})]);
