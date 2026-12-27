// The maintenance wall inside the playable lock is at x = -3.60 m. Mount
// the optic in the bay between the vertical rib and the amber work light.
// The old outer wall at -9.80 is now hidden behind this partition.
export const M04_VIGIE=Object.freeze({x:-2.985,y:2.62,z:69.75,yaw:1.32,scale:.76});
export const M04_REC04=Object.freeze({x:-72,y:0,z:16,scale:.72,rx:.76,rz:.64,flightHeight:3.26});
export const M04_VIGIE_SHELF=Object.freeze({
 kind:'vigie-shelf',x:-3.10,y:M04_VIGIE.y-.10,z:M04_VIGIE.z,
 hx:.51,hz:.43,height:.1,navPad:0,surface:'metal'
});
export function m04SecurityPhase(s,d){
 // En veille dès l'approche : la caméra jusqu'au badge, le drone jusqu'au relais ouest.
 return{scanner:!d.includes('scanner'),hangar:!d.includes('relais-ouest'),hangarOff:d.includes('relais-ouest')};
}
