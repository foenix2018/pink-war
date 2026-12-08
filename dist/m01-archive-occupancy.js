// Canonical placement of room-scale props. These dimensions also author colliders.
const bay=(x,z,yaw=0)=>Object.freeze({x,z,yaw,hx:yaw ? .50 : .60,hz:yaw ? .60 : .50});
export const M01_COPY_BAYS=Object.freeze([
 ...[-14.64,-13,-11,-9,-7,-5,-3.36].map(x=>bay(x,-69.2)),
 ...[-74.12,-72.44].flatMap(z=>[bay(-13.36,z,-Math.PI/2),bay(-5.72,z,Math.PI/2)]),
]);
export const M01_REGISTER_STACKS=Object.freeze([-28,-24,-20,-16.80]);
export const M01_SERVER_CABLES=Object.freeze({z:-68.82,x1:-14.9,x2:-3.1,y:2.55});

export const M01_HERBARIUM_BENCHES=Object.freeze([-11.60,-4.40].map(x=>Object.freeze({x,z:-83.80,hx:1.04,hz:.50,yaw:Math.PI})));

// Four propagation tables, rotated along the cultivation rows. Neither side
// of the basin's cross-aisle nor the lift approach is occupied.
export const M01_PROPAGATION_BENCHES=Object.freeze([
 [16.82,-90.6,-Math.PI/2],[22.08,-83.45,-Math.PI/2],
 [34.85,-84.30,Math.PI/2],[39.24,-90.6,Math.PI/2],
].map(([x,z,yaw])=>Object.freeze({x,z,yaw,hx:.50,hz:1.60})));

// The portal is static trim around the existing animated lift door. Only the
// interior cabinet is new solid furniture; neither spans the 3 m opening.
export const M01_LIFT_VISUAL=Object.freeze({x:42.24,y:0,z:-80,yaw:Math.PI/2});
export const M01_LIFT_SERVICE=Object.freeze({x:44.986,z:-82.63,hx:.334,hz:.36,height:1.40});
