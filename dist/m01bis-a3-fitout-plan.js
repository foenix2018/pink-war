const fixture=(id,x,z,hx,hz)=>Object.freeze({id,x,z,hx,hz});
export const A3_FITOUT=Object.freeze([
 fixture('secours',112.06,-96.84,.68,.44),
 fixture('répartiteur',123.80,-93.78,.57,.45)
]);
export const A3_FITOUT_FOOTPRINTS=Object.freeze(A3_FITOUT.map(s=>Object.freeze([s.x,s.z,s.hx,s.hz])));
export const A3_RAMP_LIGHTS=Object.freeze([88.25,92.63,97.10,101.49,105.55]);
