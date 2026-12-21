// North/south track mouths. Open scenery only; the level edge remains solid for the player.
export function i2RailMouth(put,x,z,face){
 const b=(m,dx,y,step,w,h,d,shape='box',roll=0)=>put(m,x+dx,y,z+face*step,w,h,d,shape,0,roll);
 b('block',0,4.26,0,3.0,1.94,2.994);
 b('dark',0,5.91,-.21,3.0,1.38,2.58);
 b('iron',0,3.586,1.331,3.30,.42,.264,'bevel');
 b('dark',0,3.666,1.474,2.89,.178,.060,'bevel');
 b('edge',0,3.436,1.495,2.89,.040,.027);
 b('warning',0,3.61,1.513,2.21,.117,.022);
 for(const s of [-1,1]){
  b('block',s*1.67,1.723,1.27,.45,3.45,.39,'bevel');
  b('iron',s*1.51,1.76,1.438,.22,3.29,.194,'bevel');
  b('dark',s*1.60,.537,1.537,.174,.811,.054,'bevel');
  b('warning',s*1.59,.523,1.569,.153,.633,.021);
  b('iron',s*1.64,2.778,1.494,.327,.215,.156,'bevel');
  b('amber',s*1.64,2.778,1.574,.210,.087,.022,'bevel');
  b('iron',s*1.59,3.254,1.334,.48,.114,.245,'bevel',s*.70);
  // Longitudinal wall, maintenance cable and rails continue behind the opening.
  b('dark',s*1.65,1.64,-7.42,.303,3.28,17.74);
  b('iron',s*1.481,2.586,-6.50,.061,.079,14.61);
  b('dark',s*.89,.024,-7.43,.125,.05,17.86);
  b('edge',s*.89,.067,-7.43,.059,.047,17.86);
 }
 b('dark',0,3.414,-7.48,3.32,.21,17.84);
 b('weather',0,-.021,-8.94,3.32,.050,14.88);
 for(let n=0;n<14;n++)b('dark',0,.015,.75-n*.66,2.30,.04,.161);
 for(const [k,d] of [[0,0],[1,-3.3],[2,-7.45],[3,-12.1]]){
  b(k<2?'iron':'dark',0,3.297,d,3.28,.157,.21,'bevel');
  for(const s of [-1,1])b(k<2?'iron':'dark',s*1.469,1.68,d,.100,3.23,.21,'bevel');
 }
 // The shot closes in darkness behind the track rather than at the visible portal.
 b('dark',0,1.70,-16.29,3.25,3.39,.13);
}
export function i2RailVisible(z,far){
 // The tail extends 13 m behind the origin. Cull only after the whole train is behind a tunnel.
 return z+13>-16.30&&z-2.60<far+16.30;
}
