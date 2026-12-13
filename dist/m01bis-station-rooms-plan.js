// Fixed-room additions only. Each solid item's rendered footprint and physics
// use the same metre-space centre. Keep the centre hall and task approaches.
const solid=(room,id,x,z,w,d,a=0)=>Object.freeze({room,id,x,z,w,d,a});
export const STATION_ROOM_ITEMS=Object.freeze([
 solid('hall','reception',-6.82,1.43,3.54,.78),
 solid('hall','waiting',5.89,1.56,2.77,.57),
 solid('watch','radio-bay',-13.92,-5.85,3.28,.70,Math.PI/2),
 solid('watch','radio-seat-west',-12.14,-9.41,.63,.64),
 solid('watch','radio-seat-mid',-6.54,-9.45,.63,.64),
 solid('watch','radio-seat-east',-3.85,-9.36,.63,.64),
 solid('lockers','kit',13.79,-4.92,2.66,.77,-Math.PI/2),
 solid('lockers','wash',13.79,1.40,2.77,.86,-Math.PI/2),
 solid('technical','electrical',-12.32,-16.18,2.74,.86,Math.PI/2),
 solid('technical','rolling',-11.81,-18.04,.81,.62,Math.PI/2),
 solid('maintenance','spares',12.43,-22.19,2.94,.76,-Math.PI/2),
 solid('maintenance','work-seat',8.55,-19.79,.66,.65),
 solid('maintenance','washdown',12.23,-33.51,2.19,1.10,-Math.PI/2),
]);
export const STATION_ROOM_COLLIDERS=Object.freeze([
 ...STATION_ROOM_ITEMS.map(({x,z,a,w,d})=>Object.freeze([x,z,(a?d:w)*.5,(a?w:d)*.5])),
 Object.freeze([-6.84,2.54,1.66,.25]),
]);
