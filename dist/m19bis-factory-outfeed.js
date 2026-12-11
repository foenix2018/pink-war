import {INFEED_END} from './m19bis-factory-conveyor.js';

export const OUTFEED_END=189.46;
export const OUTFEED_STATIONS=Object.freeze([163.35,171.55,179.75,187.95]);

export function detailFactoryOutfeed(z,y,{box,rod},low){
 const length=OUTFEED_END-INFEED_END,mid=(INFEED_END+OUTFEED_END)/2;
 const steps=low?42:60;let rollers=0;
 for(const side of [-1,1]){
  const rz=z+side*8.01;
  for(const s of [-1,1]){
   const zz=rz+s*1.14;
   box('serviceSteel',[mid,y+1.079,zz],[length,.27,.15],0,.055);
   box('iron',[mid,y+.829,zz],[length,.13,.09],0,0);
   for(const x of OUTFEED_STATIONS){
    box('serviceSteel',[x,y+.086,zz],[.54,.172,.31],0,.046);
    box('serviceSteel',[x,y+.54,zz],[.18,.92,.17],0,.034);
    rod('iron',[x,y+.19,zz],[x+1.07,y+.919,zz],.043);
   }
  }
  for(const x of OUTFEED_STATIONS){
   const back=rz+side*.79;
   box('iron',[x,y+.843,rz],[.14,.16,2.38],0,.032);
   // Service breaker and drip guard fixed to the outward chassis rail.
   box('coal',[x,y+.51,back],[.75,.71,.38],0,.06);
   box('serviceSteel',[x-.39,y+.512,back],[.075,.56,.31],0,0);
   for(let v=0;v<4;v++)box('dark',[x-.435,y+.445+v*.071,back],[.025,.028,.23],0,0);
   box('blue',[x-.439,y+.704,back],[.024,.033,.066],0,0);
   rod('dark',[x,y+.18,back],[x,y+.14,rz+side*.98],.049);
  }
  rod('iron',[INFEED_END,y+.26,rz+side*.87],[189.31,y+.26,rz+side*.87],.058);
  for(let i=0;i<steps;i++){
   const x=INFEED_END+(i+.50)*length/steps;
   rod(i%5?'serviceSteel':'steel',[x,y+1.183,rz-1.10],[x,y+1.183,rz+1.10],.083);
   if(i%5===0)for(const d of [-1,1])
    rod('iron',[x,y+1.183,rz+d*1.04],[x,y+1.183,rz+d*1.18],.099);
   rollers++;
  }
  for(const x of [165.20,174.36,183.17]){
   for(const k of [-1.10,.99]){
    box('serviceSteel',[x,y+11.59,rz+k],[.43,.30,.34],0,.05);
    rod('serviceSteel',[x,y+11.72,rz+k],[x,y+21.05,rz+k],.071);
   }
   box('serviceSteel',[x,y+21.08,z+side*7.12],[.45,.19,18.16],0,.06);
  }
  const tray=rz+side*5.25;
  box('iron',[174.47,y+9.84,tray],[29.24,.15,.46],0,.045);
  for(const x of [162.3,170.8,179.0,187.5]){
   box('serviceSteel',[x,y+9.89,tray],[.31,.27,.53],0,.044);
   rod('iron',[x,y+9.88,tray],[x,y+9.88,z+side*16.02],.086);
   rod('dark',[x,y+9.84,tray],[x-.58,y+10.55,rz+side*1.30],.063);
  }
 }
 return rollers;
}

// Every vat is carried by two wall brackets; the floor beneath stays free.
export function detailFactoryInspectionVat(y,z,{x,zz,r,base},{box,rod}){
 const side=Math.sign(zz-z),wall=z+side*16.70,edge=zz+side*r*.28;
 for(const d of [-1,1]){
  const xx=x+d*r*.52;
  box('serviceSteel',[xx,base-.505,(wall+edge)/2],[.54,.34,Math.abs(wall-edge)],0,.065);
  box('coal',[xx,base-.852,wall],[.85,1.35,.24],0,.092);
  rod('steel',[xx,base-1.47,wall-side*.16],[xx,base-.71,edge],.153);
  box('iron',[xx,base-.57,edge],[.71,.19,.68],0,.048);
 }
 for(const v of [-1,1]){
  const h=base+.25+v*.21,xx=x+v*r*.41;
  rod('iron',[xx,h,zz+side*r*.91],[xx,h,wall-side*.10],.094);
  box('serviceSteel',[xx,h,wall-side*.12],[.30,.26,.18],0,.04);
 }
}
