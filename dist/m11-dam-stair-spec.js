export const isM11DamStair=i=>i>=8&&i<=10;
export function isM11DamStairRail(a,b){
 return [a,b].every(([x,y,z])=>x>-40&&x<-19&&z>-29&&z<-13&&y>=12.29&&y<=25.01) &&
  (Math.abs(b[1]-a[1])>.1||a[1]===18&&b[1]===18);
}
// Lenses are mounted to the existing guard rail envelope. The district
// reuses its one nearby point light; these are source positions, not lights.
export const DAM_STAIR_LIGHTS=[
 {position:[-37.88,12.76,-14.52],colour:0xffe6be,intensity:14,range:5.7},
 {position:[-30.38,15.57,-15.45],colour:0xffe6be,intensity:12,range:5.4},
 {position:[-20.19,18.48,-23.53],colour:0xffe6be,intensity:14,range:5.4},
 {position:[-30.1,21.60,-25.28],colour:0xffe6be,intensity:12,range:5.4}
];
