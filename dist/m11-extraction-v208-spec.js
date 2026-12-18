export const AEGIS_EAST=Object.freeze({
 land:Object.freeze({x1:105,x2:111.9,z1:-43.4,z2:-37.6,y:25}),
 stair:Object.freeze({x:109,left:106.1,right:111.9,foot:-43.4,head:-56,low:25,high:32,count:47}),
});
export const isM11ExtractionSpan=i=>i>=18&&i<=21;
const L=AEGIS_EAST.land,S=AEGIS_EAST.stair;
export const EAST_RAILS=[
 [[L.x1,L.y,L.z2],[L.x2,L.y,L.z2]],
 [[L.x2,L.y,L.z2],[L.x2,L.y,L.z1]],
 [[L.x1,L.y,L.z1],[S.left,L.y,L.z1]],
 [[S.left,S.low,S.foot],[S.left,S.high,S.head]],
 [[S.right,S.low,S.foot],[S.right,S.high,S.head]],
];
export const isM11ExtractionRail=(a,b)=>EAST_RAILS.some(([c,d])=>a.every((v,i)=>v===c[i])&&b.every((v,i)=>v===d[i]));
export const isM11ExtractionCap=()=>false;
export function eastWalkSurface(x,z){
 if(x>=L.x1&&x<=L.x2&&z>=L.z1&&z<=L.z2)return L.y;
 if(x>=S.left&&x<=S.right&&z>=S.head&&z<=S.foot)return S.low+(S.high-S.low)*(z-S.foot)/(S.head-S.foot);
 return null;
}
export const EAST_PANELS={
 landing:[[L.x1,L.y,L.z1],[L.x2,L.y,L.z1],[L.x1,L.y,L.z2],[L.x2,L.y,L.z2]],
 flight:[[S.right,S.low,S.foot],[S.left,S.low,S.foot],[S.right,S.high,S.head],[S.left,S.high,S.head]],
};
