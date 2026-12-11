import {HALL_FLOORS,SENTINEL_HALL} from './m19bis-sentinel-plan.js';

export const VESTIBULE_FRAMES=Object.freeze([294.10,297.45,300.60,303.18]);
export const VESTIBULE_SERVICE_LIMIT=4.19;

export function detailHallVestibule({box,bar},{overhead=false,low=false}={}){
 const {y,z}=SENTINEL_HALL,{x,hx,hz}=HALL_FLOORS[0];
 if(overhead){
  // Ceiling work is kept in the same cutaway group as the concrete shell.
  for(let i=0;i<5;i++){
   const xx=x-hx+1.79+i*2.08;
   box('iron',xx,y+6.84,z,1.98,.17,8.05,.049);
   box('zinc',xx-1.02,y+6.68,z,.19,.32,8.65,.048);
   if(i%2!==0)continue;
   box('dark',xx+.32,y+6.59,z,1.34,.34,2.13,.089);
   for(const s of [-1,1]){
    box('cold',xx+.31,y+6.405,z+s*.57,.93,.051,.23,0);
    bar('iron',[xx+.33,y+6.65,z+s*.83],[xx+.33,y+6.83,z+s*3.93],.039);
   }
  }
  for(const s of [-1,1]){
   const rz=z+s*4.02;
   bar('zinc',[294.42,y+6.80,rz],[303.4,y+6.80,rz],.061);
   for(const xx of [294.42,297.45,300.6,303.39])
    box('dark',xx,y+6.76,rz,.21,.23,.29,.035);
  }
  return;
 }
 // Anti-slip panels begin after the exterior joint, and end at the first hall tile.
 const lo=294.04,hi=302.73,step=(hi-lo)/6;
 for(let i=0;i<6;i++){
  const xx=lo+(i+.50)*step;
  box('walkway',xx,y-.010,z,step-.021,.042,6.70,0);
  for(const s of [-1,1]){
   box('steel',xx,y-.010,z+s*3.90,step-.023,.042,1.11,0);
   if(i%2===0){
    box('dark',xx+.08,y+.016,z+s*3.86,.50,.024,.72,0);
    for(let j=0;j<(low?4:6);j++)
     box('zinc',xx+.08,y+.035,z+s*3.86+(j-1.5)*.11,.36,.018,.039,0);
   }
  }
 }
 for(const s of [-1,1]){
  const rz=(d)=>z+s*d;
  // Stiffened wall lining with no fictitious empty/closed side corridors.
  for(const xx of [295.5,298.84,301.76]){
   box('coal',xx,y+1.48,rz(4.41),2.52,2.72,.24,.093);
   box('walkway',xx,y+1.53,rz(4.27),2.16,2.31,.10,.018);
   for(const u of [-1,1]){
    box('zinc',xx+u*.957,y+1.48,rz(4.19),.092,2.28,.074,.013);
    for(const a of [.58,2.28])box('iron',xx+u*.957,y+a,rz(4.142),.054,.064,.035,0);
   }
  }
  for(const xx of VESTIBULE_FRAMES){
   box('zinc',xx,y+3.46,rz(4.398),.36,6.92,.38,.070);
   box('iron',xx,y+.25,rz(4.375),.57,.50,.36,.048);
   bar('zinc',[xx,y+4.94,rz(4.38)],[xx,y+6.74,rz(3.21)],.092);
  }
  box('iron',298.78,y+.15,rz(4.31),9.50,.23,.17,.019);
  bar('iron',[294.15,y+4.65,rz(4.33)],[302.86,y+4.65,rz(4.33)],.125);
  bar('brass',[294.15,y+4.97,rz(4.37)],[302.86,y+4.97,rz(4.37)],.048);
  for(const xx of VESTIBULE_FRAMES)
   box('zinc',xx,y+4.76,rz(4.34),.19,.64,.31,.043);
  // One filtration return and one power cabinet, both flush to the wall.
  const xx=s<0?298.65:299.34;
  box('iron',xx,y+2.18,rz(4.24),1.01,1.22,.21,.075);
  if(s<0){
   for(let j=0;j<6;j++)box('zinc',xx,y+1.79+j*.143,rz(4.108),.79,.042,.076,.010);
  }else{
   box('dark',xx,y+2.34,rz(4.105),.69,.55,.048,.012);
   for(let j=0;j<3;j++)box('cold',xx+(j-1)*.142,y+2.47,rz(4.07),.054,.046,.026,0);
  }
  bar('iron',[xx,y+2.72,rz(4.26)],[xx,y+4.65,rz(4.32)],.066);
  box('dark',xx,y+3.30,rz(4.33),.17,.155,.20,.021);
 }
}
