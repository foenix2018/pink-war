export const AEGIS_RADIO=Object.freeze({x:91.15,y:44,z:17.78,face:0});
export const OLD_RADIO_FURNITURE='s14-transfer-0-furn';
export function aegisRadioCollisions(){
 const p=AEGIS_RADIO;
 const b=(id,x,z,hx,hz,y,height)=>({id:'m14-radio-'+id,kind:'mobilier transmissions',x:p.x+x,z:p.z+z,hx,hz,y:p.y+y,height,navPad:.07});
 return [b('worktop',0,0,1.19,.44,.805,.104),
  ...[-1,1].map(q=>b('desk-base-'+q,q*.98,-.027,.165,.406,0,.81)),
  b('chair',0,1.10,.31,.36,0,1.14),
  ...[1.62,3.12].map((z,i)=>b('rack-'+i,-2.33,z,.516,.53,0,2.37)),
  b('cargo',1.30,5.20,1.005,.355,0,1.33)];
}
