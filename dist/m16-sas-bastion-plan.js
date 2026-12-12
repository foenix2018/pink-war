import {GATE} from './m16-objectives.js';

export function bastionModules(g=GATE){
 const {x,y,z}=g;
 return [
  {id:'pink-aile-ouest',x:x-6.64,z:z+.73,y:y-2.40,w:6.42,d:5.06,h:9.78},
  {id:'pink-aile-est',x:x+6.46,z:z+.64,y:y-2.40,w:6.06,d:4.85,h:9.17},
  {id:'pink-couronne',x:x-.12,z:z-.02,y:y+6.34,w:19.68,d:5.03,h:1.95,overhead:true},
  {id:'pink-service-etage',x:x-4.81,z:z-.63,y:y+8.29,w:8.25,d:4.13,h:1.75,overhead:true},
 ];
}
export const sasBastionColliders=()=>bastionModules().map(({id,x,y,z,w,d,h})=>({id,kind:'m16-sas-bastion',x,y,z,hx:w*.5,hz:d*.5,height:h,navPad:.08}));
