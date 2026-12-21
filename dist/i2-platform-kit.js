// The canopy bridges over the aisle; feet are in the solid cells at rows 4 and 7.
export const I2_PLATFORM_ANCHORS=Object.freeze([4,7]);
export function i2PlatformCanopy(put,light,grid){
 const anchorOk=[6,8].every(i=>I2_PLATFORM_ANCHORS.every(j=>grid[j]?.[i]==='#'));
 if(!anchorOk)return;
 for(const s of [-1,1]){
  const b=(m,x,y,z,w,h,d,shape='box',pitch=0)=>put(m,21+s*x,y,z,w,h,d,shape,0,s*pitch);
  const x=3.0,center=16.5;
  for(const j of I2_PLATFORM_ANCHORS){
   const z=j*3;
   b('iron',x,2.833,z,.59,.22,.59,'bevel');
   b('dark',x,4.73,z,.26,3.90,.27,'bevel');
   b('iron',x,6.12,z,.47,.44,.47,'bevel');
   b('iron',3.24,6.427,z,2.77,.21,.23,'bevel',-.128);
   b('iron',3.53,6.14,z,1.22,.13,.16,'bevel',.397);
   b('iron',2.45,6.17,z,1.24,.13,.16,'bevel',-.335);
   b('rubber',3.16,4.59,z+.06,.073,4.35,.072);
   for(const y of [2.67,4.13,5.64])b('iron',3.163,y,z+.064,.128,.077,.139);
  }
  // Two longitudinal stringers plus a gutter. One joined strip per side, not duplicate geometry.
  b('dark',x,6.590,center,.24,.18,12.0,'bevel');
  b('iron',4.49,6.398,center,.24,.23,12.0,'bevel');
  b('dark',4.490,6.525,center,.15,.062,12.0);
  b('edge',4.595,6.520,center,.067,.042,12.0);
  b('dark',1.856,6.713,center,.11,.105,12.0);
  for(let j=4;j<=7;j++){
   const z=j*3;
   b('paint',3.21,6.671,z,2.81,.086,2.994,'box',-.128);
   for(let n=0;n<6;n++){
    const dx=1.99+n*.443,y=6.737-(dx-3.21)*.129;
    b('iron',dx,y,z,.041,.046,2.995,'box',-.128);
   }
   if(j===5||j===6){
    b('iron',3,6.464,z,.077,.35,.078,'bevel');
    b('dark',3,6.273,z,.31,.095,2.03,'bevel');
    b('white',3,6.217,z,.16,.022,1.86,'bevel');
    light(21+s*3,6.10,z,0x9edcf7,6.203,30,1.86);
   }
  }
 }
}
