export const M12_REC02_SITE=Object.freeze({x:-91,y:10,z:-18.5,yaw:2.28,scale:.72});
export function m12Rec02Base(){
 const s=M12_REC02_SITE;
 return {kind:'aegis-rec02-base',x:s.x,y:s.y,z:s.z,hx:1.04,hz:1.04,height:.23,navPad:.08,ballistic:false,surface:'metal'};
}
