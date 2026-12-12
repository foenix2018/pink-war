import {staggeredDeckPanels} from './m19bis-deck-layout-art.js';
import {HALL_FLOORS,SENTINEL_HALL} from './m19bis-sentinel-plan.js';

export const HALL_RIBS=Object.freeze([304.02,311.67,319.61,327.67,335.64,343.55]);
export const HALL_SERVICE_BAYS=Object.freeze([310.4,321.24,332.28,341.02]);
export function detailHallNave({box,bar},{overhead=false,low=false}={}){
 const {y,z}=SENTINEL_HALL,room=HALL_FLOORS[1],left=room.x-room.hx;
 if(overhead){
  // Vertebrae tie the free spans to the actual six ribs.
  for(const s of [-1,1]){
   const rz=z+s*4.07;
   bar('zinc',[304.02,y+18.47,rz],[343.55,y+18.47,rz],.115);
   for(const x of HALL_RIBS){
    box('iron',x,y+18.28,rz,.42,.48,.66,.063);
    box('dark',x,y+16.68,z+s*1.22,1.52,.25,1.90,.073);
    box('zinc',x,y+16.522,z+s*1.22,1.35,.105,1.72,.035);
    bar('iron',[x+.16,y+16.74,z+s*1.86],[x+.16,y+17.54,rz],.056);
   }
  }
  for(let i=1;i<HALL_RIBS.length;i++){
   const a=HALL_RIBS[i-1],b=HALL_RIBS[i];
   for(const s of [-1,1]){
    const rz=z+s*11.06;
    bar('iron',[a+.07,y+13.22,rz],[b-.11,y+15.2,z+s*9.67],.154,.095);
    box('zinc',b-.08,y+15.2,z+s*9.67,.43,.42,.83,.053);
   }
  }
  return;
 }
 // Continuous tread with staggered edges instead of contrasting square panels.
 const rows=staggeredDeckPanels(room.hz*2-.022,room.hx*2-.031,{laneWidth:2.86,span:4.9,phase:93});
 for(const q of rows)box(Math.abs(q.x)>12.5?'walkway':'concrete',room.x+q.z,y-.012,z+q.x,q.d-.020,.039,q.w-.018,0);
 // Elevated service line on both perimeters. It doesn't cross any walkway.
 for(const s of [-1,1]){
  const face=z+s*14.907;
  bar('iron',[305.06,y+6.65,face],[343.98,y+6.65,face],.118);
  bar('brass',[305.06,y+6.43,face],[343.98,y+6.43,face],.042);
  for(const x of HALL_RIBS.slice(1)){
   box('zinc',x,y+6.59,face,.24,.63,.39,.061);
   box('iron',x,y+6.59,z+s*15.46,.32,.54,.73,.079);
  }
  for(const [i,x] of HALL_SERVICE_BAYS.entries()){
   const rz=z+s*15.08;
   if(s<0){
    box('dark',x,y+3.09,rz,2.41,2.19,.34,.101);
    box('zinc',x,y+3.09,face,2.09,1.91,.198,.067);
    box('iron',x,y+3.09,face-s*.103,1.94,1.63,.042,0);
    for(let k=0;k<(low?6:9);k++){
     const n=low?6:9;
     box('zinc',x,y+2.35+(k+.5)*1.48/n,face-s*.132,1.68,.083,.05,0);
    }
   }else{
    box('coal',x,y+2.98,rz,1.93,2.29,.34,.098);
    box('zinc',x,y+3.08,face,1.58,1.99,.18,.036);
    box('dark',x,y+3.32,face-s*.108,1.29,.93,.053,.016);
    for(let k=0;k<4;k++)
     box(i%3?'cold':'soda',x+(k-1.5)*.24,y+3.47,face-s*.144,.094,.048,.036,0);
    for(const k of [-1,1])box('iron',x+k*.51,y+2.48,face-s*.120,.076,.25,.081,.017);
   }
   bar('iron',[x,y+4.18,face],[x,y+6.65,face],.070);
   box('zinc',x,y+5.25,face,.161,.16,.29,.036);
  }
 }
}
