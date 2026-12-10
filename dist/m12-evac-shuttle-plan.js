export const SHUTTLE=Object.freeze({x:111,y:4,z:35});
export function m12ShuttleColliders(){
 const {x,y,z}=SHUTTLE;
 const part=(kind,u,v,hx,hz,dy,height)=>({kind:'navette sanitaire / '+kind,
   x:x+u,z:z+v,y:y+dy,hx,hz,height,navPad:.35});
 return [
  part('cabine',0,-2.62,1.26,1.44,.54,1.86),
  part('soute',0,1.24,1.78,2.95,.77,2.17),
  ...[-1,1].flatMap(s=>[
   part('patin',s*1.48,0,.19,2.96,0,.32),
   part('aile',s*2.85,.30,1.23,1.27,1.96,.41),
   part('carter',s*4.48,.15,1.31,1.31,1.88,.59),
  ])
 ];
}
