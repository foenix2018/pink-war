// Fixed postal banks facing real alleys. This set does not include conveyor cells.
export const I2_SORT_BINS=Object.freeze({
 '2,12':['south',0],'6,10':['west',1],'9,8':['south',0],'10,8':['east',1],
 '9,2':['north',1],'6,6':['south',0],'2,4':['south',1]
});
export function i2SortingBin(put,face,reduced){
 const b=(m,x,y,z,w,h,d,shape='box')=>{
  if(face==='east'||face==='west')put(m,z*(face==='east'?1:-1),y,x,d,h,w,shape);
  else put(m,x,y,z*(face==='south'?1:-1),w,h,d,shape);
 };
 // A complete shell and bolted shoes in the space already occupied by the original cupboard.
 b('dark',0,1.56,-.195,2.93,2.71,2.46,'bevel');
 b('deck',0,.12,0,2.97,.23,2.96);
 b('iron',0,2.93,.031,2.95,.127,2.73,'bevel');
 for(const x of [-1.34,1.34]){
  b('iron',x,1.566,1.23,.20,2.69,.485,'bevel');
  b('warning',x,.535,1.48,.142,.40,.022);
 }
 b('paint',0,.491,1.23,2.48,.50,.524,'bevel');
 b('iron',0,.523,1.496,.29,.059,.006);
 const rows=reduced?[1.20,1.91]:[1.20,1.91,2.54];
 for(const [row,y] of rows.entries()){
  b('iron',0,y-.20,1.257,2.46,.081,.473);
  for(const x of [-.815,0,.815]){
   b('paint',x,y,1.272,.738,.382,.364,'bevel');
   b('dark',x,y+.067,1.468,.646,.179,.008);
   b('edge',x,y-.041,1.469,.519,.029,.004);
   b('paper',x-.18,y-.115,1.453,.203,.072,.005);
   if(row===0)b('amber',x+.19,y-.112,1.454,.096,.029,.004);
   // One parcel face visible behind a recessed slot; no object protrudes into the aisle.
   if(!reduced&&(row+Math.round(x*2)+7)%3===1){
    b('tan',x+.09,y+.064,1.476,.235,.120,.008);
    b('offwhite',x+.103,y+.073,1.480,.117,.072,.004);
   }
  }
 }
 if(reduced)b('dark',0,2.54,1.31,2.47,.43,.371,'bevel');
 b('iron',0,2.756,1.365,2.48,.106,.25,'bevel');
}
