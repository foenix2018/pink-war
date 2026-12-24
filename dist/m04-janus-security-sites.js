export const M04_VIGIE=Object.freeze({x:-9.20,y:1.9,z:70.3,yaw:1.32,scale:.76});
export const M04_REC04=Object.freeze({x:-72,y:0,z:16,scale:.72,rx:.76,rz:.64,flightHeight:3.26});
export const M04_VIGIE_SHELF=Object.freeze({kind:'vigie-shelf',x:-9.48,y:1.8,z:70.3,hx:.64,hz:.43,height:.1,navPad:0,surface:'metal'});
export function m04SecurityPhase(s,d){
 // En veille dès l'approche : la caméra jusqu'au badge, le drone jusqu'au relais ouest.
 return{scanner:!d.includes('scanner'),hangar:!d.includes('relais-ouest'),hangarOff:d.includes('relais-ouest')};
}
