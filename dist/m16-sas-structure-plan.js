import {GATE} from './m16-objectives.js';

export const SAS_THROAT=Object.freeze({
 width:9.24,head:6.17,side:3.10,bend:2.88,knee:2.57,crown:3.60,back:.54,front:3.17,
 linerBack:.69,linerFront:2.59,linerHead:3.47,linerSide:3.046,
 plaqueFace:3.173,plaqueY:4.96,jamb:3.59,headBox:Object.freeze({z:.419,y:3.263,w:6.102,h:.494,d:.252})
});
export function throatColliders(g=GATE){
 const p=SAS_THROAT,z=g.z+(p.back+p.front)/2,d=(p.front-p.back)/2;
 const coll=(id,x,y,hx,height)=>({id,kind:'m16-entrée coffrée',x,y,z,hx,hz:d,height,navPad:.06});
 return [-1,1].map(s=>coll('pink-retour-'+s,g.x+s*(p.side+p.width/2)/2,g.y,(p.width/2-p.side)/2,p.head))
 .concat(coll('pink-linteau-coffré',g.x,g.y+p.linerHead+.02,p.side,p.head-p.linerHead-.02),{id:'pink-coffre-fixe',kind:'m16-entrée coffrée',x:g.x,y:g.y+p.headBox.y-p.headBox.h/2,z:g.z+p.headBox.z,hx:p.headBox.w/2,hz:p.headBox.d/2,height:p.headBox.h,navPad:.06});
}
