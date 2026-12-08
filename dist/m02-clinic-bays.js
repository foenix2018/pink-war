// The evacuated clinic has four identical-size bays. The shared curtains mark
// the boundaries between bays; the north/south walls close the end bays.
export const M02_CLINIC_BAYS=Object.freeze([81.25,83.75,86.25,88.75].map((z,i)=>Object.freeze({
 number:i+1,x:15.2,z,hx:1.10,hz:.50,height:1.03,
 stand:i===1?Object.freeze({x:16.80,z:z+.49}):i===3?Object.freeze({x:16.80,z:z-.49}):null,
})));
